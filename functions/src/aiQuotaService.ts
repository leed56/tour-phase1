import crypto from "node:crypto";
import {
  ANON_IP_DAILY_AI_LIMIT,
  FREE_DAILY_AI_LIMIT,
  utcDayKey,
  type AiQuotaKind,
  type MinimalFirestoreDb,
} from "./entitlements";

export const AI_RESERVATION_LEASE_MS = 45_000;
export const AI_RECEIPT_TTL_MS = 24 * 60 * 60 * 1000;

export function hashAiPayload(payload: unknown): string {
  return crypto.createHash("sha256").update(JSON.stringify(payload ?? {})).digest("hex");
}

export function deriveAiReceiptId(uid: string, kind: AiQuotaKind, requestId: string): string {
  return crypto.createHash("sha256").update(`crt_ai_v2:${uid}:${kind}:${requestId}`).digest("hex").slice(0, 48);
}

export type AiReservationSuccess = {
  state: "reserved";
  uid: string;
  kind: AiQuotaKind;
  dayKey: string;
  isRoyal: boolean;
  isAnonymous: boolean;
  ipHash?: string;
  receiptId: string;
  payloadHash: string;
  remainingBefore: number;
  limit: number;
};

export type AiReserveDecision =
  | AiReservationSuccess
  | {
      state: "replay";
      source: "gemini" | "curated_fallback";
      cachedResponse: Record<string, unknown>;
      consumed: boolean;
      remaining: number;
      limit: number;
    }
  | {
      state: "in_flight";
    }
  | {
      state: "payload_mismatch";
    }
  | {
      state: "quota_exceeded";
      reason: "USER_QUOTA_EXCEEDED" | "ANON_IP_QUOTA_EXCEEDED";
      remaining: 0;
      limit: number;
    };

/**
 * Atomically reserves one live AI generation slot inside a single Firestore transaction.
 * Guarantees:
 * - Multiple concurrent requests with 1 slot left CANNOT both call the paid provider.
 * - Replays of completed requests return cached minimal response with 0 provider calls
 *   and zero additional charge (including replay of the final allowed slot!).
 * - Reusing an existing `clientRequestId` with changed input returns `payload_mismatch` (409).
 * - Stale/abandoned `in_flight` leases are automatically reclaimed after `AI_RESERVATION_LEASE_MS`.
 */
