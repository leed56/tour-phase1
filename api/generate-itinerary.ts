import { GoogleGenAI } from '@google/genai';
import { applyCors, isRateLimited } from './_lib/security';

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

function buildPrompt(request: ItineraryRequest) {
  const interests = request.interests?.join(', ') || 'heritage, beaches, wildlife, food, shopping';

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
- Language: ${request.language || 'en'}
- Days: ${request.days || 5}
- Travelers: ${request.travelers || 2}
- Budget: ${request.budgetLevel || 'luxury'}
- Interests: ${interests}
- Start location: ${request.startLocation || 'Colombo'}
- Halal friendly: ${request.halalFriendly ? 'yes' : 'not specified'}
- Family friendly: ${request.familyFriendly === false ? 'not required' : 'yes'}
- Keep route practical for Sri Lanka travel distances.
- Do not confirm real availability or final prices.
- Mention that the booking team must verify hotels, vehicles and tickets.
`;
}

function parseGeminiJson(text: string) {
  const cleaned = text.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      title: 'Luxury Sri Lanka Itinerary',
      summary: text,
      days: [],
      suggestedPois: [],
      estimatedStyle: 'AI generated',
      disclaimer: 'Booking team must verify final availability, vehicle, hotel and ticket details.',
    };
  }
}

function buildFallbackItinerary(request: ItineraryRequest, reason = 'Gemini quota is temporarily unavailable') {
  const days = Math.min(Math.max(Number(request.days || 5), 3), 7);
  const family = request.familyFriendly !== false;
  const halal = request.halalFriendly ? 'Halal-friendly dining can be prioritized on request. ' : '';

  const routeDays = [
    {
      day: 1,
      title: 'Colombo arrival and luxury welcome',
      morning: 'Airport meet-and-greet with private chauffeur transfer.',
      afternoon: 'Check in to a premium Colombo hotel and recover from travel.',
      evening: 'Sunset city drive, Galle Face walk, and curated dinner.',
      hotelSuggestion: 'Colombo luxury city hotel or boutique suite',
      chauffeurNote: 'Keep the first day light and comfortable after arrival.',
    },
    {
      day: 2,
      title: 'Sigiriya royal heritage route',
      morning: 'Private transfer to the Cultural Triangle with comfort stops.',
      afternoon: 'Sigiriya Rock Fortress or Dambulla Cave Temple with a private guide.',
      evening: 'Boutique lodge check-in and relaxed dinner.',
      hotelSuggestion: 'Sigiriya or Dambulla boutique resort',
      chauffeurNote: 'Early start recommended to avoid heat and crowds.',
    },
    {
      day: 3,
      title: 'Kandy culture and hill country gateway',
      morning: 'Scenic drive to Kandy through local villages and spice routes.',
      afternoon: 'Temple of the Tooth area, lake walk, and cultural viewpoints.',
      evening: 'Hill-country dinner and overnight stay.',
      hotelSuggestion: 'Kandy luxury hill hotel',
      chauffeurNote: 'Use a private guide for temple etiquette and smooth timing.',
    },
    {
      day: 4,
      title: 'Tea country and scenic highlands',
      morning: 'Drive toward Nuwara Eliya or Ella through tea estates.',
      afternoon: 'Tea factory visit, tasting experience, and viewpoint stops.',
      evening: 'Cool-climate bungalow stay with relaxed dining.',
      hotelSuggestion: 'Tea bungalow or Ella boutique hotel',
      chauffeurNote: 'Mountain roads need slower comfortable travel timing.',
    },
    {
      day: 5,
      title: family ? 'South coast family beach comfort' : 'South coast villa escape',
      morning: 'Private transfer to Galle, Bentota, Mirissa, or the south coast.',
      afternoon: 'Beach villa check-in, pool time, fort walk, or spa option.',
      evening: 'Oceanfront dinner and sunset leisure.',
      hotelSuggestion: 'Galle Fort boutique stay or south coast villa',
      chauffeurNote: 'Plan fewer stops if travelling with children or elders.',
    },
    {
      day: 6,
      title: 'Yala or Udawalawe safari extension',
      morning: 'Drive to safari region with comfort breaks.',
      afternoon: 'Private jeep safari with wildlife guide.',
      evening: 'Luxury camp or nature lodge dinner.',
      hotelSuggestion: 'Luxury safari lodge or tented camp',
      chauffeurNote: 'Safari timing depends on park rules and season.',
    },
    {
      day: 7,
      title: 'Relaxed departure route',
      morning: 'Slow breakfast and final beach or city stop.',
      afternoon: 'Transfer toward Colombo or airport with shopping/tea stop.',
      evening: 'Departure support or final overnight near airport.',
      hotelSuggestion: 'Airport-area premium hotel if needed',
      chauffeurNote: 'Keep final day flexible for flight timing.',
    },
  ].slice(0, days);

  return {
    title: 'Luxury Sri Lanka Private Route',
    summary: `${reason}. This curated fallback route still gives a practical premium Sri Lanka plan based on common luxury travel flow. ${halal}The final route can be regenerated with Gemini when quota is available.`,
    days: routeDays,
    suggestedPois: ['Sigiriya Rock Fortress', 'Dambulla Cave Temple', 'Temple of the Tooth', 'Tea Country', 'Galle Fort', 'Yala or Udawalawe'],
    estimatedStyle: request.budgetLevel || 'luxury',
    disclaimer: 'AI/Gemini quota is currently unavailable. Booking team must verify hotels, vehicles, tickets, travel times, and final availability before confirmation.',
  };
}

function isQuotaOrModelError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes('429') || message.includes('RESOURCE_EXHAUSTED') || message.includes('quota') || message.includes('not found for API version');
}

export default async function handler(req: any, res: any) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Use POST' });
    return;
  }

  if (isRateLimited(req)) {
    res.status(429).json({ ok: false, error: 'Too many requests, please try again shortly.' });
    return;
  }

  const request = (req.body || {}) as ItineraryRequest;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(200).json({
        ok: true,
        source: 'fallback',
        itinerary: buildFallbackItinerary(request, 'Gemini API key is not configured yet'),
      });
      return;
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = buildPrompt(request);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text || '';
    res.status(200).json({ ok: true, source: 'gemini', itinerary: parseGeminiJson(text) });
  } catch (error) {
    console.error('generate-itinerary failed', error);
    if (isQuotaOrModelError(error)) {
      res.status(200).json({
        ok: true,
        source: 'fallback',
        itinerary: buildFallbackItinerary(request),
      });
      return;
    }

    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
