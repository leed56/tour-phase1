export interface ConciergeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ConciergeResponse {
  message: string;
  suggestions?: string[];
}

export async function sendConciergeMessage(messages: ConciergeMessage[]): Promise<ConciergeResponse> {
  const latest = messages[messages.length - 1]?.content || '';

  if (import.meta.env.VITE_ENABLE_REAL_GEMINI === 'true') {
    console.warn('Gemini backend connection pending implementation.');
  }

  return {
    message: `Welcome to Sri Lanka luxury travel. We are preparing personalized recommendations for: ${latest}`,
    suggestions: [
      'Luxury beach stay',
      'Private chauffeur tour',
      'Hill country experience',
      'Wildlife safari',
    ],
  };
}