export async function reserveAiGeneration(
  db: MinimalFirestoreDb,
  params: {
    uid: string;
    kind: AiQuotaKind;
    isRoyal: boolean;
    isAnonymous?: boolean;
    ipHash?: string;
    requestId?: string | null;
    payloadHash: string;
    dayKey?: string;
    nowMs?: number;
  },
): Promise<AiReserveDecision> {
  const nowMs = params.nowMs ?? Date.now();
  const dayKey = params.dayKey ?? utcDayKey(nowMs);
  const usedField = params.kind === "concierge" ? "conciergeCount" : "itineraryCount";
  const reservedField = params.kind === "concierge" ? "conciergeReserved" : "itineraryReserved";
  const effectiveRequestId = (params.requestId || "").trim() || `auto_${crypto.randomBytes(12).toString("hex")}`;
  const receiptId = deriveAiReceiptId(params.uid, params.kind, effectiveRequestId);

  const userDocRef = db.collection("ai_usage_daily").doc(`${params.uid}_${dayKey}`);
  const enforceAnonIp = !params.isRoyal && Boolean(params.isAnonymous) && Boolean(params.ipHash);
  const ipDocRef = enforceAnonIp
    ? db.collection("ai_usage_ip_daily").doc(`${params.ipHash}_${dayKey}`)
    : null;
  const receiptRef = db.collection("ai_usage_receipts").doc(receiptId);

  return db.runTransaction(async (tx) => {
    const rSnap = await tx.get(receiptRef);
    const userSnap = await tx.get(userDocRef);
    const userData = userSnap.exists ? userSnap.data() || {} : {};
    const used = Number(userData[usedField]) || 0;
    const rawReserved = Number(userData[reservedField]) || 0;

    if (rSnap.exists) {
      const r = rSnap.data() || {};
      const expired = typeof r.expiresAtMs === "number" && r.expiresAtMs <= nowMs;
      if (!expired) {
        if (r.payloadHash && r.payloadHash !== params.payloadHash) {
          return { state: "payload_mismatch" as const };
        }
        if (r.status === "completed" && r.cachedResponse && typeof r.cachedResponse === "object") {
          return {
            state: "replay" as const,
            source: r.source === "gemini" ? ("gemini" as const) : ("curated_fallback" as const),
            cachedResponse: r.cachedResponse as Record<string, unknown>,
            consumed: Boolean(r.consumed),
            remaining: params.isRoyal ? -1 : Math.max(0, FREE_DAILY_AI_LIMIT - used),
            limit: params.isRoyal ? -1 : FREE_DAILY_AI_LIMIT,
          };
        }
        if (r.status === "in_flight" && typeof r.leaseExpiresAtMs === "number" && r.leaseExpiresAtMs > nowMs) {
          return { state: "in_flight" as const };
        }
      }
    }

    let ipUsed = 0;
    let ipReserved = 0;
    if (ipDocRef) {
      const ipSnap = await tx.get(ipDocRef);
      const ipData = ipSnap.exists ? ipSnap.data() || {} : {};
      ipUsed = Number(ipData.totalAnonCount) || 0;
      ipReserved = Number(ipData.totalAnonReserved) || 0;
    }

    if (!params.isRoyal && used + rawReserved >= FREE_DAILY_AI_LIMIT) {
      return {
        state: "quota_exceeded" as const,
        reason: "USER_QUOTA_EXCEEDED" as const,
        remaining: 0 as const,
        limit: FREE_DAILY_AI_LIMIT,
      };
    }

    if (ipDocRef && ipUsed + ipReserved >= ANON_IP_DAILY_AI_LIMIT) {
      return {
        state: "quota_exceeded" as const,
        reason: "ANON_IP_QUOTA_EXCEEDED" as const,
        remaining: 0 as const,
        limit: FREE_DAILY_AI_LIMIT,
      };
    }

    tx.set(
      userDocRef,
      {
        uid: params.uid,
        dayKey,
        [usedField]: used,
        [reservedField]: rawReserved + 1,
        updatedAt: new Date(nowMs).toISOString(),
      },
      { merge: true },
    );

    if (ipDocRef) {
      tx.set(
        ipDocRef,
        {
          ipHash: params.ipHash,
          dayKey,
          totalAnonCount: ipUsed,
          totalAnonReserved: ipReserved + 1,
          updatedAt: new Date(nowMs).toISOString(),
        },
        { merge: true },
      );
    }

    tx.set(receiptRef, {
      uid: params.uid,
      kind: params.kind,
      dayKey,
      status: "in_flight",
      payloadHash: params.payloadHash,
      leaseExpiresAtMs: nowMs + AI_RESERVATION_LEASE_MS,
      expiresAtMs: nowMs + AI_RECEIPT_TTL_MS,
      createdAt: new Date(nowMs).toISOString(),
    });

    return {
      state: "reserved" as const,
      uid: params.uid,
      kind: params.kind,
      dayKey,
      isRoyal: params.isRoyal,
      isAnonymous: Boolean(params.isAnonymous),
      ipHash: params.ipHash,
      receiptId,
      payloadHash: params.payloadHash,
      remainingBefore: params.isRoyal ? -1 : Math.max(0, FREE_DAILY_AI_LIMIT - used),
      limit: params.isRoyal ? -1 : FREE_DAILY_AI_LIMIT,
    };
  });
}

/**
 * Finalizes an AI generation reservation:
 * - Releases the reserved slot atomically.
 * - Increments `used` ONLY when `source === "gemini"` (live AI).
 * - Stores minimal TTL-bounded `cachedResponse` on receipt for safe lost-ack replay.
 */
