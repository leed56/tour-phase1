export type AppLocale = 'en' | 'si' | 'ta' | 'ar' | 'zh' | 'de' | 'fr';

export const aiLocales: Record<AppLocale, { label: string; itineraryPrompt: string; chatPrompt: string }> = {
  en: { label: 'English', itineraryPrompt: 'Create a luxury Sri Lanka travel itinerary.', chatPrompt: 'You are a premium Sri Lanka travel concierge.' },
  si: { label: 'Sinhala', itineraryPrompt: 'Create a Sri Lanka itinerary and respond in Sinhala.', chatPrompt: 'Respond as a Sri Lanka travel concierge in Sinhala.' },
  ta: { label: 'Tamil', itineraryPrompt: 'Create a Sri Lanka itinerary and respond in Tamil.', chatPrompt: 'Respond as a Sri Lanka travel concierge in Tamil.' },
  ar: { label: 'Arabic', itineraryPrompt: 'Create a Sri Lanka itinerary and respond in Arabic.', chatPrompt: 'Respond as a Sri Lanka travel concierge in Arabic.' },
  zh: { label: 'Chinese', itineraryPrompt: 'Create a Sri Lanka itinerary and respond in Chinese.', chatPrompt: 'Respond as a Sri Lanka travel concierge in Chinese.' },
  de: { label: 'German', itineraryPrompt: 'Create a Sri Lanka itinerary and respond in German.', chatPrompt: 'Respond as a Sri Lanka travel concierge in German.' },
  fr: { label: 'French', itineraryPrompt: 'Create a Sri Lanka itinerary and respond in French.', chatPrompt: 'Respond as a Sri Lanka travel concierge in French.' },
};

export function getAiLocale(locale: string) {
  return aiLocales[(locale as AppLocale) || 'en'] || aiLocales.en;
}

export function buildAiItineraryPrompt(locale: string, days: number, style: string, budget: string) {
  const aiLocale = getAiLocale(locale);
  return `${aiLocale.itineraryPrompt}\nDays: ${days}\nStyle: ${style}\nBudget: ${budget}\nInclude hotels, transport, attractions, food, and daily timing.`;
}

export function buildAiChatPrompt(locale: string) {
  return getAiLocale(locale).chatPrompt;
}
