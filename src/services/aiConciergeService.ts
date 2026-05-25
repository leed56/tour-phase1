export interface ConciergeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ConciergeResponse {
  message: string;
  suggestions?: string[];
  source?: 'local-preview' | 'gemini';
}

export type AIConciergeRequest = {
  message: string;
  language?: string;
  savedPlaces?: string[];
  travelStyle?: string;
};

export type AIConciergeResponse = {
  answer: string;
  source: 'local-preview' | 'gemini';
  suggestedActions: string[];
};

function buildLocalConciergeAnswer(request: AIConciergeRequest): AIConciergeResponse {
  const message = request.message.toLowerCase();
  const savedNote = request.savedPlaces?.length ? ` I also considered your saved places: ${request.savedPlaces.join(', ')}.` : '';

  if (message.includes('halal') || message.includes('family')) {
    return {
      answer: `A good family-friendly luxury route is Colombo arrival, Kandy culture, Nuwara Eliya tea country, and Bentota beach villa. Use a private van, slower travel days, and halal-friendly restaurant stops.${savedNote}`,
      source: 'local-preview',
      suggestedActions: ['Show family route', 'Add halal dining stops', 'Find private van'],
    };
  }

  if (message.includes('safari') || message.includes('wildlife')) {
    return {
      answer: `For safari luxury, combine Galle or Mirissa coast with Yala or Udawalawe. Add private jeep safari, premium tented camp, coastal villa, and sunset seafood dining.${savedNote}`,
      source: 'local-preview',
      suggestedActions: ['Build safari itinerary', 'View luxury camps', 'Add beach stay'],
    };
  }

  if (message.includes('tea') || message.includes('hill') || message.includes('ella')) {
    return {
      answer: `For slow hill-country luxury, choose Kandy, Hatton, Nuwara Eliya, and Ella. Best experiences include tea bungalow stays, scenic train views, waterfalls, and cool-weather dining.${savedNote}`,
      source: 'local-preview',
      suggestedActions: ['Build tea route', 'View hill hotels', 'Add train experience'],
    };
  }

  return {
    answer: `Suggested luxury Sri Lanka starter route: Colombo VIP arrival, Sigiriya heritage, Kandy culture, Ella tea country, Galle Fort, and south-coast beach stay.${savedNote}`,
    source: 'local-preview',
    suggestedActions: ['Generate itinerary', 'View packages', 'Ask about hotels'],
  };
}

async function callConciergeBackend(messages: ConciergeMessage[]): Promise<ConciergeResponse | null> {
  const endpoint = import.meta.env.VITE_AI_CONCIERGE_URL;
  if (!endpoint) return null;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) throw new Error(`AI concierge backend failed: ${response.status}`);

  const data = await response.json() as {
    ok?: boolean;
    message?: string;
    suggestions?: string[];
    source?: 'gemini';
  };

  if (!data.ok || !data.message) throw new Error('AI concierge backend returned an invalid response.');

  return {
    message: data.message,
    suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
    source: 'gemini',
  };
}

export async function askAIConcierge(request: AIConciergeRequest): Promise<AIConciergeResponse> {
  return buildLocalConciergeAnswer(request);
}

export async function sendConciergeMessage(messages: ConciergeMessage[]): Promise<ConciergeResponse> {
  try {
    const backendResponse = await callConciergeBackend(messages);
    if (backendResponse) return backendResponse;
  } catch (error) {
    console.warn('Falling back to local AI concierge preview', error);
  }

  const latest = messages[messages.length - 1]?.content || '';
  const response = await askAIConcierge({ message: latest });

  return {
    message: response.answer,
    suggestions: response.suggestedActions,
    source: response.source,
  };
}
