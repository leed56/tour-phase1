import crypto from "node:crypto";

export const FREE_DAILY_AI_LIMIT = 5;
export const ANON_IP_DAILY_AI_LIMIT = 10;
export const ENTITLEMENT_CACHE_TTL_MS = 5 * 60 * 1000;
export const ACTIVE_ENTITLEMENT_IDS = ["Discover Sri Lanka Pro", "royal"] as const;
export const REVENUECAT_PROJECT_ID = process.env.REVENUECAT_PROJECT_ID || "proje85c4d88";
export const REVENUECAT_V2_ENTITLEMENT_IDS = ["entlec383bfb0c", ...ACTIVE_ENTITLEMENT_IDS] as const;

export type AiQuotaKind = "concierge" | "itinerary";

export type ServerEntitlement = {
  ok: boolean;
  isRoyal: boolean;
  entitlementId: string | null;
  expiresAt: string | null;
  source: "revenuecat_api" | "firestore_cache" | "default_free";
  transientError?: boolean;
};

export type QuotaDecision = {
  allowed: boolean;
  used: number;
  remaining: number;
  limit: number;
  isRoyal: boolean;
  reason?: "USER_QUOTA_EXCEEDED" | "ANON_IP_QUOTA_EXCEEDED";
};

export function extractBearerToken(authHeader?: string | string[]): string | null {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!raw || typeof raw !== "string") return null;
  const match = raw.trim().match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export function verifyWebhookAuthHeader(
  authHeader: string | string[] | undefined,
  expectedSecret: string | undefined,
): boolean {
  if (!expectedSecret || !expectedSecret.trim()) return false;
  const raw = (Array.isArray(authHeader) ? authHeader[0] : authHeader || "").trim();
  if (!raw) return false;
  const token = raw.replace(/^Bearer\s+/i, "").trim();
  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(expectedSecret.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function utcDayKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function hashClientIp(ip: string): string {
  return crypto.createHash("sha256").update(`crt_ip_v1:${ip.trim() || "unknown"}`).digest("hex").slice(0, 32);
}

/**
 * Verifies a user's active Royal entitlement directly against RevenueCat REST API v1
 * using the server-side secret API key. Distinguishes real free status (`ok: true, isRoyal: false`)
 * from transient API/network failures (`ok: false, transientError: true`) so callers never
 * cache a false 5-minute Free downgrade during RevenueCat outages.
 */
export async function verifyRevenueCatEntitlement(
  uid: string,
  secretApiKey: string | undefined,
  fetchFn: typeof fetch = fetch,
  nowMs = Date.now(),
): Promise<ServerEntitlement> {
  const key = secretApiKey?.trim();
  if (!uid || !key) {
    return { ok: false, isRoyal: false, entitlementId: null, expiresAt: null, source: "default_free", transientError: false };
  }

  const isV2Key = key.startsWith("dk_");
  const url = isV2Key
    ? `https://api.revenuecat.com/v2/projects/${encodeURIComponent(REVENUECAT_PROJECT_ID)}/customers/${encodeURIComponent(uid)}/active_entitlements`
    : `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(uid)}`;

  let res: Response;
  try {
    res = await fetchFn(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${key}`,
        Accept: "application/json",
      },
    });
  } catch {
    return { ok: false, isRoyal: false, entitlementId: null, expiresAt: null, source: "default_free", transientError: true };
  }

  if (res.status === 404) {
    // Subscriber does not exist in RevenueCat yet => authoritatively free.
    return { ok: true, isRoyal: false, entitlementId: null, expiresAt: null, source: "revenuecat_api" };
  }

  if (!res.ok) {
    // 5xx, 429, or unexpected auth error => transient failure; do NOT cache negative result.
    return { ok: false, isRoyal: false, entitlementId: null, expiresAt: null, source: "default_free", transientError: true };
  }

  if (isV2Key) {
    const data = (await res.json()) as {
      items?: Array<{ entitlement_id?: string; expires_at?: number | null }>;
    };
    const items = Array.isArray(data?.items) ? data.items : [];
    for (const item of items) {
      const id = item.entitlement_id || "";
      if (!REVENUECAT_V2_ENTITLEMENT_IDS.includes(id as any)) continue;
      const expMs = typeof item.expires_at === "number" ? item.expires_at : null;
      if (!expMs || expMs > nowMs) {
        return {
          ok: true,
          isRoyal: true,
          entitlementId: id === "entlec383bfb0c" ? "Discover Sri Lanka Pro" : id,
          expiresAt: expMs ? new Date(expMs).toISOString() : null,
          source: "revenuecat_api",
        };
      }
    }
    return { ok: true, isRoyal: false, entitlementId: null, expiresAt: null, source: "revenuecat_api" };
  }

  const data = (await res.json()) as {
    subscriber?: {
      entitlements?: Record<string, { expires_date?: string | null }>;
    };
  };
  const entitlements = data?.subscriber?.entitlements || {};

  for (const id of ACTIVE_ENTITLEMENT_IDS) {
    const entry = entitlements[id];
    if (!entry) continue;
    const exp = entry.expires_date ?? null;
    if (!exp || Date.parse(exp) > nowMs) {
      return {
        ok: true,
        isRoyal: true,
        entitlementId: id,
        expiresAt: exp,
        source: "revenuecat_api",
      };
    }
  }

  return { ok: true, isRoyal: false, entitlementId: null, expiresAt: null, source: "revenuecat_api" };
}

export type ParsedWebhookEvent = {
  eventId: string;
  eventType: string;
  eventTimestampMs: number;
  affectedUids: string[];
  isRelevantProduct: boolean;
  fallbackIsRoyal: boolean;
  entitlementId: string | null;
  expiresAt: string | null;
};

/**
 * Parses a RevenueCat webhook payload, handling TRANSFER (multiple UIDs),
 * unrelated products/entitlements, event IDs (idempotency), and timestamps (ordering).
 */
export function parseRevenueCatWebhookEvent(payload: any, nowMs = Date.now()): ParsedWebhookEvent | null {
  const event = payload?.event;
  if (!event || typeof event !== "object") return null;

  const eventType = typeof event.type === "string" ? event.type.toUpperCase().trim() : "";
  if (!eventType) return null;

  const eventTimestampMs =
    typeof event.event_timestamp_ms === "number" && Number.isFinite(event.event_timestamp_ms)
      ? event.event_timestamp_ms
      : nowMs;

  const uidSet = new Set<string>();
  const pushUid = (v: unknown) => {
    if (typeof v === "string" && v.trim() && !v.startsWith("$RCAnonymousID:")) {
      uidSet.add(v.trim());
    } else if (typeof v === "string" && v.trim()) {
      uidSet.add(v.trim());
    }
  };

  pushUid(event.app_user_id);
  pushUid(event.original_app_user_id);
  if (Array.isArray(event.transferred_from)) event.transferred_from.forEach(pushUid);
  if (Array.isArray(event.transferred_to)) event.transferred_to.forEach(pushUid);

  const affectedUids = Array.from(uidSet);
  if (affectedUids.length === 0) return null;

  const eventId =
    typeof event.id === "string" && event.id.trim()
      ? event.id.trim()
      : crypto
          .createHash("sha256")
          .update(`${eventType}:${affectedUids.join(",")}:${eventTimestampMs}`)
          .digest("hex")
          .slice(0, 32);

  const entitlementIds: string[] = Array.isArray(event.entitlement_ids)
    ? event.entitlement_ids
    : typeof event.entitlement_id === "string"
      ? [event.entitlement_id]
      : [];

  const matchedId = ACTIVE_ENTITLEMENT_IDS.find((id) => entitlementIds.includes(id)) || null;
  const isTransfer = eventType === "TRANSFER";
  const isRelevantProduct = isTransfer || Boolean(matchedId) || entitlementIds.length === 0;

  const expMs = typeof event.expiration_at_ms === "number" ? event.expiration_at_ms : null;
  const expiresAt = expMs ? new Date(expMs).toISOString() : null;

  const revokingEvents = new Set(["EXPIRATION", "REFUND", "REVOCATION"]);
  const grantingEvents = new Set([
    "INITIAL_PURCHASE",
    "RENEWAL",
    "PRODUCT_CHANGE",
    "UNCANCELLATION",
    "NON_RENEWING_PURCHASE",
  ]);

  let fallbackIsRoyal = false;
  if (!revokingEvents.has(eventType) && matchedId) {
    if (grantingEvents.has(eventType)) {
      fallbackIsRoyal = !expMs || expMs > nowMs;
    } else if (expMs) {
      fallbackIsRoyal = expMs > nowMs;
    }
  }

  return {
    eventId,
    eventType,
    eventTimestampMs,
    affectedUids,
    isRelevantProduct,
    fallbackIsRoyal,
    entitlementId: matchedId,
    expiresAt,
  };
}

export type MinimalFirestoreTx = {
  get: (ref: any) => Promise<{ exists: boolean; data: () => Record<string, any> | undefined }>;
  set: (ref: any, data: Record<string, any>, options?: { merge?: boolean }) => void;
};

export type MinimalFirestoreDb = {
  collection: (name: string) => { doc: (id: string) => any };
  runTransaction: <T>(fn: (tx: MinimalFirestoreTx) => Promise<T>) => Promise<T>;
};

/**
 * Resolves authoritative entitlement with cache + safe transient error handling:
 * - Never writes a 5-minute negative cache when RevenueCat API fails transiently.
 * - Preserves valid non-expired cached Royal entitlement across transient outages.
 * - Supports `forceRefresh = true` after purchase/restore or webhook reconciliation.
 */
export async function resolveEntitlementWithCache(
  db: MinimalFirestoreDb,
  uid: string,
  secretApiKey: string | undefined,
  options?: { forceRefresh?: boolean; fetchFn?: typeof fetch; nowMs?: number },
): Promise<ServerEntitlement> {
  const nowMs = options?.nowMs ?? Date.now();
  const forceRefresh = Boolean(options?.forceRefresh);
  const docRef = db.collection("user_entitlements").doc(uid);

  let cachedValidRoyal = false;
  let cachedEntitlementId: string | null = null;
  let cachedExpiresAt: string | null = null;
  let cacheFresh = false;

  try {
    const snap = await (docRef.get ? docRef.get() : db.runTransaction((tx) => tx.get(docRef)));
    if (snap.exists) {
      const data = snap.data() || {};
      const syncedAtMs = typeof data.syncedAtMs === "number" ? data.syncedAtMs : 0;
      const expiresAt = typeof data.expiresAt === "string" ? data.expiresAt : null;
      const notExpired = !expiresAt || Date.parse(expiresAt) > nowMs;
      cachedValidRoyal = Boolean(data.isRoyal) && notExpired;
      cachedEntitlementId = typeof data.entitlementId === "string" ? data.entitlementId : null;
      cachedExpiresAt = expiresAt;
      cacheFresh = nowMs - syncedAtMs < ENTITLEMENT_CACHE_TTL_MS;

      if (!forceRefresh && cacheFresh) {
        return {
          ok: true,
          isRoyal: cachedValidRoyal,
          entitlementId: cachedEntitlementId,
          expiresAt: cachedExpiresAt,
          source: "firestore_cache",
        };
      }
    }
  } catch {
    // proceed to live check
  }

  if (!secretApiKey?.trim()) {
    return {
      ok: false,
      isRoyal: cachedValidRoyal,
      entitlementId: cachedEntitlementId,
      expiresAt: cachedExpiresAt,
      source: cachedValidRoyal ? "firestore_cache" : "default_free",
    };
  }

  const verified = await verifyRevenueCatEntitlement(uid, secretApiKey, options?.fetchFn, nowMs);

  if (!verified.ok) {
    // Transient RevenueCat API failure: NEVER overwrite Firestore with a 5-min Free cache.
    if (cachedValidRoyal) {
      return {
        ok: false,
        isRoyal: true,
        entitlementId: cachedEntitlementId,
        expiresAt: cachedExpiresAt,
        source: "firestore_cache",
        transientError: true,
      };
    }
    return verified;
  }

  // Only cache authoritative responses from RevenueCat.
  await db.runTransaction(async (tx) => {
    tx.set(
      docRef,
      {
        uid,
        isRoyal: verified.isRoyal,
        entitlementId: verified.entitlementId,
        expiresAt: verified.expiresAt,
        syncedAtMs: nowMs,
        updatedAt: new Date(nowMs).toISOString(),
      },
      { merge: true },
    );
  });

  return verified;
}

/**
 * Processes a RevenueCat webhook atomically with:
 * - Duplicate event ID deduplication (`revenuecat_webhook_events/{eventId}`)
 * - Unrelated-product filtering
 * - Out-of-order timestamp guard
 * - Live reconciliation against RevenueCat's current subscriber state for all affected UIDs (including TRANSFERs)
 */
export async function processRevenueCatWebhook(
  db: MinimalFirestoreDb,
  payload: any,
  secretApiKey: string | undefined,
  options?: { fetchFn?: typeof fetch; nowMs?: number },
): Promise<{
  ok: boolean;
  duplicate?: boolean;
  ignored?: boolean;
  stale?: boolean;
  reconciled: Array<{ uid: string; isRoyal: boolean }>;
  eventType?: string;
}> {
  const nowMs = options?.nowMs ?? Date.now();
  const parsed = parseRevenueCatWebhookEvent(payload, nowMs);
  if (!parsed) {
    return { ok: false, reconciled: [] };
  }

  if (!parsed.isRelevantProduct) {
    return { ok: true, ignored: true, reconciled: [], eventType: parsed.eventType };
  }

  // Atomic idempotency claim
  const eventRef = db.collection("revenuecat_webhook_events").doc(parsed.eventId);
  const alreadyProcessed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(eventRef);
    if (snap.exists) return true;
    tx.set(eventRef, {
      eventId: parsed.eventId,
      eventType: parsed.eventType,
      eventTimestampMs: parsed.eventTimestampMs,
      affectedUids: parsed.affectedUids,
      receivedAt: new Date(nowMs).toISOString(),
    });
    return false;
  });

  if (alreadyProcessed) {
    return { ok: true, duplicate: true, reconciled: [], eventType: parsed.eventType };
  }

  const reconciled: Array<{ uid: string; isRoyal: boolean }> = [];
  let allStale = true;

  for (const uid of parsed.affectedUids) {
    const entRef = db.collection("user_entitlements").doc(uid);
    const existingSnap = await db.runTransaction((tx) => tx.get(entRef));
    const existingData = existingSnap.exists ? existingSnap.data() || {} : {};
    const lastEventTs = typeof existingData.lastEventTimestampMs === "number" ? existingData.lastEventTimestampMs : 0;

    if (lastEventTs > 0 && parsed.eventTimestampMs < lastEventTs) {
      // Out-of-order event — still reconcile live if secret key is available, otherwise skip overwrite.
      if (!secretApiKey?.trim()) {
        reconciled.push({ uid, isRoyal: Boolean(existingData.isRoyal) });
        continue;
      }
    } else {
      allStale = false;
    }

    // Reconcile against RevenueCat's current subscriber state when secret key is configured.
    if (secretApiKey?.trim()) {
      const live = await verifyRevenueCatEntitlement(uid, secretApiKey, options?.fetchFn, nowMs);
      if (live.ok) {
        await db.runTransaction(async (tx) => {
          tx.set(
            entRef,
            {
              uid,
              isRoyal: live.isRoyal,
              entitlementId: live.entitlementId,
              expiresAt: live.expiresAt,
              lastEventType: parsed.eventType,
              lastEventTimestampMs: Math.max(lastEventTs, parsed.eventTimestampMs),
              syncedAtMs: nowMs,
              updatedAt: new Date(nowMs).toISOString(),
            },
            { merge: true },
          );
        });
        reconciled.push({ uid, isRoyal: live.isRoyal });
        continue;
      }
    }

    // Fallback when RC API is unreachable/unconfigured: only apply for non-transfer events when not out-of-order.
    if (parsed.eventType !== "TRANSFER" && parsed.eventTimestampMs >= lastEventTs) {
      await db.runTransaction(async (tx) => {
        tx.set(
          entRef,
          {
            uid,
            isRoyal: parsed.fallbackIsRoyal,
            entitlementId: parsed.entitlementId,
            expiresAt: parsed.expiresAt,
            lastEventType: parsed.eventType,
            lastEventTimestampMs: parsed.eventTimestampMs,
            syncedAtMs: nowMs,
            updatedAt: new Date(nowMs).toISOString(),
          },
          { merge: true },
        );
      });
      reconciled.push({ uid, isRoyal: parsed.fallbackIsRoyal });
    } else {
      reconciled.push({ uid, isRoyal: Boolean(existingData.isRoyal) });
    }
  }

  return {
    ok: true,
    stale: allStale && !secretApiKey?.trim(),
    reconciled,
    eventType: parsed.eventType,
  };
}

/**
 * Atomically checks and increments daily AI quota inside a Firestore transaction.
 * For anonymous users, also enforces an atomic per-IP-hash daily ceiling
 * (`ANON_IP_DAILY_AI_LIMIT`) to prevent infinite anonymous-UID farming.
 */
export async function consumeDailyAiQuota(
  db: MinimalFirestoreDb,
  uid: string,
  kind: AiQuotaKind,
  isRoyal: boolean,
  dayKey = utcDayKey(),
  options?: { isAnonymous?: boolean; ipHash?: string },
): Promise<QuotaDecision> {
  const field = kind === "concierge" ? "conciergeCount" : "itineraryCount";
  const userDocRef = db.collection("ai_usage_daily").doc(`${uid}_${dayKey}`);
  const enforceAnonIpCap = !isRoyal && Boolean(options?.isAnonymous) && Boolean(options?.ipHash);
  const ipDocRef = enforceAnonIpCap
    ? db.collection("ai_usage_ip_daily").doc(`${options!.ipHash}_${dayKey}`)
    : null;

  return db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userDocRef);
    const userData = userSnap.exists ? userSnap.data() || {} : {};
    const current = Number(userData[field]) || 0;

    let ipCurrent = 0;
    if (ipDocRef) {
      const ipSnap = await tx.get(ipDocRef);
      const ipData = ipSnap.exists ? ipSnap.data() || {} : {};
      ipCurrent = Number(ipData.totalAnonCount) || 0;
    }

    if (!isRoyal && current >= FREE_DAILY_AI_LIMIT) {
      return {
        allowed: false,
        used: current,
        remaining: 0,
        limit: FREE_DAILY_AI_LIMIT,
        isRoyal: false,
        reason: "USER_QUOTA_EXCEEDED",
      };
    }

    if (ipDocRef && ipCurrent >= ANON_IP_DAILY_AI_LIMIT) {
      return {
        allowed: false,
        used: current,
        remaining: 0,
        limit: FREE_DAILY_AI_LIMIT,
        isRoyal: false,
        reason: "ANON_IP_QUOTA_EXCEEDED",
      };
    }

    const next = current + 1;
    tx.set(
      userDocRef,
      {
        uid,
        dayKey,
        [field]: next,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );

    if (ipDocRef) {
      tx.set(
        ipDocRef,
        {
          ipHash: options!.ipHash,
          dayKey,
          totalAnonCount: ipCurrent + 1,
          updatedAt: new Date().toISOString(),
        },
        { merge: true },
      );
    }

    return {
      allowed: true,
      used: next,
      remaining: isRoyal ? -1 : Math.max(0, FREE_DAILY_AI_LIMIT - next),
      limit: isRoyal ? -1 : FREE_DAILY_AI_LIMIT,
      isRoyal,
    };
  });
}
