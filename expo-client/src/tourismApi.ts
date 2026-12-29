import { getFirebaseIdToken } from './mobileFirebaseAuth';

const TOURISM_API_BASE_URL = 'https://us-central1-torism-8b895.cloudfunctions.net';

async function buildAuthorizedHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = await getFirebaseIdToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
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
};

export type ConciergeChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

export async function generateTourismItinerary(input: GenerateItineraryInput): Promise<GeneratedItinerary | null> {
  try {
    const headers = await buildAuthorizedHeaders();
    const response = await fetch(`${TOURISM_API_BASE_URL}/generateItinerary`, {
      method: 'POST',
      headers,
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
    const headers = await buildAuthorizedHeaders();
    const response = await fetch(`${TOURISM_API_BASE_URL}/aiConcierge`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        language: input.language,
        message: input.message,
        messages: input.history.map((entry) => ({ role: entry.role, content: entry.text })),
      }),
    });

    const data = await response.json();
    if (!response.ok || !data?.ok || !data?.message) return null;
    return String(data.message);
  } catch (error) {
    console.warn('Tourism concierge API failed', error);
    return null;
  }
}

export async function refreshServerEntitlement(): Promise<void> {
  try {
    const headers = await buildAuthorizedHeaders();
    if (!headers.Authorization) return;
    await fetch(`${TOURISM_API_BASE_URL}/refreshEntitlement`, {
      method: 'POST',
      headers,
    });
  } catch (error) {
    console.warn('Server entitlement refresh failed', error);
  }
}

export async function createTourismBookingInquiry(input: Record<string, unknown>) {
  try {
    const response = await fetch(`${TOURISM_API_BASE_URL}/createBookingInquiry`, {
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
