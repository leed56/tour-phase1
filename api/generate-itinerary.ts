import { GoogleGenAI } from '@google/genai';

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

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Use POST' });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({ ok: false, error: 'Missing GEMINI_API_KEY environment variable' });
      return;
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = buildPrompt(req.body || {});
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });

    const text = response.text || '';
    res.status(200).json({ ok: true, itinerary: parseGeminiJson(text) });
  } catch (error) {
    console.error('generate-itinerary failed', error);
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
