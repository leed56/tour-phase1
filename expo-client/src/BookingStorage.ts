import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth } from 'firebase/auth';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';
import { createTourismBookingInquiryDetailed } from './tourismApi';

export type BookingRequest = {
  id: string;
  clientRequestId?: string;
  referenceNumber?: string;
  serverConfirmed?: boolean;
  itemId: string;
  itemTitle: string;
  category: string;
  price?: string;
  name: string;
  email?: string;
  date: string;
  travelers: string;
  phone: string;
  note: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
};

export type InquiryDraft = {
  intentKey: string;
  clientRequestId: string;
  itemId: string;
  itemTitle: string;
  category: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  travelers: string;
  price?: string;
  note: string;
  updatedAt: string;
};

export type SubmitInquiryInput = {
  intentKey: string;
  clientRequestId?: string;
  itemId: string;
  itemTitle: string;
  category: string;
  source: string;
  price?: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  travelers: string;
  note: string;
};

export type SubmitInquiryResult =
  | {
      ok: true;
      receipt: BookingRequest;
      referenceNumber: string;
      bookingId: string;
      duplicate?: boolean;
    }
  | {
      ok: false;
      code: string;
      error: string;
      clientRequestId: string;
      retryable: boolean;
    };

const LEGACY_KEY = 'ceylon_royal_travels_booking_requests_v1';
const RECEIPTS_PREFIX = 'ceylon_royal_travels_booking_requests_v2';
const DRAFTS_PREFIX = 'ceylon_royal_travels_inquiry_drafts_v1';

export function resolveBookingScopeId(explicitScope?: string | null): string {
  if (explicitScope && explicitScope.trim()) {
    return explicitScope.trim().replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128) || 'guest';
  }
  if (hasMobileFirebaseConfig()) {
    try {
      const user = getAuth(getMobileFirebaseApp()).currentUser;
      if (user && !user.isAnonymous && user.uid) {
        return user.uid.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128);
      }
    } catch {
      // fall through to guest
    }
  }
  return 'guest';
}

export function bookingReceiptsKeyForScope(scopeId?: string | null): string {
  return `${RECEIPTS_PREFIX}_${resolveBookingScopeId(scopeId)}`;
}

export function inquiryDraftsKeyForScope(scopeId?: string | null): string {
  return `${DRAFTS_PREFIX}_${resolveBookingScopeId(scopeId)}`;
}

