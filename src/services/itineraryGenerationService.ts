export type ItineraryGenerationRequest = {
  days?: number;
  travelStyle?: 'royal-heritage' | 'coast-safari' | 'tea-country' | 'family-comfort' | 'custom';
  language?: string;
  savedPlaces?: string[];
  preferences?: string;
};

export type ItineraryDay = {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  hotelSuggestion: string;
  routeNote: string;
};

export type GeneratedItinerary = {
  title: string;
  subtitle: string;
  source: 'local-preview' | 'gemini';
  days: ItineraryDay[];
  inclusions: string[];
  nextActions: string[];
};

function getRouteBase(style: ItineraryGenerationRequest['travelStyle']) {
  if (style === 'coast-safari') {
    return {
      title: 'Coast & Safari Luxury Route',
      subtitle: 'South coast villas, Galle Fort, and private wildlife safari.',
      stops: ['Galle Fort', 'Mirissa or Bentota', 'Yala or Udawalawe'],
    };
  }

  if (style === 'tea-country') {
    return {
      title: 'Tea Country Slow Luxury',
      subtitle: 'Kandy, tea bungalows, cool weather, waterfalls, and Ella viewpoints.',
      stops: ['Kandy', 'Hatton or Nuwara Eliya', 'Ella'],
    };
  }

  if (style === 'family-comfort') {
    return {
      title: 'Family Comfort Island Route',
      subtitle: 'Slow-paced private van route with family-friendly hotels and beach time.',
      stops: ['Colombo', 'Kandy', 'Bentota'],
    };
  }

  return {
    title: 'Royal Heritage Sri Lanka Route',
    subtitle: 'VIP arrival, ancient kingdoms, culture, hill country, and south coast.',
    stops: ['Colombo', 'Sigiriya', 'Kandy', 'Ella', 'Galle'],
  };
}

function buildLocalItinerary(request: ItineraryGenerationRequest): GeneratedItinerary {
  const totalDays = Math.max(1, Math.min(request.days || 5, 14));
  const base = getRouteBase(request.travelStyle || 'royal-heritage');
  const savedNote = request.savedPlaces?.length ? `Saved preference: ${request.savedPlaces.join(', ')}` : 'Save places to personalize this route further.';

  const days: ItineraryDay[] = Array.from({ length: totalDays }).map((_, index) => {
    const stop = base.stops[index % base.stops.length];
    return {
      day: index + 1,
      title: `${stop} premium experience`,
      morning: `Private transfer or guided start in ${stop}.`,
      afternoon: `Curated sightseeing, local experience, or relaxed luxury break around ${stop}.`,
      evening: `Premium dinner and comfortable overnight stay near ${stop}.`,
      hotelSuggestion: `Luxury boutique or 4/5-star stay near ${stop}.`,
      routeNote: index === 0 ? savedNote : 'Private chauffeur timing can be adjusted based on guest comfort.',
    };
  });

  return {
    title: base.title,
    subtitle: base.subtitle,
    source: 'local-preview',
    days,
    inclusions: ['Private chauffeur planning', 'Premium hotel matching', 'Flexible sightseeing rhythm', 'Guest preference notes'],
    nextActions: ['Save itinerary', 'Request hotel options', 'Ask AI concierge', 'Send booking inquiry'],
  };
}

export async function generateLuxuryItinerary(request: ItineraryGenerationRequest): Promise<GeneratedItinerary> {
  // Gemini generation will be connected later through Firebase Functions or a secure API route.
  return buildLocalItinerary(request);
}
