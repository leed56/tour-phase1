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
}

export async function generateLuxuryItinerary(request: ItineraryRequest): Promise<ItineraryResult> {
  if (import.meta.env.VITE_ENABLE_REAL_GEMINI === 'true') {
    console.warn('Gemini itinerary generation pending implementation.');
  }

  return {
    summary: `Luxury Sri Lanka itinerary prepared for ${request.duration}.`,
    days: [
      {
        day: 'Day 1',
        title: 'Arrival in Colombo',
        activities: ['VIP airport pickup', 'Luxury hotel check-in', 'Sunset dining experience'],
      },
      {
        day: 'Day 2',
        title: 'South Coast Escape',
        activities: ['Private chauffeur transfer', 'Beach relaxation', 'Seafood dinner'],
      },
      {
        day: 'Day 3',
        title: 'Hill Country Journey',
        activities: ['Scenic train route', 'Tea plantation visit', 'Luxury mountain resort'],
      },
    ],
  };
}
