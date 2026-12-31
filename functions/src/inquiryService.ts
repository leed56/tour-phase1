import crypto from "node:crypto";
import type * as admin from "firebase-admin";
import {
  generateInquiryReference,
  INQUIRY_IDEMPOTENCY_TTL_MS,
  type NormalizedInquiryInput,
} from "./securityHelpers";

export function computeInquiryPayloadHash(input: NormalizedInquiryInput): string {
  const canonical = JSON.stringify({
    customerName: input.customerName,
    phone: input.phone,
    email: input.email,
    preferredDate: input.preferredDate,
    travelers: input.travelers,
    message: input.message,
    source: input.source,
    itemId: input.itemId,
    itemTitle: input.itemTitle,
    itemSubtitle: input.itemSubtitle,
    category: input.category,
    budget: input.budget,
  });
  return crypto.createHash("sha256").update(canonical).digest("hex");
}

export function deriveScopedIdempotencyDocId(callerScope: string, requestKey: string): string {
  return crypto.createHash("sha256").update(`crt_inq_v2:${callerScope}:${requestKey}`).digest("hex").slice(0, 48);
}

/**
 * Legacy compatibility key for pre-v2 clients / guests omitting `clientRequestId`.
 * Scoped to caller + 5-minute window + payload fingerprint so duplicate taps collapse
 * while distinct or later legitimate inquiries are never silently dropped.
 */
export function deriveLegacyCompatRequestKey(
  callerScope: string,
  payloadHash: string,
  nowMs = Date.now(),
): string {
  const fiveMinBucket = Math.floor(nowMs / (5 * 60 * 1000));
  return `legacy_${crypto.createHash("sha256").update(`${callerScope}:${fiveMinBucket}:${payloadHash}`).digest("hex").slice(0, 24)}`;
}

export type AtomicInquiryResult =
  | {
      ok: true;
      duplicate: boolean;
      bookingId: string;
      referenceNumber: string;
      status: "new";
    }
  | {
      ok: false;
      httpStatus: 400 | 409;
      code: "MISSING_CLIENT_REQUEST_ID" | "IDEMPOTENCY_PAYLOAD_MISMATCH";
      error: string;
    };

/**
 * Commits `booking_inquiries/{bookingId}` AND its durable idempotency receipt
 * `inquiry_idempotency/{receiptId}` together inside ONE Firestore transaction.
 *
 * Guarantees:
 * - Zero split-brain window between claim, inquiry write, and completion.
 * - Failure before commit leaves zero documents in either collection.
 * - Lost HTTP response after commit returns the exact original `bookingId` + `referenceNumber`.
 * - Reusing an existing `clientRequestId` with a different payload returns 409 mismatch.
 * - Scoped to caller (`uid:<uid>` or `ipHash:<hash>`) so callers cannot collide across accounts.
 */
export async function createBookingInquiryAtomic(
  db: admin.firestore.Firestore,
  params: {
    parsed: NormalizedInquiryInput;
    callerScope: string;
    verifiedUid: string;
    verifiedEmail: string;
    authMode: "firebase" | "anonymous" | "guest";
    appCheckVerified: boolean;
    createdFrom: string;
    serverTimestampFn: () => unknown;
    requireClientRequestId?: boolean;
    nowMs?: number;
    onBeforeCommit?: () => void;
  },
): Promise<AtomicInquiryResult> {
  const nowMs = params.nowMs ?? Date.now();
  const payloadHash = computeInquiryPayloadHash(params.parsed);

  let effectiveKey = params.parsed.clientRequestId;
  if (!effectiveKey) {
    if (params.requireClientRequestId) {
      return {
        ok: false,
        httpStatus: 400,
        code: "MISSING_CLIENT_REQUEST_ID",
        error: "A valid clientRequestId (8–128 chars) is required for this client version.",
      };
    }
    effectiveKey = deriveLegacyCompatRequestKey(params.callerScope, payloadHash, nowMs);
  }

  const receiptId = deriveScopedIdempotencyDocId(params.callerScope, effectiveKey);
  const receiptRef = db.collection("inquiry_idempotency").doc(receiptId);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(receiptRef);
    if (snap.exists) {
      const data = snap.data() || {};
      const createdAtMs = typeof data.createdAtMs === "number" ? data.createdAtMs : 0;
      const expired = createdAtMs > 0 && nowMs - createdAtMs > INQUIRY_IDEMPOTENCY_TTL_MS;

      if (!expired && typeof data.bookingId === "string" && typeof data.referenceNumber === "string") {
        if (data.payloadHash && data.payloadHash !== payloadHash) {
          return {
            ok: false,
            httpStatus: 409,
            code: "IDEMPOTENCY_PAYLOAD_MISMATCH",
            error: "This request key was already used for a different inquiry payload.",
          };
        }
        return {
          ok: true,
          duplicate: true,
          bookingId: data.bookingId,
          referenceNumber: data.referenceNumber,
          status: "new",
        };
      }
    }

    const bookingRef = db.collection("booking_inquiries").doc();
    const referenceNumber = generateInquiryReference(new Date(nowMs));
    const nowIso = new Date(nowMs).toISOString();

    const inquiryDoc = {
      referenceNumber,
      customerName: params.parsed.customerName,
      phone: params.parsed.phone,
      email: params.verifiedEmail || params.parsed.email,
      preferredDate: params.parsed.preferredDate,
      travelers: params.parsed.travelers,
      guestCount: params.parsed.travelers,
      message: params.parsed.message,
      source: params.parsed.source,
      itemId: params.parsed.itemId,
      itemTitle: params.parsed.itemTitle,
      itemSubtitle: params.parsed.itemSubtitle,
      category: params.parsed.category,
      budget: params.parsed.budget,
      userId: params.verifiedUid,
      userEmail: params.verifiedEmail,
      authMode: params.authMode,
      appCheckVerified: params.appCheckVerified,
      createdFrom: params.createdFrom,
      status: "new",
      statusHistory: [{ status: "new", at: nowIso, actor: params.authMode }],
      createdAt: params.serverTimestampFn(),
      updatedAt: params.serverTimestampFn(),
    };

    const receiptDoc = {
      bookingId: bookingRef.id,
      referenceNumber,
      payloadHash,
      callerScope: params.callerScope,
      status: "completed",
      createdAtMs: nowMs,
      completedAtMs: nowMs,
    };

    params.onBeforeCommit?.();

    tx.set(bookingRef, inquiryDoc);
    tx.set(receiptRef, receiptDoc);

    return {
      ok: true,
      duplicate: false,
      bookingId: bookingRef.id,
      referenceNumber,
      status: "new",
    };
  });
}
