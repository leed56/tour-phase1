export type AIItineraryRequest = {
  language: string;
  days: number;
  travelers?: number;
  budgetLevel?: 'premium' | 'luxury' | 'ultra-luxury';
  interests: string[];
  savedPlaceIds?: string[];
  startLocation?: string;
  halalFriendly?: boolean;
  familyFriendly?: boolean;
};

export type AIItineraryDay = {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  hotelSuggestion?: string;
  chauffeurNote?: string;
};

export type AIItineraryResponse = {
  title: string;
  summary: string;
  days: AIItineraryDay[];
  suggestedPois: string[];
  estimatedStyle: string;
  disclaimer: string;
};

export type AIConciergeMessage = {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

export function buildGeminiItineraryPrompt(request: AIItineraryRequest): string {
  return [
    'You are a luxury Sri Lanka tourism concierge.',
    'Create a safe, family-friendly, premium travel itinerary.',
    'Return only clean JSON matching this schema:',
    '{"title":"","summary":"","days":[{"day":1,"title":"","morning":"","afternoon":"","evening":"","hotelSuggestion":"","chauffeurNote":""}],"suggestedPois":[],"estimatedStyle":"","disclaimer":""}',
    `Language: ${request.language}`,
    `Days: ${request.days}`,
    `Travelers: ${request.travelers || 2}`,
    `Budget level: ${request.budgetLevel || 'luxury'}`,
    `Interests: ${request.interests.join(', ') || 'heritage, beaches, food, wildlife'}`,
    `Start location: ${request.startLocation || 'Colombo'}`,
    `Saved place IDs: ${(request.savedPlaceIds || []).join(', ') || 'none'}`,
    `Halal friendly: ${request.halalFriendly ? 'yes' : 'not specified'}`,
    `Family friendly: ${request.familyFriendly === false ? 'not required' : 'yes'}`,
    'Avoid unsafe claims. Mention that final hotel, vehicle, and ticket availability must be checked before booking.',
  ].join('\n');
}

export function buildConciergePrompt(messages: AIConciergeMessage[], language = 'en'): string {
  const history = messages
    .slice(-8)
    .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
    .join('\n');

  return [
    'You are an AI concierge for a luxury Sri Lanka tourism app.',
    `Reply language: ${language}`,
    'Keep answers helpful, warm, premium, and practical.',
    'Recommend hotels, POIs, routes, chauffeurs, and family-friendly options where useful.',
    'Do not confirm real bookings or prices. Say availability must be checked by the booking team.',
    'Conversation:',
    history,
  ].join('\n');
}

export async function requestFirebaseGeminiItinerary(request: AIItineraryRequest): Promise<AIItineraryResponse | null> {
  try {
    // Future production path:
    // POST to Firebase Function, for example /generateItinerary, with buildGeminiItineraryPrompt(request).
    // Keeping this as a safe no-op preview until Firebase Functions + Gemini key are deployed.
    console.log('Prepared Gemini itinerary prompt', buildGeminiItineraryPrompt(request));
    return null;
  } catch (error) {
    console.warn('AI itinerary request failed', error);
    return null;
  }
}

export async function requestFirebaseConciergeReply(messages: AIConciergeMessage[], language = 'en'): Promise<string | null> {
  try {
    // Future production path:
    // POST to Firebase Function, for example /conciergeReply, with buildConciergePrompt(messages, language).
    console.log('Prepared Gemini concierge prompt', buildConciergePrompt(messages, language));
    return null;
  } catch (error) {
    console.warn('AI concierge request failed', error);
    return null;
  }
}