export function makeClientRequestId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `inq_${Date.now()}_${rand}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128);
}

function parseList<T>(raw: string | null): T[] {
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function parseRecord<T>(raw: string | null): Record<string, T> {
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
}

export function parseTravelerCount(travelers: string): number {
  const match = String(travelers || '').match(/\d+/);
  const n = match ? Number(match[0]) : 1;
  return Number.isFinite(n) && n >= 1 && n <= 50 ? Math.round(n) : 1;
}

export async function loadBookingRequests(scopeId?: string | null): Promise<BookingRequest[]> {
  try {
    const scope = resolveBookingScopeId(scopeId);
    const key = bookingReceiptsKeyForScope(scope);
    let items = parseList<BookingRequest>(await AsyncStorage.getItem(key));

    // Only migrate legacy unscoped receipts into the isolated `guest` scope and clear immediately
    // so signed-in accounts on the same device never inherit another traveler's records.
    if (scope === 'guest') {
      const legacyRaw = await AsyncStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const legacy = parseList<BookingRequest>(legacyRaw);
        if (legacy.length > 0 && items.length === 0) {
          items = legacy;
          await AsyncStorage.setItem(key, JSON.stringify(items));
        }
        await AsyncStorage.removeItem(LEGACY_KEY);
      }
    }

    return items;
  } catch (error) {
    console.warn('Failed to load booking requests', error);
    return [];
  }
}

/**
 * Persists a server-acknowledged local receipt ONLY.
 * Never makes a network call — guarantees one inquiry submission per user intent.
 */
export async function saveBookingReceiptLocal(
  receipt: BookingRequest,
  scopeId?: string | null,
): Promise<BookingRequest> {
  const key = bookingReceiptsKeyForScope(scopeId);
  const existing = await loadBookingRequests(scopeId);
  const deduped = existing.filter(
    (entry) =>
      entry.id !== receipt.id &&
      (!receipt.clientRequestId || entry.clientRequestId !== receipt.clientRequestId) &&
      (!receipt.referenceNumber || entry.referenceNumber !== receipt.referenceNumber),
  );
  await AsyncStorage.setItem(key, JSON.stringify([receipt, ...deduped].slice(0, 50)));
  return receipt;
}

export async function loadInquiryDraft(intentKey: string, scopeId?: string | null): Promise<InquiryDraft | null> {
  try {
    const map = parseRecord<InquiryDraft>(await AsyncStorage.getItem(inquiryDraftsKeyForScope(scopeId)));
    return map[intentKey] || null;
  } catch {
    return null;
  }
}

export async function saveInquiryDraft(draft: InquiryDraft, scopeId?: string | null): Promise<void> {
  try {
    const key = inquiryDraftsKeyForScope(scopeId);
    const map = parseRecord<InquiryDraft>(await AsyncStorage.getItem(key));
    map[draft.intentKey] = { ...draft, updatedAt: new Date().toISOString() };
    await AsyncStorage.setItem(key, JSON.stringify(map));
  } catch (error) {
    console.warn('Failed to save inquiry draft', error);
  }
}

export async function clearInquiryDraft(intentKey: string, scopeId?: string | null): Promise<void> {
  try {
    const key = inquiryDraftsKeyForScope(scopeId);
    const map = parseRecord<InquiryDraft>(await AsyncStorage.getItem(key));
    if (intentKey in map) {
      delete map[intentKey];
      await AsyncStorage.setItem(key, JSON.stringify(map));
    }
  } catch {
    // non-fatal
  }
}

export async function getOrCreateInquiryDraft(
  base: Omit<InquiryDraft, 'clientRequestId' | 'updatedAt'>,
  scopeId?: string | null,
): Promise<InquiryDraft> {
  const existing = await loadInquiryDraft(base.intentKey, scopeId);
  if (existing?.clientRequestId) {
    return {
      ...existing,
      email: base.email || existing.email,
      phone: base.phone || existing.phone,
      name: base.name || existing.name,
      date: base.date || existing.date,
      travelers: base.travelers || existing.travelers,
      note: base.note || existing.note,
    };
  }
  const next: InquiryDraft = {
    ...base,
    clientRequestId: makeClientRequestId(),
    updatedAt: new Date().toISOString(),
  };
  await saveInquiryDraft(next, scopeId);
  return next;
}

/**
 * Single authoritative inquiry submission flow:
 * 1. Persists one idempotency key per user intent (reused after timeout / restart / double-tap)
 * 2. Sends exactly ONE request to `createBookingInquiry`
 * 3. Only writes a local receipt with referenceNumber + pending status after server acknowledgement
 * 4. Preserves the draft on failure so the user can retry safely without creating duplicates
 */
export async function submitBookingInquiryOnce(
  input: SubmitInquiryInput,
  scopeId?: string | null,
): Promise<SubmitInquiryResult> {
  const email = input.email.trim();
  const phone = input.phone.trim();
  const existingDraft = await loadInquiryDraft(input.intentKey, scopeId);
  const clientRequestId = (input.clientRequestId || existingDraft?.clientRequestId || makeClientRequestId())
    .replace(/[^A-Za-z0-9_-]/g, '_')
    .slice(0, 128);

  if (!email && !phone) {
    return {
      ok: false,
      code: 'INVALID_INQUIRY',
      error: 'Please enter a valid email address or phone/WhatsApp number so our team can respond.',
      clientRequestId,
      retryable: false,
    };
  }

  // Persist draft with the exact idempotency key BEFORE calling the network so an app kill
  // or timeout during acceptance reuses the same key on next retry.
  await saveInquiryDraft(
    {
      intentKey: input.intentKey,
      clientRequestId,
      itemId: input.itemId,
      itemTitle: input.itemTitle,
      category: input.category,
      name: input.name,
      email,
      phone,
      date: input.date,
      travelers: input.travelers,
      price: input.price,
      note: input.note,
      updatedAt: new Date().toISOString(),
    },
    scopeId,
  );

  const serverResult = await createTourismBookingInquiryDetailed({
    clientRequestId,
    customerName: input.name.trim() || 'Guest Traveler',
    phone,
    email,
    message: input.note || `${input.category} booking request for ${input.itemTitle}`,
    source: input.source,
    preferredDate: input.date,
    travelers: parseTravelerCount(input.travelers),
    budget: input.price || '',
    itemId: input.itemId,
    itemTitle: input.itemTitle,
    category: input.category,
  });

  if (!serverResult.ok) {
    return {
      ok: false,
      code: serverResult.code,
      error: serverResult.error,
      clientRequestId,
      retryable: serverResult.retryable,
    };
  }

  const receipt: BookingRequest = {
    id: serverResult.bookingId || clientRequestId,
    clientRequestId,
    referenceNumber: serverResult.referenceNumber,
    serverConfirmed: true,
    itemId: input.itemId,
    itemTitle: input.itemTitle,
    category: input.category,
    price: input.price,
    name: input.name.trim() || 'Guest Traveler',
    email: email || undefined,
    date: input.date,
    travelers: input.travelers,
    phone,
    note: input.note,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  await saveBookingReceiptLocal(receipt, scopeId);
  await clearInquiryDraft(input.intentKey, scopeId);

  return {
    ok: true,
    receipt,
    referenceNumber: serverResult.referenceNumber,
    bookingId: serverResult.bookingId,
    duplicate: serverResult.duplicate,
  };
}

/**
 * Legacy helper retained for compatibility — routes through `submitBookingInquiryOnce`
 * so no caller can accidentally double-send or record an unconfirmed inquiry as sent.
 */
export async function saveBookingRequest(
  request: Omit<BookingRequest, 'id' | 'status' | 'createdAt'>,
  scopeId?: string | null,
): Promise<BookingRequest | null> {
  const res = await submitBookingInquiryOnce(
    {
      intentKey: `legacy_${request.category}_${request.itemId}`,
      itemId: request.itemId,
      itemTitle: request.itemTitle,
      category: request.category,
      source: request.category === 'hotels' ? 'hotel-detail' : request.category === 'vehicles' ? 'vehicle-rental' : 'package-detail',
      price: request.price,
      name: request.name,
      email: request.email || '',
      phone: request.phone,
      date: request.date,
      travelers: request.travelers,
      note: request.note,
    },
    scopeId,
  );
  return res.ok ? res.receipt : null;
}

export async function clearBookingRequests(scopeId?: string | null): Promise<void> {
  try {
    await AsyncStorage.multiRemove([
      bookingReceiptsKeyForScope(scopeId),
      inquiryDraftsKeyForScope(scopeId),
    ]);
  } catch (error) {
    console.warn('Failed to clear booking requests', error);
  }
}