export async function completeAiGeneration(
  db: MinimalFirestoreDb,
  reservation: AiReservationSuccess,
  params: {
    source: "gemini" | "curated_fallback";
    cachedResponse: Record<string, unknown>;
    nowMs?: number;
  },
): Promise<{ used: number; remaining: number; limit: number; consumed: boolean }> {
  const nowMs = params.nowMs ?? Date.now();
  const usedField = reservation.kind === "concierge" ? "conciergeCount" : "itineraryCount";
  const reservedField = reservation.kind === "concierge" ? "conciergeReserved" : "itineraryReserved";
  const userDocRef = db.collection("ai_usage_daily").doc(`${reservation.uid}_${reservation.dayKey}`);
  const ipDocRef =
    !reservation.isRoyal && reservation.isAnonymous && reservation.ipHash
      ? db.collection("ai_usage_ip_daily").doc(`${reservation.ipHash}_${reservation.dayKey}`)
      : null;
  const receiptRef = db.collection("ai_usage_receipts").doc(reservation.receiptId);
  const consumeLive = params.source === "gemini";

  return db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userDocRef);
    const userData = userSnap.exists ? userSnap.data() || {} : {};
    const prevUsed = Number(userData[usedField]) || 0;
    const prevReserved = Number(userData[reservedField]) || 0;
    // Guest requests also read the network quota. Firestore requires every read before the first write.
    const ipSnap = ipDocRef ? await tx.get(ipDocRef) : null;

    const nextUsed = consumeLive ? prevUsed + 1 : prevUsed;
    const nextReserved = Math.max(0, prevReserved - 1);

    tx.set(
      userDocRef,
      {
        uid: reservation.uid,
        dayKey: reservation.dayKey,
        [usedField]: nextUsed,
        [reservedField]: nextReserved,
        updatedAt: new Date(nowMs).toISOString(),
      },
      { merge: true },
    );

    if (ipDocRef && ipSnap) {
      const ipData = ipSnap.exists ? ipSnap.data() || {} : {};
      const ipUsed = Number(ipData.totalAnonCount) || 0;
      const ipReserved = Number(ipData.totalAnonReserved) || 0;
      tx.set(
        ipDocRef,
        {
          ipHash: reservation.ipHash,
          dayKey: reservation.dayKey,
          totalAnonCount: consumeLive ? ipUsed + 1 : ipUsed,
          totalAnonReserved: Math.max(0, ipReserved - 1),
          updatedAt: new Date(nowMs).toISOString(),
        },
        { merge: true },
      );
    }

    tx.set(
      receiptRef,
      {
        uid: reservation.uid,
        kind: reservation.kind,
        dayKey: reservation.dayKey,
        status: "completed",
        source: params.source,
        consumed: consumeLive,
        payloadHash: reservation.payloadHash,
        cachedResponse: params.cachedResponse,
        completedAtMs: nowMs,
        expiresAtMs: nowMs + AI_RECEIPT_TTL_MS,
      },
      { merge: true },
    );

    return {
      used: nextUsed,
      remaining: reservation.isRoyal ? -1 : Math.max(0, FREE_DAILY_AI_LIMIT - nextUsed),
      limit: reservation.isRoyal ? -1 : FREE_DAILY_AI_LIMIT,
      consumed: consumeLive,
    };
  });
}

/**
 * Releases a reservation without charging when an unexpected exception escapes.
 */
export async function releaseAiReservationOnError(
  db: MinimalFirestoreDb,
  reservation: AiReservationSuccess,
  nowMs = Date.now(),
): Promise<void> {
  const reservedField = reservation.kind === "concierge" ? "conciergeReserved" : "itineraryReserved";
  const userDocRef = db.collection("ai_usage_daily").doc(`${reservation.uid}_${reservation.dayKey}`);
  const ipDocRef =
    !reservation.isRoyal && reservation.isAnonymous && reservation.ipHash
      ? db.collection("ai_usage_ip_daily").doc(`${reservation.ipHash}_${reservation.dayKey}`)
      : null;
  const receiptRef = db.collection("ai_usage_receipts").doc(reservation.receiptId);

  await db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userDocRef);
    const userData = userSnap.exists ? userSnap.data() || {} : {};
    const prevReserved = Number(userData[reservedField]) || 0;
    const ipSnap = ipDocRef ? await tx.get(ipDocRef) : null;
    tx.set(userDocRef, { [reservedField]: Math.max(0, prevReserved - 1), updatedAt: new Date(nowMs).toISOString() }, { merge: true });
    if (ipDocRef && ipSnap) {
      const ipData = ipSnap.exists ? ipSnap.data() || {} : {};
      tx.set(ipDocRef, { totalAnonReserved: Math.max(0, (Number(ipData.totalAnonReserved) || 0) - 1) }, { merge: true });
    }
    tx.set(receiptRef, { status: "failed", failedAtMs: nowMs, leaseExpiresAtMs: 0 }, { merge: true });
  });
}
