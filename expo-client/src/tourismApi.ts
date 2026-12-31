import { getFirebaseIdToken } from './mobileFirebaseAuth';
import { getTourismApiBaseUrl } from './environment';
import { trackEvent } from './analytics';

const DEFAULT_TIMEOUT_MS = 25_000;

export function makeAiClientRequestId(kind: 'concierge' | 'itinerary'): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `ai_${kind}_${Date.now()}_${rand}`;
}

export type AiResponseSource = 'gemini' | 'curated_fallback';

export type AiQuotaInfo = {
  isRoyal: boolean;
  remaining: number;
  limit: number;
  consumed?: boolean;
};

export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'QUOTA_EXCEEDED'
  | 'ANON_QUOTA_EXCEEDED'
  | 'RATE_LIMITED'
  | 'INVALID_INQUIRY'
  | 'TIMEOUT'
  | 'NETWORK'
  | 'SERVER';

export type StructuredAiResult<T> =
  | { ok: true; data: T; source: AiResponseSource; quota: AiQuotaInfo | null; suggestions?: string[] }
  | { ok: false; code: ApiErrorCode; error: string; retryable: boolean; quota?: AiQuotaInfo | null };

async function buildAuthorizedHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = await getFirebaseIdToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchWithTimeoutAndRetry(
  url: string,
  init: RequestInit,
  options?: { timeoutMs?: number; retries?: number },
): Promise<{ response?: Response; errorCode?: 'TIMEOUT' | 'NETWORK'; errorMessage?: string }> {
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxAttempts = (options?.retries ?? 1) + 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timer);
      if (response.status >= 502 && response.status <= 504 && attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      return { response };
    } catch (error) {
      clearTimeout(timer);
      const isAbort = error instanceof Error && error.name === 'AbortError';
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      return {
        errorCode: isAbort ? 'TIMEOUT' : 'NETWORK',
        errorMessage: isAbort
          ? 'Request timed out. Please check your connection and try again.'
          : 'Network error. Please check your internet connection.',
      };
    }
  }
  return { errorCode: 'NETWORK', errorMessage: 'Unable to reach server.' };
}

export function normalizeAiSource(raw: unknown): AiResponseSource {
  return raw === 'gemini' ? 'gemini' : 'curated_fallback';
}

export function parseQuotaInfo(raw: any): AiQuotaInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.isRoyal !== 'boolean') return null;
  return {
    isRoyal: raw.isRoyal,
    remaining: typeof raw.remaining === 'number' ? raw.remaining : -1,
    limit: typeof raw.limit === 'number' ? raw.limit : -1,
    ...(typeof raw.consumed === 'boolean' ? { consumed: raw.consumed } : {}),
  };
}

export type GeneratedItineraryDay = {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  hotelSuggestion?: string;
  chauffeurNote?: string;
};

export type GeneratedItinerary = {
  title: string;
  summary: string;
  days: GeneratedItineraryDay[];
  suggestedPois: string[];
  estimatedStyle: string;
  disclaimer: string;
};

export type GenerateItineraryInput = {
  language: string;
  days: number;
  travelers: number;
  budgetLevel: 'premium' | 'luxury' | 'ultra-luxury';
  interests: string[];
  startLocation?: string;
  halalFriendly?: boolean;
  familyFriendly?: boolean;
  clientRequestId?: string;
};

export type ConciergeChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

