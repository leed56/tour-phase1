const TOURISM_API_BASE_URL = 'https://tour-one-sigma.vercel.app';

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
};

export type ConciergeChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

export async function generateTourismItinerary(input: GenerateItineraryInput): Promise<GeneratedItinerary | null> {
  try {
    const response = await fetch(`${TOURISM_API_BASE_URL}/api/generate-itinerary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const data = await response.json();
    if (!response.ok || !data?.ok || !data?.itinerary) return null;
    return data.itinerary as GeneratedItinerary;
  } catch (error) {
    console.warn('Tourism itinerary API failed', error);
    return null;
  }
}

export async function sendConciergeChatMessage(input: { language: string; message: string; history: ConciergeChatMessage[] }): Promise<string | null> {
  try {
    const response = await fetch(`${TOURISM_API_BASE_URL}/api/concierge-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const data = await response.json();
    if (!response.ok || !data?.ok || !data?.reply) return null;
    return String(data.reply);
  } catch (error) {
    console.warn('Tourism concierge API failed', error);
    return null;
  }
}

export async function createTourismBookingInquiry(input: Record<string, unknown>) {
  try {
    const response = await fetch(`${TOURISM_API_BASE_URL}/api/create-booking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const data = await response.json();
    return response.ok && data?.ok ? data : null;
  } catch (error) {
    console.warn('Tourism booking API failed', error);
    return null;
  }
}
