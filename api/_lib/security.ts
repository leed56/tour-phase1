const DEFAULT_ALLOWED_ORIGINS = ['http://localhost:3000', 'http://localhost:5173'];

function getAllowedOrigins(): string[] {
  const configured = process.env.APP_URL;
  return configured ? [configured, ...DEFAULT_ALLOWED_ORIGINS] : DEFAULT_ALLOWED_ORIGINS;
}

export function applyCors(req: any, res: any) {
  const origin = req.headers?.origin;
  if (origin && getAllowedOrigins().includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
// Per-instance only: serverless functions don't share memory across instances/cold
// starts, so this is a best-effort throttle, not a hard cap. It still blunts a
// single abusive client hammering a warm instance.
const requestLog = new Map<string, number[]>();

export function isRateLimited(req: any): boolean {
  const forwardedFor = req.headers?.['x-forwarded-for'];
  const ip = (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor)?.split(',')[0]?.trim()
    || req.socket?.remoteAddress
    || 'unknown';

  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  timestamps.push(now);
  requestLog.set(ip, timestamps);

  return timestamps.length > RATE_LIMIT_MAX_REQUESTS;
}
