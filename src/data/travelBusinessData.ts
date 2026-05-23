export interface ItineraryDay {
  day: number;
  title: string;
  route: string;
  highlights: string[];
  hotelSuggestion: string;
  mealPlan: string;
}

export interface VehicleRental {
  id: string;
  name: string;
  type: string;
  seats: number;
  image: string;
  pricePerDay: number;
  features: string[];
  bestFor: string;
}

export interface AffiliateLink {
  id: string;
  partner: string;
  label: string;
  url: string;
  type: 'hotel' | 'tour' | 'vehicle' | 'insurance';
}

export const sampleItinerary: ItineraryDay[] = [
  {
    day: 1,
    title: 'Arrival and Negombo coastal welcome',
    route: 'Airport → Negombo',
    highlights: ['Airport pickup', 'Beach sunset', 'Seafood or halal-friendly dinner guidance'],
    hotelSuggestion: 'Jetwing Lagoon or similar boutique stay',
    mealPlan: 'Breakfast included, dinner optional',
  },
  {
    day: 2,
    title: 'Sigiriya royal heritage experience',
    route: 'Negombo → Dambulla → Sigiriya',
    highlights: ['Dambulla Cave Temple', 'Sigiriya sunset viewpoint', 'Private chauffeur transfer'],
    hotelSuggestion: 'Heritance Kandalama or similar luxury nature hotel',
    mealPlan: 'Breakfast included',
  },
  {
    day: 3,
    title: 'Kandy culture and hill capital',
    route: 'Sigiriya → Matale → Kandy',
    highlights: ['Spice garden', 'Temple of the Tooth area', 'Cultural evening show'],
    hotelSuggestion: 'The Golden Crown or similar 5-star stay',
    mealPlan: 'Breakfast included',
  },
  {
    day: 4,
    title: 'Tea country and Nuwara Eliya',
    route: 'Kandy → Ramboda → Nuwara Eliya',
    highlights: ['Tea factory', 'Waterfalls', 'Cool climate city walk'],
    hotelSuggestion: 'Grand Hotel or similar heritage stay',
    mealPlan: 'Breakfast included',
  },
  {
    day: 5,
    title: 'Ella scenery and mountain views',
    route: 'Nuwara Eliya → Ella',
    highlights: ['Scenic train option', 'Nine Arch Bridge', 'Little Adam’s Peak'],
    hotelSuggestion: '98 Acres or similar boutique resort',
    mealPlan: 'Breakfast included',
  },
  {
    day: 6,
    title: 'Yala safari wilderness',
    route: 'Ella → Yala',
    highlights: ['Private jeep safari', 'Leopard zones', 'Luxury tented camp experience'],
    hotelSuggestion: 'Cinnamon Wild or similar safari lodge',
    mealPlan: 'Breakfast included',
  },
  {
    day: 7,
    title: 'Galle coast and departure',
    route: 'Yala → Galle → Colombo/Airport',
    highlights: ['Galle Fort walk', 'Southern coast photo stops', 'Airport transfer'],
    hotelSuggestion: 'Day use or optional Colombo hotel',
    mealPlan: 'Breakfast included',
  },
];

export const vehicleRentals: VehicleRental[] = [
  {
    id: 'luxury-sedan',
    name: 'Luxury Sedan with Chauffeur',
    type: 'Sedan',
    seats: 3,
    image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 85,
    features: ['English-speaking chauffeur', 'Air conditioning', 'Airport pickup', 'City and short tours'],
    bestFor: 'Couples and business travellers',
  },
  {
    id: 'family-van',
    name: 'Premium Family Van',
    type: 'Van',
    seats: 7,
    image: 'https://images.unsplash.com/photo-1543465077-db45d34b88a5?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 120,
    features: ['Family luggage space', 'Child-friendly stops', 'Long tour comfort', 'Private driver'],
    bestFor: 'Families and small groups',
  },
  {
    id: 'luxury-suv',
    name: 'Luxury SUV Experience',
    type: 'SUV',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 165,
    features: ['Premium comfort', 'Hill country routes', 'Safari transfer support', 'VIP arrival'],
    bestFor: 'Luxury travellers and honeymoon couples',
  },
];

export const affiliateLinks: AffiliateLink[] = [
  {
    id: 'booking-hotels-sri-lanka',
    partner: 'Booking.com',
    label: 'Check Sri Lanka hotel deals on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Sri%20Lanka',
    type: 'hotel',
  },
  {
    id: 'booking-colombo-hotels',
    partner: 'Booking.com',
    label: 'Check Colombo hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Colombo%2C%20Sri%20Lanka',
    type: 'hotel',
  },
  {
    id: 'booking-kandy-hotels',
    partner: 'Booking.com',
    label: 'Check Kandy hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Kandy%2C%20Sri%20Lanka',
    type: 'hotel',
  },
];
