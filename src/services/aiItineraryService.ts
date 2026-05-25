import { sampleItinerary } from '../data/travelBusinessData';

export interface ItineraryRequest {
  duration: string;
  interests: string[];
  budget?: string;
  travelers?: number;
}

export interface ItineraryDay {
  day: string;
  title: string;
  activities: string[];
}

export interface ItineraryResult {
  summary: string;
  days: ItineraryDay[];
  source?: 'local-preview' | 'gemini';
}

type BackendItineraryDay = {
  day: number;
  title: string;
  morning?: string;
  afternoon?: string;
  evening?: string;
  hotelSuggestion?: string;
  chauffeurNote?: string;
};

type BackendItinerary = {
  title?: string;
  summary?: string;
  days?: BackendItineraryDay[];
  suggestedPois?: string[];
  estimatedStyle?: string;
  disclaimer?: string;
};

function getDurationDays(duration: string) {
  const match = duration.match(/\d+/);
  return match ? Number(match[0]) : 7;
}

function fallbackItinerary(request: ItineraryRequest): ItineraryResult {
  return {
    summary: `Luxury Sri Lanka itinerary prepared for ${request.duration}.`,
    source: 'local-preview',
    days: sampleItinerary.map((day) => ({
      day: `Day ${day.day}`,
      title: day.title,
      activities: [day.route, day.hotelSuggestion, ...day.highlights].filter(Boolean),
    })),
  };
}

function normalizeBackendItinerary(itinerary: BackendItinerary, request: ItineraryRequest): ItineraryResult {
  const days = Array.isArray(itinerary.days) && itinerary.days.length
    ? itinerary.days.map((day) => ({
      day: `Day ${day.day}`,
      title: day.title || `Day ${day.day}`,
      activities: [day.morning, day.afternoon, day.evening, day.hotelSuggestion, day.chauffeurNote].filter(Boolean) as string[],
    }))
    : fallbackItinerary(request).days;

  return {
    summary: itinerary.summary || itinerary.title || `Luxury Sri Lanka itinerary prepared for ${request.duration}.`,
    days,
    source: 'gemini',
  };
}

export async function generateLuxuryItinerary(request: ItineraryRequest): Promise<ItineraryResult> {
  const endpoint = import.meta.env.VITE_AI_ITINERARY_URL;
  if (!endpoint) return fallbackItinerary(request);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        days: getDurationDays(request.duration),
        travelers: request.travelers || 2,
        budgetLevel: request.budget || 'luxury',
        interests: request.interests,
        startLocation: 'Colombo',
        familyFriendly: true,
      }),
    });

    if (!response.ok) throw new Error(`AI itinerary backend failed: ${response.status}`);

    const data = await response.json() as { ok?: boolean; itinerary?: BackendItinerary };
    if (!data.ok || !data.itinerary) throw new Error('AI itinerary backend returned an invalid response.');

    return normalizeBackendItinerary(data.itinerary, request);
  } catch (error) {
    console.warn('Using local itinerary preview fallback', error);
    return fallbackItinerary(request);
  }
}
