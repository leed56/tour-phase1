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
  // CARS (5)
  {
    id: 'vehicle-01',
    name: 'Toyota Prius (Hybrid)',
    type: 'Car',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 28,
    features: ['AC', 'Fuel efficient', 'Airport pickup', 'Insurance', 'Bluetooth'],
    bestFor: 'Couples and small groups'
  },
  {
    id: 'vehicle-02',
    name: 'Toyota Axio',
    type: 'Car',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 25,
    features: ['AC', 'Comfortable sedan', 'City tours', 'Insurance'],
    bestFor: 'Budget city travel'
  },
  {
    id: 'vehicle-03',
    name: 'Suzuki Alto',
    type: 'Car',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 18,
    features: ['AC', 'Budget friendly', 'City rides', 'Insurance'],
    bestFor: 'City rides'
  },
  {
    id: 'vehicle-04',
    name: 'Honda Vezel (Hybrid)',
    type: 'Car',
    seats: 5,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 33,
    features: ['AC', 'Spacious boot', 'Hill country ready', 'Insurance', 'USB charging'],
    bestFor: 'Couples and families'
  },
  {
    id: 'vehicle-05',
    name: 'Suzuki Swift',
    type: 'Car',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 22,
    features: ['AC', 'Compact', 'Easy parking', 'Insurance'],
    bestFor: 'Easy parking city tours'
  },
  // SUVS (5)
  {
    id: 'vehicle-06',
    name: 'Toyota Land Cruiser Prado',
    type: 'SUV',
    seats: 7,
    image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 83,
    features: ['4WD', 'Safari ready', 'Premium comfort', 'Chauffeur', 'Airport pickup'],
    bestFor: 'Premium rugged tours'
  },
  {
    id: 'vehicle-07',
    name: 'Mitsubishi Montero Sport',
    type: 'SUV',
    seats: 7,
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 60,
    features: ['4WD', 'Hill country', 'Large luggage', 'Chauffeur', 'Insurance'],
    bestFor: 'Hill country tours'
  },
  {
    id: 'vehicle-08',
    name: 'Toyota Fortuner',
    type: 'SUV',
    seats: 7,
    image: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 53,
    features: ['AC', 'Off-road capable', 'Family trips', 'Insurance', 'Chauffeur available'],
    bestFor: 'Family off-road trips'
  },
  {
    id: 'vehicle-09',
    name: 'Hyundai Tucson',
    type: 'SUV',
    seats: 5,
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 43,
    features: ['AC', 'Premium interior', 'Panoramic roof', 'Insurance'],
    bestFor: 'Premium city/highway driving'
  },
  {
    id: 'vehicle-10',
    name: 'Nissan X-Trail',
    type: 'SUV',
    seats: 5,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 40,
    features: ['AC', 'Spacious', 'All-terrain', 'Insurance', 'USB charging'],
    bestFor: 'All-terrain comfortable travel'
  },
  // VANS (5)
  {
    id: 'vehicle-11',
    name: 'Toyota KDH (High Roof)',
    type: 'Van',
    seats: 12,
    image: 'https://images.unsplash.com/photo-1543465077-db45d34b88a5?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 50,
    features: ['AC', 'Group tours', 'Large luggage', 'Chauffeur included', 'Airport pickup'],
    bestFor: 'Large group tours'
  },
  {
    id: 'vehicle-12',
    name: 'Toyota HiAce Commuter',
    type: 'Van',
    seats: 14,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 60,
    features: ['AC', 'Conference groups', 'Maximum capacity', 'Chauffeur included'],
    bestFor: 'Conference groups'
  },
  {
    id: 'vehicle-13',
    name: 'Nissan Caravan',
    type: 'Van',
    seats: 10,
    image: 'https://images.unsplash.com/photo-1532581291347-9c39cf10a73c?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 40,
    features: ['AC', 'Medium groups', 'Comfortable', 'Chauffeur included'],
    bestFor: 'Medium family groups'
  },
  {
    id: 'vehicle-14',
    name: 'Toyota KDH (Luxury)',
    type: 'Van',
    seats: 8,
    image: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 67,
    features: ['AC', 'VIP seating', 'Leather interior', 'WiFi', 'Chauffeur', 'Refreshments'],
    bestFor: 'VIP luxury group travel'
  },
  {
    id: 'vehicle-15',
    name: 'Micro Rosa Bus',
    type: 'Van',
    seats: 28,
    image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 93,
    features: ['AC', 'Large groups', 'PA system', 'Chauffeur included', 'Tour guide seat'],
    bestFor: 'Large corporate or tourist groups'
  },
  // LUXURY (5)
  {
    id: 'vehicle-16',
    name: 'Mercedes-Benz E-Class',
    type: 'Luxury',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 117,
    features: ['Premium leather', 'WiFi', 'Chauffeur', 'Airport VIP', 'Refreshments'],
    bestFor: 'VIP business & wedding hires'
  },
  {
    id: 'vehicle-17',
    name: 'BMW 5 Series',
    type: 'Luxury',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 107,
    features: ['Executive comfort', 'WiFi', 'Chauffeur', 'Airport pickup', 'USB charging'],
    bestFor: 'Executive business travel'
  },
  {
    id: 'vehicle-18',
    name: 'Toyota Alphard',
    type: 'Luxury',
    seats: 7,
    image: 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 100,
    features: ['Captain seats', 'Luxury MPV', 'WiFi', 'Chauffeur', 'Entertainment system'],
    bestFor: 'Premium VIP family transport'
  },
  {
    id: 'vehicle-19',
    name: 'Mercedes-Benz V-Class',
    type: 'Luxury',
    seats: 6,
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 127,
    features: ['Conference seating', 'WiFi', 'Chauffeur', 'Privacy glass', 'Refreshments'],
    bestFor: 'Conference VIP group transport'
  },
  {
    id: 'vehicle-20',
    name: 'Lexus ES 300h',
    type: 'Luxury',
    seats: 4,
    image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=900&auto=format&fit=crop',
    pricePerDay: 93,
    features: ['Hybrid luxury', 'Silent ride', 'Premium audio', 'Chauffeur', 'Airport pickup'],
    bestFor: 'Silent hybrid luxury travel'
  }
];

export const affiliateLinks: AffiliateLink[] = [
  {
    id: 'booking-sigiriya-hotels',
    partner: 'Booking.com',
    label: 'Check Sigiriya hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Sigiriya%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-kandy-hotels',
    partner: 'Booking.com',
    label: 'Check Kandy hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Kandy%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-galle-hotels',
    partner: 'Booking.com',
    label: 'Check Galle hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Galle%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-mirissa-hotels',
    partner: 'Booking.com',
    label: 'Check Mirissa hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Mirissa%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-ella-hotels',
    partner: 'Booking.com',
    label: 'Check Ella hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Ella%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-colombo-hotels',
    partner: 'Booking.com',
    label: 'Check Colombo hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Colombo%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-nuwara-eliya-hotels',
    partner: 'Booking.com',
    label: 'Check Nuwara Eliya hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Nuwara%20Eliya%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-yala-hotels',
    partner: 'Booking.com',
    label: 'Check Yala hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Yala%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-trincomalee-hotels',
    partner: 'Booking.com',
    label: 'Check Trincomalee hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Trincomalee%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  },
  {
    id: 'booking-jaffna-hotels',
    partner: 'Booking.com',
    label: 'Check Jaffna hotels on Booking.com',
    url: 'https://www.booking.com/searchresults.html?ss=Jaffna%20Sri%20Lanka&aid=YOUR_AFFILIATE_ID',
    type: 'hotel'
  }
];