export async function generateTourismItineraryDetailed(
  input: GenerateItineraryInput,
): Promise<StructuredAiResult<GeneratedItinerary>> {
  const clientRequestId = (input.clientRequestId || '').trim() || makeAiClientRequestId('itinerary');
  const body = JSON.stringify({ ...input, clientRequestId });
  const headers = await buildAuthorizedHeaders();
  const { response, errorCode, errorMessage } = await fetchWithTimeoutAndRetry(
    `${getTourismApiBaseUrl()}/generateItinerary`,
    { method: 'POST', headers, body },
    { timeoutMs: 25_000, retries: 1 },
  );

  if (!response) {
    trackEvent('app_error', { area: 'itinerary_api', code: errorCode || 'NETWORK' });
    return { ok: false, code: errorCode || 'NETWORK', error: errorMessage || 'Network error', retryable: true };
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    return { ok: false, code: 'SERVER', error: 'Unexpected server response.', retryable: true };
  }

  if (!response.ok || !data?.ok || !data?.itinerary) {
    const code = (data?.code || (response.status === 429 ? 'QUOTA_EXCEEDED' : response.status === 401 ? 'UNAUTHORIZED' : 'SERVER')) as ApiErrorCode;
    if (code === 'QUOTA_EXCEEDED' || code === 'ANON_QUOTA_EXCEEDED') {
      trackEvent('ai_quota_exceeded', { kind: 'itinerary', code });
    }
    return {
      ok: false,
      code,
      error: typeof data?.error === 'string' ? data.error : 'Unable to generate itinerary.',
      retryable: response.status >= 500,
      quota: code === 'QUOTA_EXCEEDED' ? { isRoyal: false, remaining: 0, limit: Number(data?.limit) || 5 } : null,
    };
  }

  const source = normalizeAiSource(data.source);
  trackEvent(source === 'gemini' ? 'ai_live_used' : 'ai_fallback_used', { kind: 'itinerary' });
  return {
    ok: true,
    data: data.itinerary as GeneratedItinerary,
    source,
    quota: parseQuotaInfo(data.quota),
  };
}

export async function generateTourismItinerary(input: GenerateItineraryInput): Promise<GeneratedItinerary | null> {
  const res = await generateTourismItineraryDetailed(input);
  return res.ok ? res.data : null;
}

export async function sendConciergeChatMessageDetailed(input: {
  language: string;
  message: string;
  history: ConciergeChatMessage[];
  clientRequestId?: string;
}): Promise<StructuredAiResult<string>> {
  const clientRequestId = (input.clientRequestId || '').trim() || makeAiClientRequestId('concierge');
  const body = JSON.stringify({
    clientRequestId,
    language: input.language,
    message: input.message,
    messages: input.history.map((entry) => ({ role: entry.role, content: entry.text })),
  });
  const headers = await buildAuthorizedHeaders();
  const { response, errorCode, errorMessage } = await fetchWithTimeoutAndRetry(
    `${getTourismApiBaseUrl()}/aiConcierge`,
    { method: 'POST', headers, body },
    { timeoutMs: 25_000, retries: 1 },
  );

  if (!response) {
    trackEvent('app_error', { area: 'concierge_api', code: errorCode || 'NETWORK' });
    return { ok: false, code: errorCode || 'NETWORK', error: errorMessage || 'Network error', retryable: true };
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    return { ok: false, code: 'SERVER', error: 'Unexpected server response.', retryable: true };
  }

  if (!response.ok || !data?.ok || !data?.message) {
    const code = (data?.code || (response.status === 429 ? 'QUOTA_EXCEEDED' : response.status === 401 ? 'UNAUTHORIZED' : 'SERVER')) as ApiErrorCode;
    if (code === 'QUOTA_EXCEEDED' || code === 'ANON_QUOTA_EXCEEDED') {
      trackEvent('ai_quota_exceeded', { kind: 'concierge', code });
    }
    return {
      ok: false,
      code,
      error: typeof data?.error === 'string' ? data.error : 'Unable to reach concierge.',
      retryable: response.status >= 500,
      quota: code === 'QUOTA_EXCEEDED' ? { isRoyal: false, remaining: 0, limit: Number(data?.limit) || 5 } : null,
    };
  }

  const source = normalizeAiSource(data.source);
  trackEvent(source === 'gemini' ? 'ai_live_used' : 'ai_fallback_used', { kind: 'concierge' });
  return {
    ok: true,
    data: String(data.message),
    source,
    quota: parseQuotaInfo(data.quota),
    suggestions: Array.isArray(data.suggestions) ? data.suggestions.map(String).slice(0, 4) : [],
  };
}

export async function sendConciergeChatMessage(input: {
  language: string;
  message: string;
  history: ConciergeChatMessage[];
}): Promise<string | null> {
  const res = await sendConciergeChatMessageDetailed(input);
  return res.ok ? res.data : null;
}

