export type AnalyticsEventName =
  | 'trip_created'
  | 'trip_updated'
  | 'trip_deleted'
  | 'trip_shared'
  | 'itinerary_saved'
  | 'destination_added'
  | 'hotel_affiliate_click'
  | 'vehicle_inquiry_submitted'
  | 'quote_requested'
  | 'paywall_viewed'
  | 'purchase_completed'
  | 'purchase_restored'
  | 'ai_live_used'
  | 'ai_fallback_used'
  | 'ai_quota_exceeded'
  | 'ugc_report_submitted'
  | 'ugc_user_blocked'
  | 'account_deleted'
  | 'app_error';

const BLOCKED_PROP_KEYS = /password|token|secret|email|phone|contact|address|lat|lng|latitude|longitude|message|prompt|chat|history|note|cookie/i;

export type SanitizedEventProps = Record<string, string | number | boolean>;

export function sanitizeAnalyticsProps(props?: Record<string, unknown>): SanitizedEventProps {
  const out: SanitizedEventProps = {};
  if (!props) return out;
  for (const [k, v] of Object.entries(props)) {
    if (BLOCKED_PROP_KEYS.test(k)) continue;
    if (typeof v === 'string') out[k] = v.slice(0, 120);
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
  }
  return out;
}

const recentEvents: Array<{ name: AnalyticsEventName; props: SanitizedEventProps; ts: string }> = [];

/**
 * Privacy-conscious event tracker.
 * - Drops any PII, tokens, precise GPS, chat history, or customer contact details.
 * - Note: `hotel_affiliate_click` tracks outbound Partner clicks only — NEVER actual bookings/commissions.
 */
export function trackEvent(name: AnalyticsEventName, props?: Record<string, unknown>): void {
  const sanitized = sanitizeAnalyticsProps(props);
  const entry = { name, props: sanitized, ts: new Date().toISOString() };
  recentEvents.push(entry);
  if (recentEvents.length > 50) recentEvents.shift();
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.debug('[analytics]', name, sanitized);
  }
}

export function getRecentAnalyticsEvents() {
  return [...recentEvents];
}
