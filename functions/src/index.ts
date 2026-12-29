import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  buildConciergeFallback,
  buildItineraryFallback,
} from "./aiFallback";
import {
  consumeDailyAiQuota,
  extractBearerToken,
  FREE_DAILY_AI_LIMIT,
  hashClientIp,
  processRevenueCatWebhook,
  resolveEntitlementWithCache,
  verifyWebhookAuthHeader,
  type AiQuotaKind,
  type ServerEntitlement,
} from "./entitlements";

admin.initializeApp();

function getClientIp(req: { headers: Record<string, unknown>; ip?: string }): string {
  const forwardedFor = req.headers["x-forwarded-for"];
  return (
    (Array.isArray(forwardedFor) ? forwardedFor[0] : (forwardedFor as string | undefined))
      ?.split(",")[0]
      ?.trim() ||
    req.ip ||
    "unknown"
  );
}

async function authorizeAndConsumeAiQuota(
  req: { headers: Record<string, unknown>; ip?: string },
  kind: AiQuotaKind,
): Promise<
  | { ok: true; uid: string; entitlement: ServerEntitlement; remaining: number; limit: number }
  | { ok: false; status: number; body: Record<string, unknown> }
> {
  const token = extractBearerToken(req.headers.authorization as string | string[] | undefined);
  if (!token) {
    return {
      ok: false,
      status: 401,
      body: { ok: false, code: "UNAUTHORIZED", error: "Missing Firebase Authorization Bearer token." },
    };
  }

  let uid: string;
  let isAnonymous = false;
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    uid = decoded.uid;
    isAnonymous = decoded.firebase?.sign_in_provider === "anonymous";
  } catch {
    return {
      ok: false,
      status: 401,
      body: { ok: false, code: "UNAUTHORIZED", error: "Invalid or expired Firebase ID token." },
    };
  }

  const entitlement = await resolveEntitlementWithCache(
    admin.firestore(),
    uid,
    process.env.REVENUECAT_SECRET_API_KEY,
  );
  const quota = await consumeDailyAiQuota(
    admin.firestore(),
    uid,
    kind,
    entitlement.isRoyal,
    undefined,
    {
      isAnonymous,
      ipHash: isAnonymous ? hashClientIp(getClientIp(req)) : undefined,
    },
  );
  if (!quota.allowed) {
    const isAnonCap = quota.reason === "ANON_IP_QUOTA_EXCEEDED";
    return {
      ok: false,
      status: 429,
      body: {
        ok: false,
        code: isAnonCap ? "ANON_QUOTA_EXCEEDED" : "QUOTA_EXCEEDED",
        error: isAnonCap
          ? "Guest daily AI limit reached for this network. Please sign in to continue."
          : `Daily Free Explorer limit (${FREE_DAILY_AI_LIMIT}/day) reached. Upgrade to Ceylon Royal for unlimited access.`,
        remaining: 0,
        limit: FREE_DAILY_AI_LIMIT,
      },
    };
  }

  return { ok: true, uid, entitlement, remaining: quota.remaining, limit: quota.limit };
}

type ItineraryRequest = {
  language?: string;
  days?: number;
  travelers?: number;
  budgetLevel?: string;
  interests?: string[];
  startLocation?: string;
  halalFriendly?: boolean;
  familyFriendly?: boolean;
};

type ConciergeMessage = {
  role?: "user" | "assistant";
  content?: string;
};

type ConciergeRequest = {
  messages?: ConciergeMessage[];
  message?: string;
  language?: string;
  savedPlaces?: string[];
  travelStyle?: string;
};

type BookingInquiryRequest = {
  customerName?: unknown;
  phone?: unknown;
  preferredDate?: unknown;
  message?: unknown;
  source?: unknown;
  itemId?: unknown;
  itemTitle?: unknown;
  itemSubtitle?: unknown;
  userId?: unknown;
  userEmail?: unknown;
  authMode?: unknown;
  createdFrom?: unknown;
};

function cleanText(value: unknown, fallback = "", maxLength = 500) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : fallback;
}

function cleanNumber(value: unknown, fallback = 1) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

// Always allowed regardless of ALLOWED_ORIGINS env config: localhost dev ports and
// private-network LAN IPs, so testing the Expo web build on a phone browser over LAN
// (e.g. http://192.168.1.12:8081) never gets blocked by CORS. Native (non-web) mobile
// requests don't send an Origin header at all, so they're unaffected either way.
const DEV_ORIGIN_PATTERNS: Array<string | RegExp> = [
  "https://torism-8b895.web.app",
  "https://torism-8b895.firebaseapp.com",
  "https://tour-one-sigma.vercel.app",
  "http://localhost:3000",
  "http://localhost:3005",
  "http://127.0.0.1:3005",
  "http://localhost:5173",
  "http://localhost:8081",
  "http://localhost:19006",
  /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:\d+$/,
  /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d+$/,
  /^http:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}:\d+$/,
];
const EXTRA_ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
  : [];