export async function refreshServerEntitlement(): Promise<void> {
  try {
    const headers = await buildAuthorizedHeaders();
    if (!headers.Authorization) return;
    await fetch(`${getTourismApiBaseUrl()}/refreshEntitlement`, {
      method: 'POST',
      headers,
    });
  } catch (error) {
    console.warn('Server entitlement refresh failed', error);
  }
}

export type BookingInquiryResponse = {
  ok: true;
  bookingId: string;
  referenceNumber: string;
  status: string;
  duplicate?: boolean;
};

export type BookingInquiryDetailedResult =
  | BookingInquiryResponse
  | {
      ok: false;
      code: ApiErrorCode | 'INQUIRY_RATE_LIMITED' | 'INQUIRY_IN_PROGRESS' | 'APP_CHECK_FAILED';
      error: string;
      retryable: boolean;
    };

export async function createTourismBookingInquiryDetailed(
  input: Record<string, unknown>,
): Promise<BookingInquiryDetailedResult> {
  const headers = await buildAuthorizedHeaders();
  const { response, errorCode, errorMessage } = await fetchWithTimeoutAndRetry(
    `${getTourismApiBaseUrl()}/createBookingInquiry`,
    { method: 'POST', headers, body: JSON.stringify(input) },
    { timeoutMs: 20_000, retries: 1 },
  );
  if (!response) {
    return {
      ok: false,
      code: errorCode || 'NETWORK',
      error: errorMessage || 'Network error. Your draft is saved so you can safely retry.',
      retryable: true,
    };
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.ok) {
    const code = (data?.code || (response.status === 429 ? 'INQUIRY_RATE_LIMITED' : response.status === 400 ? 'INVALID_INQUIRY' : 'SERVER')) as
      | ApiErrorCode
      | 'INQUIRY_RATE_LIMITED'
      | 'INQUIRY_IN_PROGRESS'
      | 'APP_CHECK_FAILED';
    return {
      ok: false,
      code,
      error: typeof data?.error === 'string' ? data.error : 'Unable to confirm inquiry with our server.',
      retryable: response.status >= 500 || response.status === 409,
    };
  }
  trackEvent(input.category === 'vehicles' ? 'vehicle_inquiry_submitted' : 'quote_requested', {
    category: String(input.category || 'general'),
  });
  return {
    ok: true,
    bookingId: String(data.bookingId || ''),
    referenceNumber: String(data.referenceNumber || data.bookingId || ''),
    status: String(data.status || 'new'),
    duplicate: Boolean(data.duplicate),
  };
}

export async function createTourismBookingInquiry(input: Record<string, unknown>): Promise<BookingInquiryResponse | null> {
  try {
    const res = await createTourismBookingInquiryDetailed(input);
    return res.ok ? res : null;
  } catch (error) {
    console.warn('Tourism booking API failed', error);
    return null;
  }
}

export async function deleteCloudAccountData(): Promise<{ ok: boolean; code?: string; subscriptionNotice?: string; error?: string }> {
  try {
    const headers = await buildAuthorizedHeaders();
    if (!headers.Authorization) return { ok: false, code: 'UNAUTHORIZED', error: 'Not signed in' };
    const { response } = await fetchWithTimeoutAndRetry(
      `${getTourismApiBaseUrl()}/deleteUserAccountData`,
      { method: 'POST', headers, body: '{}' },
      { timeoutMs: 25_000, retries: 0 },
    );
    if (!response) return { ok: false, code: 'NETWORK', error: 'Network error while deleting account data.' };
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        code: typeof data?.code === 'string' ? data.code : undefined,
        error: typeof data?.error === 'string' ? data.error : 'Unable to delete cloud data.',
      };
    }
    trackEvent('account_deleted', { ok: true });
    return { ok: true, subscriptionNotice: typeof data.subscriptionNotice === 'string' ? data.subscriptionNotice : undefined };
  } catch {
    return { ok: false, code: 'NETWORK', error: 'Unable to reach account deletion service.' };
  }
}
