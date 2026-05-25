import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";

admin.initializeApp();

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

function getGeminiModel() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
}

function buildItineraryPrompt(request: ItineraryRequest) {
  const interests = request.interests?.join(", ") || "heritage, beaches, wildlife, food, shopping";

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
- Language: ${request.language || "en"}
- Days: ${request.days || 5}
- Travelers: ${request.travelers || 2}
- Budget: ${request.budgetLevel || "luxury"}
- Interests: ${interests}
- Start location: ${request.startLocation || "Colombo"}
- Halal friendly: ${request.halalFriendly ? "yes" : "not specified"}
- Family friendly: ${request.familyFriendly === false ? "not required" : "yes"}
- Do not confirm real availability or final prices.
- Mention that booking team must verify hotels, vehicles and tickets.
`;
}

function buildConciergePrompt(request: ConciergeRequest) {
  const messages = request.messages?.length
    ? request.messages.slice(-8).map((message) => `${message.role || "user"}: ${message.content || ""}`).join("\n")
    : `user: ${request.message || "Plan a Sri Lanka trip"}`;
  const savedPlaces = request.savedPlaces?.length ? request.savedPlaces.join(", ") : "none";

  return `
You are Ceylon AI Concierge for a luxury Sri Lanka tourism app.

Answer the traveler in a helpful, premium, practical way.

Context:
- Language: ${request.language || "en"}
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
- Focus on Sri Lanka tourism, hotels, routes, vehicles, packages, halal/family needs, beaches, culture, wildlife, and concierge planning.
- Do not claim real-time availability or final prices.
- Keep the answer under 140 words.
- Always recommend verification by the booking team for hotels, vehicles, guides, tickets, and prices.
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

export const generateItinerary = onRequest({ cors: true, secrets: ["GEMINI_API_KEY"] }, async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST" });
      return;
    }

    const request = req.body as ItineraryRequest;
    const model = getGeminiModel();
    const prompt = buildItineraryPrompt(request);

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const parsed = parseJsonOrFallback(text, {
      title: "Luxury Sri Lanka Itinerary",
      summary: text,
      days: [],
      suggestedPois: [],
      estimatedStyle: "AI generated",
      disclaimer: "Booking team must verify final availability."
    });

    res.json({
      ok: true,
      itinerary: parsed
    });
  } catch (error) {
    console.error("generateItinerary failed", error);
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export const aiConcierge = onRequest({ cors: true, secrets: ["GEMINI_API_KEY"] }, async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST" });
      return;
    }

    const request = req.body as ConciergeRequest;
    const model = getGeminiModel();
    const prompt = buildConciergePrompt(request);
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const parsed = parseJsonOrFallback(text, {
      message: text,
      suggestions: ["Generate itinerary", "View packages", "Ask booking team"]
    });

    res.json({
      ok: true,
      message: parsed.message || text,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 4) : [],
      source: "gemini"
    });
  } catch (error) {
    console.error("aiConcierge failed", error);
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export const createBookingInquiry = onRequest({ cors: true }, async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST" });
      return;
    }

    const data = {
      ...req.body,
      status: "new",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      source: "mobile_app"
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