const ALLOWED_ORIGINS: Array<string | RegExp> = [...DEV_ORIGIN_PATTERNS, ...EXTRA_ALLOWED_ORIGINS];

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
// Per-instance only: Cloud Functions instances don't share memory, so this is a
// best-effort throttle, not a hard cap. It still blunts a single abusive client
// hammering a warm instance.
const requestLog = new Map<string, number[]>();

function isRateLimited(req: { headers: Record<string, unknown>; ip?: string }): boolean {
  const forwardedFor = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwardedFor) ? forwardedFor[0] : (forwardedFor as string | undefined))
    ?.split(",")[0]
    ?.trim() || req.ip || "unknown";

  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  timestamps.push(now);
  requestLog.set(ip, timestamps);

  return timestamps.length > RATE_LIMIT_MAX_REQUESTS;
}

const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];

async function generateWithFallback(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: unknown;

  for (const modelName of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        if (text?.trim()) return text;
      } catch (error) {
        lastError = error;
        const msg = error instanceof Error ? error.message : String(error);
        const isTransient = msg.includes("503") || msg.includes("429") || msg.includes("overloaded") || msg.includes("high demand");
        console.warn(`Gemini model ${modelName} attempt ${attempt + 1} failed`, error);
        if (isTransient && attempt === 0) {
          await new Promise((r) => setTimeout(r, 900));
          continue;
        }
        break;
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error("All Gemini models failed");
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  fr: "French (français)",
  ar: "Arabic (العربية)",
  zh: "Simplified Chinese (中文)",
  de: "German (Deutsch)",
  pl: "Polish (Polski)",
  si: "Sinhala (සිංහල)",
  ta: "Tamil (தமிழ்)",
  hi: "Hindi (हिन्दी)",
  ja: "Japanese (日本語)",
  ru: "Russian (Русский)",
  ko: "Korean (한국어)",
};

function resolveLanguageName(code?: string) {
  const key = (code || "en").toLowerCase().trim();
  return LANGUAGE_NAMES[key] || key || "English";
}

function buildItineraryPrompt(request: ItineraryRequest) {
  const interests = request.interests?.join(", ") || "heritage, beaches, wildlife, food, shopping";
  const langName = resolveLanguageName(request.language);

  return `
You are a luxury Sri Lanka tourism concierge.

Create a premium Sri Lanka travel itinerary.

Return ONLY valid JSON in this exact structure:
{
  "title": "",
  "summary": "",
  "days": [
    {
      "day": 1,
      "title": "",
      "morning": "",
      "afternoon": "",
      "evening": "",
      "hotelSuggestion": "",
      "chauffeurNote": ""
    }
  ],
  "suggestedPois": [],
  "estimatedStyle": "",
  "disclaimer": ""
}

Rules:
- CRITICAL LANGUAGE RULE: Write 100% of all JSON string values (title, summary, day titles, morning, afternoon, evening, hotelSuggestion, chauffeurNote, estimatedStyle, disclaimer) exclusively in ${langName}. Do NOT mix in English words when the requested language is not English (except proper place/hotel names).
- Language: ${langName} (${request.language || "en"})
- Days: ${request.days || 5}
- Travelers: ${request.travelers || 2}
- Budget: ${request.budgetLevel || "luxury"}
- Interests: ${interests}
- Start location: ${request.startLocation || "Colombo"}
- Halal friendly: ${request.halalFriendly ? "yes" : "not specified"}
- Family friendly: ${request.familyFriendly === false ? "not required" : "yes"}
- Do not confirm real availability or final prices.
- Mention (in ${langName}) that the booking team must verify hotels, vehicles and tickets.
`;
}

function buildConciergePrompt(request: ConciergeRequest) {
  const historyLines = (request.messages || [])
    .slice(-8)
    .map((message) => `${message.role || "user"}: ${message.content || ""}`);
  if (request.message?.trim()) {
    const latestLine = `user: ${request.message.trim()}`;
    if (historyLines[historyLines.length - 1] !== latestLine) {
      historyLines.push(latestLine);
    }
  }
  const messages = historyLines.length ? historyLines.join("\n") : "user: Plan a Sri Lanka trip";
  const savedPlaces = request.savedPlaces?.length ? request.savedPlaces.join(", ") : "none";
  const langName = resolveLanguageName(request.language);

  return `
You are Ceylon AI Concierge for a luxury Sri Lanka tourism app.

Answer the traveler in a helpful, premium, practical way.

Context:
- Target language: ${langName} (${request.language || "en"})
- Travel style: ${request.travelStyle || "luxury"}
- Saved places: ${savedPlaces}

Conversation:
${messages}

Return ONLY valid JSON:
{
  "message": "",
  "suggestions": ["", "", ""]
}

Rules:
- CRITICAL LANGUAGE RULE: Write 100% of "message" (including every section heading and body) and every item in "suggestions" exclusively in ${langName}. Never output English headings or English sentences when the target language is not English.
- CRITICAL FORMATTING RULE: Structure "message" with each section on its own line separated by "\\n" using plain "Heading: content" format with NO Markdown asterisks (**) or hashtags (###). Include these exact 7 sections (translated into ${langName}):
  1. Best route (concise arrow route like A → B → C)
  2. Day-by-day outline (put each day on its own newline starting with "• Day 1: ...", "• Day 2: ...", etc., in ${langName})
  3. Hotel style (2-3 concrete Sri Lanka hotel/resort suggestions)
  4. Chauffeur/vehicle (recommended vehicle class)
  5. Dining & travel notes (tailor to the user's requested food preference; only mention halal if requested)
  6. Safety/weather notes (practical seasonal tip)
  7. Quote summary (1 concise sentence noting that the booking team verifies final hotels, vehicles, and prices)
- Directly answer the user's specific dates, companions, dietary/food preferences, or destinations with concrete Sri Lanka route, hotel, and chauffeur recommendations — never ask for details they already provided or give a generic welcome.
- Do not claim real-time availability or final prices.
- Keep the answer practical, scannable, and under 220 words.
`;
}

function parseJsonOrFallback<T>(text: string, fallback: T): T {
  try {
    return JSON.parse(text.replace(/```json|```/g, "").trim()) as T;
  } catch {
    return fallback;
  }
}

export const healthCheck = onRequest({ cors: true }, async (_req, res) => {
  res.json({
    ok: true,
    service: "Tourism Super App Firebase Functions",
    timestamp: new Date().toISOString()
  });
});

export const generateItinerary = onRequest(
  { cors: ALLOWED_ORIGINS, secrets: ["GEMINI_API_KEY", "REVENUECAT_SECRET_API_KEY"] },
  async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST" });
      return;
    }

    if (isRateLimited(req)) {
      res.status(429).json({ error: "Too many requests, please try again shortly." });
      return;
    }

    const authz = await authorizeAndConsumeAiQuota(req, "itinerary");
    if (!authz.ok) {
      res.status(authz.status).json(authz.body);
      return;
    }

    const request = req.body as ItineraryRequest;
    const prompt = buildItineraryPrompt(request);

    let parsed: Record<string, unknown>;
    let source: "gemini" | "curated_fallback" = "gemini";

    try {
      const text = await generateWithFallback(prompt);
      parsed = parseJsonOrFallback(text, buildItineraryFallback(request));
    } catch (aiError) {
      console.warn("generateItinerary falling back to curated engine:", aiError instanceof Error ? aiError.message : aiError);
      parsed = buildItineraryFallback(request);
      source = "curated_fallback";
    }

    res.json({
      ok: true,
      source,
      itinerary: parsed,
      quota: {
        isRoyal: authz.entitlement.isRoyal,
        remaining: authz.remaining,
        limit: authz.limit,
      },
    });
  } catch (error) {
    console.error("generateItinerary failed", error);
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export const aiConcierge = onRequest(
  { cors: ALLOWED_ORIGINS, secrets: ["GEMINI_API_KEY", "REVENUECAT_SECRET_API_KEY"] },
  async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST" });
      return;
    }

    if (isRateLimited(req)) {
      res.status(429).json({ error: "Too many requests, please try again shortly." });
      return;
    }

    const authz = await authorizeAndConsumeAiQuota(req, "concierge");
    if (!authz.ok) {
      res.status(authz.status).json(authz.body);
      return;
    }

    const request = req.body as ConciergeRequest;
    const prompt = buildConciergePrompt(request);

    let message: string;
    let suggestions: string[];
    let source: "gemini" | "curated_fallback" = "gemini";

    try {
      const text = await generateWithFallback(prompt);
      const parsed = parseJsonOrFallback(text, {
        message: text,
        suggestions: ["Generate itinerary", "View packages", "Ask booking team"],
      });
      message = parsed.message || text;
      suggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 4) : [];
    } catch (aiError) {
      console.warn("aiConcierge falling back to curated engine:", aiError instanceof Error ? aiError.message : aiError);
      const fb = buildConciergeFallback(request);
      message = fb.message;
      suggestions = fb.suggestions;
      source = "curated_fallback";
    }

    res.json({
      ok: true,
      message,
      suggestions,
      source,
      quota: {
        isRoyal: authz.entitlement.isRoyal,
        remaining: authz.remaining,
        limit: authz.limit,
      },
    });
  } catch (error) {
    console.error("aiConcierge failed", error);
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export const createBookingInquiry = onRequest({ cors: ALLOWED_ORIGINS }, async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST" });
      return;
    }

    if (isRateLimited(req)) {
      res.status(429).json({ error: "Too many requests, please try again shortly." });
      return;
    }

    const body = (req.body || {}) as BookingInquiryRequest;
    const data = {
      customerName: cleanText(body.customerName, "Guest Traveler"),
      phone: cleanText(body.phone, "", 40),
      preferredDate: cleanText(body.preferredDate, "", 100),
      message: cleanText(body.message, "Tourism inquiry", 2000),
      source: cleanText(body.source, "mobile-detail", 100),
      itemId: cleanText(body.itemId, "", 200),
      itemTitle: cleanText(body.itemTitle, "", 300),
      itemSubtitle: cleanText(body.itemSubtitle, "", 300),
      userId: cleanText(body.userId, "", 200),
      userEmail: cleanText(body.userEmail, "", 200),
      authMode: cleanText(body.authMode, "guest", 40),
      createdFrom: cleanText(body.createdFrom, "expo-client", 100),
      status: "new",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const doc = await admin.firestore().collection("booking_inquiries").add(data);

    res.json({
      ok: true,
      bookingId: doc.id
    });
  } catch (error) {
    console.error("createBookingInquiry failed", error);
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export const refreshEntitlement = onRequest(
  { cors: ALLOWED_ORIGINS, secrets: ["REVENUECAT_SECRET_API_KEY"] },
  async (req, res) => {
    try {
      if (req.method !== "POST") {
        res.status(405).json({ ok: false, error: "Use POST" });
        return;
      }
      if (isRateLimited(req)) {
        res.status(429).json({ ok: false, error: "Too many requests, please try again shortly." });
        return;
      }
      const token = extractBearerToken(req.headers.authorization as string | string[] | undefined);
      if (!token) {
        res.status(401).json({ ok: false, code: "UNAUTHORIZED", error: "Missing Firebase Authorization Bearer token." });
        return;
      }
      let uid: string;
      try {
        const decoded = await admin.auth().verifyIdToken(token);
        uid = decoded.uid;
      } catch {
        res.status(401).json({ ok: false, code: "UNAUTHORIZED", error: "Invalid or expired Firebase ID token." });
        return;
      }
      const entitlement = await resolveEntitlementWithCache(
        admin.firestore(),
        uid,
        process.env.REVENUECAT_SECRET_API_KEY,
        { forceRefresh: true },
      );
      res.json({
        ok: true,
        isRoyal: entitlement.isRoyal,
        entitlementId: entitlement.entitlementId,
        expiresAt: entitlement.expiresAt,
        source: entitlement.source,
      });
    } catch (error) {
      console.error("refreshEntitlement failed", error);
      res.status(500).json({ ok: false, error: "Entitlement refresh failed" });
    }
  },
);

export const revenuecatWebhook = onRequest(
  { cors: false, secrets: ["REVENUECAT_WEBHOOK_AUTH", "REVENUECAT_SECRET_API_KEY"] },
  async (req, res) => {
    try {
      if (req.method !== "POST") {
        res.status(405).json({ ok: false, error: "Use POST" });
        return;
      }

      const expectedSecret = process.env.REVENUECAT_WEBHOOK_AUTH;
      if (!verifyWebhookAuthHeader(req.headers.authorization as string | string[] | undefined, expectedSecret)) {
        res.status(401).json({ ok: false, error: "Unauthorized webhook request" });
        return;
      }

      const result = await processRevenueCatWebhook(
        admin.firestore(),
        req.body,
        process.env.REVENUECAT_SECRET_API_KEY,
      );
      if (!result.ok) {
        const status = result.retryable ? 503 : 400;
        res.status(status).json({
          ok: false,
          retryable: Boolean(result.retryable),
          error: result.error || "Invalid RevenueCat webhook payload",
        });
        return;
      }

      res.json(result);
    } catch (error) {
      console.error("revenuecatWebhook failed", error);
      res.status(500).json({ ok: false, error: "Webhook processing error" });
    }
  },
);
