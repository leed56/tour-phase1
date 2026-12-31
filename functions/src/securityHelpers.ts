import crypto from "node:crypto";
import type { MinimalFirestoreDb } from "./entitlements";

export const INQUIRY_RATE_LIMIT_PER_HOUR = 8;
export const INQUIRY_IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;
export const INQUIRY_CLAIM_LEASE_MS = 2 * 60 * 1000;
export const MODERATION_REASONS = ["spam", "harassment", "inappropriate", "misleading", "scam", "other"] as const;
export const MODERATION_REPORT_STATUSES = ["open", "reviewing", "resolved", "dismissed"] as const;
export const MODERATION_POST_STATUSES = ["published", "hidden", "removed"] as const;

export type ModerationReportStatus = (typeof MODERATION_REPORT_STATUSES)[number];
export type ModerationPostStatus = (typeof MODERATION_POST_STATUSES)[number];

export type DecodedTokenClaims = {
  uid?: string;
  email?: string;
  email_verified?: boolean;
  admin?: boolean;
  firebase?: { sign_in_provider?: string };
};

export function isVerifiedAdminClaims(decoded: DecodedTokenClaims | null | undefined): boolean {
  return Boolean(decoded?.uid && decoded?.admin === true && decoded?.email_verified === true);
}

export function generateInquiryReference(now = new Date()): string {
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `CRT-${ymd}-${suffix}`;
}

export function validateEmail(email: string): boolean {
  if (!email) return true; // optional when phone is provided
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
}

export function validatePhone(phone: string): boolean {
  if (!phone) return true; // optional when email is provided
  const digits = phone.replace(/[^0-9]/g, "");
  return digits.length >= 7 && digits.length <= 15 && phone.length <= 40;
}

export type NormalizedInquiryInput = {
  customerName: string;
  phone: string;
  email: string;
  preferredDate: string;
  travelers: number;
  message: string;
  source: string;
  itemId: string;
  itemTitle: string;
  itemSubtitle: string;
  category: string;
  budget: string;
  clientRequestId: string | null;
};

export function validateAndNormalizeInquiry(body: any):
  | { ok: true; data: NormalizedInquiryInput }
  | { ok: false; error: string } {
  const clean = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const customerName = clean(body?.customerName, 120) || "Guest Traveler";
  const phone = clean(body?.phone, 40);
  const email = clean(body?.email || body?.userEmail, 200);
  const message = clean(body?.message, 2000);
  const preferredDate = clean(body?.preferredDate, 100);
  const itemId = clean(body?.itemId, 200);
  const itemTitle = clean(body?.itemTitle, 300);
  const itemSubtitle = clean(body?.itemSubtitle, 300);
  const category = clean(body?.category, 60) || "general";
  const budget = clean(body?.budget, 80);
  const source = clean(body?.source, 100) || "mobile-detail";
  const rawReqId = clean(body?.clientRequestId, 128);
  const clientRequestId = rawReqId && /^[A-Za-z0-9_-]{8,128}$/.test(rawReqId) ? rawReqId : null;
  const n = Number(body?.travelers ?? body?.guestCount ?? 1);
  const travelers = Number.isFinite(n) && n >= 1 && n <= 50 ? Math.round(n) : 1;

  if (!message && !itemTitle) {
    return { ok: false, error: "Inquiry message or item title is required." };
  }
  if (!phone && !email) {
    return { ok: false, error: "Please provide a valid email address or phone number so our team can respond." };
  }
  if (!validateEmail(email)) {
    return { ok: false, error: "Invalid email address format." };
  }
  if (!validatePhone(phone)) {
    return { ok: false, error: "Invalid phone number format." };
  }

  return {
    ok: true,
    data: {
      customerName,
      phone,
      email,
      preferredDate,
      travelers,
      message: message || `Inquiry for ${itemTitle}`,
      source,
      itemId,
      itemTitle,
      itemSubtitle,
      category,
      budget,
      clientRequestId,
    },
  };
}

export function hourBucketKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 13); // YYYY-MM-DDTHH
}

export async function enforceDistributedInquiryRateLimit(
  db: MinimalFirestoreDb,
  key: string,
  maxPerHour = INQUIRY_RATE_LIMIT_PER_HOUR,
  nowMs = Date.now(),
): Promise<{ allowed: boolean; count: number; limit: number }> {
  const safeKey = crypto.createHash("sha256").update(`crt_inq_rl:${key}`).digest("hex").slice(0, 32);
  const ref = db.collection("inquiry_rate_limits").doc(`${safeKey}_${hourBucketKey(nowMs)}`);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists ? snap.data() || {} : {};
    const count = Number(data.count) || 0;
    if (count >= maxPerHour) {
      return { allowed: false, count, limit: maxPerHour };
    }
    const next = count + 1;
    tx.set(ref, { count: next, updatedAtMs: nowMs }, { merge: true });
    return { allowed: true, count: next, limit: maxPerHour };
  });
}

export type InquiryClaimResult =
  | { state: "claimed" }
  | { state: "duplicate"; bookingId: string; referenceNumber: string }
  | { state: "in_progress" };

/**
 * Atomically claims an inquiry idempotency key inside a single Firestore transaction
 * (`processing` -> `completed` | `failed`) so concurrent duplicate requests can NEVER
 * create two `booking_inquiries` documents.
 */
export async function claimInquiryIdempotencyAtomic(
  db: MinimalFirestoreDb,
  clientRequestId: string | null,
  nowMs = Date.now(),
): Promise<InquiryClaimResult> {
  if (!clientRequestId) return { state: "claimed" };
  const ref = db.collection("inquiry_idempotency").doc(clientRequestId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists) {
      const data = snap.data() || {};
      const status = typeof data.status === "string" ? data.status : "completed";
      const createdAtMs = typeof data.createdAtMs === "number" ? data.createdAtMs : 0;
      const expired = createdAtMs > 0 && nowMs - createdAtMs > INQUIRY_IDEMPOTENCY_TTL_MS;

      if (!expired && status === "completed" && typeof data.bookingId === "string") {
        return {
          state: "duplicate" as const,
          bookingId: data.bookingId,
          referenceNumber: typeof data.referenceNumber === "string" ? data.referenceNumber : data.bookingId,
        };
      }
      if (!expired && status === "processing" && nowMs - (Number(data.claimedAtMs) || 0) < INQUIRY_CLAIM_LEASE_MS) {
        return { state: "in_progress" as const };
      }
    }

    tx.set(ref, {
      status: "processing",
      claimedAtMs: nowMs,
      createdAtMs: nowMs,
    });
    return { state: "claimed" as const };
  });
}

export async function completeInquiryIdempotency(
  db: MinimalFirestoreDb,
  clientRequestId: string | null,
  bookingId: string,
  referenceNumber: string,
  nowMs = Date.now(),
): Promise<void> {
  if (!clientRequestId) return;
  const ref = db.collection("inquiry_idempotency").doc(clientRequestId);
  await db.runTransaction(async (tx) => {
    tx.set(ref, { status: "completed", bookingId, referenceNumber, completedAtMs: nowMs, createdAtMs: nowMs }, { merge: true });
  });
}

export async function failInquiryIdempotency(
  db: MinimalFirestoreDb,
  clientRequestId: string | null,
  nowMs = Date.now(),
): Promise<void> {
  if (!clientRequestId) return;
  const ref = db.collection("inquiry_idempotency").doc(clientRequestId);
  await db.runTransaction(async (tx) => {
    tx.set(ref, { status: "failed", failedAtMs: nowMs }, { merge: true });
  });
}

export async function checkInquiryIdempotency(
  db: MinimalFirestoreDb,
  clientRequestId: string | null,
  nowMs = Date.now(),
): Promise<{ exists: boolean; bookingId?: string; referenceNumber?: string }> {
  if (!clientRequestId) return { exists: false };
  const ref = db.collection("inquiry_idempotency").doc(clientRequestId);
  const snap = await db.runTransaction((tx) => tx.get(ref));
  if (!snap.exists) return { exists: false };
  const data = snap.data() || {};
  const createdAtMs = typeof data.createdAtMs === "number" ? data.createdAtMs : 0;
  if (nowMs - createdAtMs > INQUIRY_IDEMPOTENCY_TTL_MS) return { exists: false };
  if (data.status === "failed" || data.status === "processing") return { exists: false };
  return {
    exists: true,
    bookingId: typeof data.bookingId === "string" ? data.bookingId : undefined,
    referenceNumber: typeof data.referenceNumber === "string" ? data.referenceNumber : undefined,
  };
}

export async function recordInquiryIdempotency(
  db: MinimalFirestoreDb,
  clientRequestId: string | null,
  bookingId: string,
  referenceNumber: string,
  nowMs = Date.now(),
): Promise<void> {
  await completeInquiryIdempotency(db, clientRequestId, bookingId, referenceNumber, nowMs);
}

/**
 * Privacy-safe structured telemetry log: NEVER logs chat text, tokens, passwords,
 * precise coordinates, or customer phone/email.
 */
export function emitTelemetry(event: {
  name: string;
  ok: boolean;
  latencyMs?: number;
  source?: string;
  code?: string;
  uidHash?: string;
}): void {
  const safe = {
    event: event.name,
    ok: event.ok,
    ...(typeof event.latencyMs === "number" ? { latencyMs: Math.round(event.latencyMs) } : {}),
    ...(event.source ? { source: event.source } : {}),
    ...(event.code ? { code: event.code } : {}),
    ...(event.uidHash ? { uidHash: event.uidHash } : {}),
    ts: new Date().toISOString(),
  };
  console.log(JSON.stringify({ telemetry: safe }));
}

export function hashUidForLogs(uid: string): string {
  return crypto.createHash("sha256").update(`crt_log:${uid}`).digest("hex").slice(0, 12);
}
