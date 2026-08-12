import { bookingAffiliateUrl } from './ProductionConfig';
import { getPoiCoordinate } from './poiCoordinates';
import { subscriptionPlans } from './SubscriptionPlans';

export type PoiRecord = {
  id: string;
  name: string;
  area: string;
  province: string;
  category: 'culture' | 'beach' | 'nature' | 'wildlife' | 'city' | 'religious' | 'adventure';
  lat: number;
  lng: number;
  images: string[];
  tags: string[];
  isSecret?: boolean;
};

export type HotelRecord = {
  id: string;
  name: string;
  area: string;
  nearestPoiIds: string[];
  nightlyPriceUsd: number;
  rating: number;
  bookingUrl: string;
  images: string[];
};

export type VehicleRecord = {
  id: string;
  name: string;
  type: 'car' | 'suv' | 'van' | 'luxury';
  seats: number;
  pricePerDayLkr: number;
  images: string[];
  features: string[];
};

const poiSeed = [
  ['sigiriya-rock', 'Sigiriya Rock Fortress', 'Sigiriya', 'Central', 'culture'],
  ['pidurangala-rock', 'Pidurangala Rock', 'Sigiriya', 'Central', 'adventure'],
  ['dambulla-cave-temple', 'Dambulla Cave Temple', 'Dambulla', 'Central', 'religious'],
  ['temple-tooth', 'Temple of the Tooth', 'Kandy', 'Central', 'religious'],
  ['peradeniya-gardens', 'Peradeniya Botanical Gardens', 'Kandy', 'Central', 'nature'],
  ['galle-fort', 'Galle Fort', 'Galle', 'Southern', 'culture'],
  ['mirissa-beach', 'Mirissa Beach', 'Mirissa', 'Southern', 'beach'],
  ['unawatuna-beach', 'Unawatuna Beach', 'Galle', 'Southern', 'beach'],
  ['hikkaduwa-beach', 'Hikkaduwa Beach', 'Hikkaduwa', 'Southern', 'beach'],
  ['yala-national-park', 'Yala National Park', 'Yala', 'Southern', 'wildlife'],
  ['ella-nine-arch', 'Nine Arch Bridge', 'Ella', 'Uva', 'nature'],
  ['little-adams-peak', 'Little Adams Peak', 'Ella', 'Uva', 'adventure'],
  ['ravana-falls', 'Ravana Falls', 'Ella', 'Uva', 'nature'],
  ['nuwara-eliya-lake', 'Gregory Lake', 'Nuwara Eliya', 'Central', 'nature'],
  ['horton-plains', 'Horton Plains', 'Nuwara Eliya', 'Central', 'nature'],
  ['adams-peak', 'Adams Peak', 'Hatton', 'Sabaragamuwa', 'religious'],
  ['colombo-galle-face', 'Galle Face Green', 'Colombo', 'Western', 'city'],
  ['colombo-lotus-tower', 'Lotus Tower', 'Colombo', 'Western', 'city'],
  ['pettah-market', 'Pettah Market', 'Colombo', 'Western', 'city'],
  ['negombo-beach', 'Negombo Beach', 'Negombo', 'Western', 'beach'],
  ['wilpattu-park', 'Wilpattu National Park', 'Anuradhapura', 'North Central', 'wildlife'],
  ['anuradhapura-sacred-city', 'Anuradhapura Sacred City', 'Anuradhapura', 'North Central', 'religious'],
  ['mihintale', 'Mihintale', 'Anuradhapura', 'North Central', 'religious'],
  ['polonnaruwa-ruins', 'Polonnaruwa Ancient City', 'Polonnaruwa', 'North Central', 'culture'],
  ['minneriya-park', 'Minneriya National Park', 'Habarana', 'North Central', 'wildlife'],
  ['trincomalee-beach', 'Trincomalee Beach', 'Trincomalee', 'Eastern', 'beach'],
  ['nilaveli-beach', 'Nilaveli Beach', 'Trincomalee', 'Eastern', 'beach'],
  ['pigeon-island', 'Pigeon Island', 'Trincomalee', 'Eastern', 'nature'],
  ['arugam-bay', 'Arugam Bay', 'Arugam Bay', 'Eastern', 'beach'],
  ['pasikuda-beach', 'Pasikuda Beach', 'Batticaloa', 'Eastern', 'beach'],
  ['jaffna-fort', 'Jaffna Fort', 'Jaffna', 'Northern', 'culture'],
  ['nallur-temple', 'Nallur Kandaswamy Temple', 'Jaffna', 'Northern', 'religious'],
  ['delft-island', 'Delft Island', 'Jaffna', 'Northern', 'nature'],
  ['kalpitiya', 'Kalpitiya Lagoon', 'Kalpitiya', 'North Western', 'adventure'],
  ['pinnawala', 'Pinnawala Elephant Orphanage', 'Kegalle', 'Sabaragamuwa', 'wildlife'],
  ['udawalawe-park', 'Udawalawe National Park', 'Udawalawe', 'Sabaragamuwa', 'wildlife'],
  ['sinharaja', 'Sinharaja Rainforest', 'Ratnapura', 'Sabaragamuwa', 'nature'],
  ['bentota-beach', 'Bentota Beach', 'Bentota', 'Southern', 'beach'],
  ['kosgoda-turtle', 'Kosgoda Turtle Hatchery', 'Kosgoda', 'Southern', 'wildlife'],
  ['matara-fort', 'Matara Fort', 'Matara', 'Southern', 'culture'],
  ['bundala-park', 'Bundala National Park', 'Hambantota', 'Southern', 'wildlife'],
  ['tangalle-beach', 'Tangalle Beach', 'Tangalle', 'Southern', 'beach'],
  ['knuckles-range', 'Knuckles Mountain Range', 'Matale', 'Central', 'adventure'],
  ['meemure', 'Meemure Village', 'Knuckles', 'Central', 'nature'],
  ['ambuluwawa', 'Ambuluwawa Tower', 'Gampola', 'Central', 'adventure'],
  ['kithulgala', 'Kithulgala Rafting', 'Kithulgala', 'Sabaragamuwa', 'adventure'],
  ['belihuloya', 'Belihuloya', 'Belihuloya', 'Sabaragamuwa', 'nature'],
  ['ritigala', 'Ritigala Monastery', 'Habarana', 'North Central', 'culture'],
  ['munneswaram', 'Munneswaram Temple', 'Chilaw', 'North Western', 'religious'],
  ['mannar-island', 'Mannar Island', 'Mannar', 'Northern', 'nature'],
] as const;

export const pois: PoiRecord[] = poiSeed.map((item, index) => ({
  id: item[0],
  name: item[1],
  area: item[2],
  province: item[3],
  category: item[4] as PoiRecord['category'],
  ...getPoiCoordinate(item[0], index),
  images: [`poi-${item[0]}-1`, `poi-${item[0]}-2`, `poi-${item[0]}-3`],
  tags: [item[4], item[2], 'Sri Lanka'],
  isSecret: ['ritigala', 'meemure', 'pigeon-island', 'belihuloya'].includes(item[0]),
}));

const hotelAreas = ['Sigiriya', 'Kandy', 'Galle', 'Mirissa', 'Ella', 'Colombo', 'Nuwara Eliya', 'Yala', 'Trincomalee', 'Jaffna'];

export const hotels: HotelRecord[] = [
  // SIGIRIYA AREA (5)
  {
    id: 'hotel-01',
    name: 'Heritance Kandalama',
    area: 'Sigiriya',
    nearestPoiIds: ['sigiriya-rock', 'dambulla-cave-temple'],
    nightlyPriceUsd: 280,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Heritance Kandalama Sri Lanka'),
    images: ['hotel-1-1', 'hotel-1-2', 'hotel-1-3']
  },
  {
    id: 'hotel-02',
    name: 'Jetwing Vil Uyana',
    area: 'Sigiriya',
    nearestPoiIds: ['sigiriya-rock'],
    nightlyPriceUsd: 320,
    rating: 4.9,
    bookingUrl: bookingAffiliateUrl('Jetwing Vil Uyana Sri Lanka'),
    images: ['hotel-2-1', 'hotel-2-2', 'hotel-2-3']
  },
  {
    id: 'hotel-03',
    name: 'Aliya Resort',
    area: 'Sigiriya',
    nearestPoiIds: ['sigiriya-rock', 'pidurangala-rock'],
    nightlyPriceUsd: 140,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('Aliya Resort Sri Lanka'),
    images: ['hotel-3-1', 'hotel-3-2', 'hotel-3-3']
  },
  {
    id: 'hotel-04',
    name: 'Water Garden Sigiriya',
    area: 'Sigiriya',
    nearestPoiIds: ['sigiriya-rock'],
    nightlyPriceUsd: 340,
    rating: 4.9,
    bookingUrl: bookingAffiliateUrl('Water Garden Sigiriya Sri Lanka'),
    images: ['hotel-4-1', 'hotel-4-2', 'hotel-4-3']
  },
  {
    id: 'hotel-05',
    name: 'Hotel & Chalet & Restaurant Sigiriya',
    area: 'Sigiriya',
    nearestPoiIds: ['sigiriya-rock', 'pidurangala-rock'],
    nightlyPriceUsd: 85,
    rating: 4.2,
    bookingUrl: bookingAffiliateUrl('Hotel Sigiriya Sri Lanka'),
    images: ['hotel-5-1', 'hotel-5-2', 'hotel-5-3']
  },
  // KANDY AREA (5)
  {
    id: 'hotel-06',
    name: 'The Golden Crown Hotel',
    area: 'Kandy',
    nearestPoiIds: ['temple-tooth', 'peradeniya-gardens'],
    nightlyPriceUsd: 160,
    rating: 4.7,
    bookingUrl: bookingAffiliateUrl('The Golden Crown Hotel Kandy Sri Lanka'),
    images: ['hotel-6-1', 'hotel-6-2', 'hotel-6-3']
  },
  {
    id: 'hotel-07',
    name: 'Earls Regency',
    area: 'Kandy',
    nearestPoiIds: ['temple-tooth'],
    nightlyPriceUsd: 120,
    rating: 4.4,
    bookingUrl: bookingAffiliateUrl('Earls Regency Kandy Sri Lanka'),
    images: ['hotel-7-1', 'hotel-7-2', 'hotel-7-3']
  },
  {
    id: 'hotel-08',
    name: 'Mahaweli Reach Hotel',
    area: 'Kandy',
    nearestPoiIds: ['temple-tooth', 'peradeniya-gardens'],
    nightlyPriceUsd: 110,
    rating: 4.3,
    bookingUrl: bookingAffiliateUrl('Mahaweli Reach Hotel Kandy Sri Lanka'),
    images: ['hotel-8-1', 'hotel-8-2', 'hotel-8-3']
  },
  {
    id: 'hotel-09',
    name: 'Kings Pavilion Kandy',
    area: 'Kandy',
    nearestPoiIds: ['temple-tooth'],
    nightlyPriceUsd: 220,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Kings Pavilion Kandy Sri Lanka'),
    images: ['hotel-9-1', 'hotel-9-2', 'hotel-9-3']
  },
  {
    id: 'hotel-10',
    name: 'Cinnamon Citadel Kandy',
    area: 'Kandy',
    nearestPoiIds: ['temple-tooth', 'peradeniya-gardens'],
    nightlyPriceUsd: 95,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('Cinnamon Citadel Kandy Sri Lanka'),
    images: ['hotel-10-1', 'hotel-10-2', 'hotel-10-3']
  },
  // GALLE AREA (5)
  {
    id: 'hotel-11',
    name: 'Jetwing Lighthouse',
    area: 'Galle',
    nearestPoiIds: ['galle-fort', 'unawatuna-beach'],
    nightlyPriceUsd: 200,
    rating: 4.7,
    bookingUrl: bookingAffiliateUrl('Jetwing Lighthouse Galle Sri Lanka'),
    images: ['hotel-11-1', 'hotel-11-2', 'hotel-11-3']
  },
  {
    id: 'hotel-12',
    name: 'Amangalla',
    area: 'Galle',
    nearestPoiIds: ['galle-fort'],
    nightlyPriceUsd: 350,
    rating: 4.9,
    bookingUrl: bookingAffiliateUrl('Amangalla Galle Sri Lanka'),
    images: ['hotel-12-1', 'hotel-12-2', 'hotel-12-3']
  },
  {
    id: 'hotel-13',
    name: 'Fort Bazaar',
    area: 'Galle',
    nearestPoiIds: ['galle-fort'],
    nightlyPriceUsd: 180,
    rating: 4.6,
    bookingUrl: bookingAffiliateUrl('Fort Bazaar Galle Sri Lanka'),
    images: ['hotel-13-1', 'hotel-13-2', 'hotel-13-3']
  },
  {
    id: 'hotel-14',
    name: 'The Bartizan',
    area: 'Galle',
    nearestPoiIds: ['galle-fort'],
    nightlyPriceUsd: 130,
    rating: 4.4,
    bookingUrl: bookingAffiliateUrl('The Bartizan Galle Sri Lanka'),
    images: ['hotel-14-1', 'hotel-14-2', 'hotel-14-3']
  },
  {
    id: 'hotel-15',
    name: 'Le Grand Galle',
    area: 'Galle',
    nearestPoiIds: ['galle-fort', 'unawatuna-beach'],
    nightlyPriceUsd: 240,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Le Grand Galle Sri Lanka'),
    images: ['hotel-15-1', 'hotel-15-2', 'hotel-15-3']
  },
  // MIRISSA AREA (5)
  {
    id: 'hotel-16',
    name: 'Hotel & Villas Paradise Road',
    area: 'Mirissa',
    nearestPoiIds: ['mirissa-beach'],
    nightlyPriceUsd: 260,
    rating: 4.7,
    bookingUrl: bookingAffiliateUrl('Paradise Road Tintagel Colombo Sri Lanka'),
    images: ['hotel-16-1', 'hotel-16-2', 'hotel-16-3']
  },
  {
    id: 'hotel-17',
    name: 'Mirissa Hills',
    area: 'Mirissa',
    nearestPoiIds: ['mirissa-beach'],
    nightlyPriceUsd: 120,
    rating: 4.3,
    bookingUrl: bookingAffiliateUrl('Mirissa Hills Sri Lanka'),
    images: ['hotel-17-1', 'hotel-17-2', 'hotel-17-3']
  },
  {
    id: 'hotel-18',
    name: 'Sea Spirit Mirissa',
    area: 'Mirissa',
    nearestPoiIds: ['mirissa-beach'],
    nightlyPriceUsd: 65,
    rating: 4.2,
    bookingUrl: bookingAffiliateUrl('Sea Spirit Mirissa Sri Lanka'),
    images: ['hotel-18-1', 'hotel-18-2', 'hotel-18-3']
  },
  {
    id: 'hotel-19',
    name: 'Palm Villa Mirissa',
    area: 'Mirissa',
    nearestPoiIds: ['mirissa-beach'],
    nightlyPriceUsd: 70,
    rating: 4.4,
    bookingUrl: bookingAffiliateUrl('Palm Villa Mirissa Sri Lanka'),
    images: ['hotel-19-1', 'hotel-19-2', 'hotel-19-3']
  },
  {
    id: 'hotel-20',
    name: 'The Lighthouse Mirissa',
    area: 'Mirissa',
    nearestPoiIds: ['mirissa-beach'],
    nightlyPriceUsd: 110,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('The Lighthouse Mirissa Sri Lanka'),
    images: ['hotel-20-1', 'hotel-20-2', 'hotel-20-3']
  },
  // ELLA AREA (5)
  {
    id: 'hotel-21',
    name: '98 Acres Resort',
    area: 'Ella',
    nearestPoiIds: ['ella-nine-arch', 'little-adams-peak'],
    nightlyPriceUsd: 290,
    rating: 4.9,
    bookingUrl: bookingAffiliateUrl('98 Acres Resort Ella Sri Lanka'),
    images: ['hotel-21-1', 'hotel-21-2', 'hotel-21-3']
  },
  {
    id: 'hotel-22',
    name: 'Ella Jungle Resort',
    area: 'Ella',
    nearestPoiIds: ['ravana-falls'],
    nightlyPriceUsd: 90,
    rating: 4.1,
    bookingUrl: bookingAffiliateUrl('Ella Jungle Resort Sri Lanka'),
    images: ['hotel-22-1', 'hotel-22-2', 'hotel-22-3']
  },
  {
    id: 'hotel-23',
    name: 'Zion View Ella',
    area: 'Ella',
    nearestPoiIds: ['ella-nine-arch', 'little-adams-peak'],
    nightlyPriceUsd: 75,
    rating: 4.4,
    bookingUrl: bookingAffiliateUrl('Zion View Ella Sri Lanka'),
    images: ['hotel-23-1', 'hotel-23-2', 'hotel-23-3']
  },
  {
    id: 'hotel-24',
    name: 'Ravana Heights',
    area: 'Ella',
    nearestPoiIds: ['ravana-falls'],
    nightlyPriceUsd: 80,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('Ravana Heights Ella Sri Lanka'),
    images: ['hotel-24-1', 'hotel-24-2', 'hotel-24-3']
  },
  {
    id: 'hotel-25',
    name: 'Dream Cliff Mountain Resort',
    area: 'Ella',
    nearestPoiIds: ['ella-nine-arch', 'little-adams-peak'],
    nightlyPriceUsd: 150,
    rating: 4.7,
    bookingUrl: bookingAffiliateUrl('Dream Cliff Mountain Resort Sri Lanka'),
    images: ['hotel-25-1', 'hotel-25-2', 'hotel-25-3']
  },
  // COLOMBO AREA (5)
  {
    id: 'hotel-26',
    name: 'Shangri-La Colombo',
    area: 'Colombo',
    nearestPoiIds: ['colombo-galle-face', 'colombo-lotus-tower'],
    nightlyPriceUsd: 220,
    rating: 4.9,
    bookingUrl: bookingAffiliateUrl('Shangri-La Colombo Sri Lanka'),
    images: ['hotel-26-1', 'hotel-26-2', 'hotel-26-3']
  },
  {
    id: 'hotel-27',
    name: 'Cinnamon Grand',
    area: 'Colombo',
    nearestPoiIds: ['colombo-galle-face'],
    nightlyPriceUsd: 150,
    rating: 4.7,
    bookingUrl: bookingAffiliateUrl('Cinnamon Grand Colombo Sri Lanka'),
    images: ['hotel-27-1', 'hotel-27-2', 'hotel-27-3']
  },
  {
    id: 'hotel-28',
    name: 'Galle Face Hotel',
    area: 'Colombo',
    nearestPoiIds: ['colombo-galle-face', 'pettah-market'],
    nightlyPriceUsd: 160,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Galle Face Hotel Colombo Sri Lanka'),
    images: ['hotel-28-1', 'hotel-28-2', 'hotel-28-3']
  },
  {
    id: 'hotel-29',
    name: 'Taj Samudra',
    area: 'Colombo',
    nearestPoiIds: ['colombo-galle-face'],
    nightlyPriceUsd: 140,
    rating: 4.6,
    bookingUrl: bookingAffiliateUrl('Taj Samudra Colombo Sri Lanka'),
    images: ['hotel-29-1', 'hotel-29-2', 'hotel-29-3']
  },
  {
    id: 'hotel-30',
    name: 'Hilton Colombo',
    area: 'Colombo',
    nearestPoiIds: ['colombo-lotus-tower', 'pettah-market'],
    nightlyPriceUsd: 155,
    rating: 4.6,
    bookingUrl: bookingAffiliateUrl('Hilton Colombo Sri Lanka'),
    images: ['hotel-30-1', 'hotel-30-2', 'hotel-30-3']
  },
  // NUWARA ELIYA AREA (5)
  {
    id: 'hotel-31',
    name: 'Grand Hotel',
    area: 'Nuwara Eliya',
    nearestPoiIds: ['nuwara-eliya-lake'],
    nightlyPriceUsd: 180,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Grand Hotel Nuwara Eliya Sri Lanka'),
    images: ['hotel-31-1', 'hotel-31-2', 'hotel-31-3']
  },
  {
    id: 'hotel-32',
    name: 'Heritance Tea Factory',
    area: 'Nuwara Eliya',
    nearestPoiIds: ['horton-plains'],
    nightlyPriceUsd: 210,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Heritance Tea Factory Nuwara Eliya Sri Lanka'),
    images: ['hotel-32-1', 'hotel-32-2', 'hotel-32-3']
  },
  {
    id: 'hotel-33',
    name: 'Araliya Green Hills',
    area: 'Nuwara Eliya',
    nearestPoiIds: ['nuwara-eliya-lake'],
    nightlyPriceUsd: 110,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('Araliya Green Hills Nuwara Eliya Sri Lanka'),
    images: ['hotel-33-1', 'hotel-33-2', 'hotel-33-3']
  },
  {
    id: 'hotel-34',
    name: 'Jetwing St Andrews',
    area: 'Nuwara Eliya',
    nearestPoiIds: ['nuwara-eliya-lake', 'horton-plains'],
    nightlyPriceUsd: 130,
    rating: 4.6,
    bookingUrl: bookingAffiliateUrl('Jetwing St Andrews Nuwara Eliya Sri Lanka'),
    images: ['hotel-34-1', 'hotel-34-2', 'hotel-34-3']
  },
  {
    id: 'hotel-35',
    name: 'The Hill Club',
    area: 'Nuwara Eliya',
    nearestPoiIds: ['nuwara-eliya-lake'],
    nightlyPriceUsd: 90,
    rating: 4.3,
    bookingUrl: bookingAffiliateUrl('The Hill Club Nuwara Eliya Sri Lanka'),
    images: ['hotel-35-1', 'hotel-35-2', 'hotel-35-3']
  },
  // YALA AREA (5)
  {
    id: 'hotel-36',
    name: 'Cinnamon Wild Yala',
    area: 'Yala',
    nearestPoiIds: ['yala-national-park'],
    nightlyPriceUsd: 190,
    rating: 4.6,
    bookingUrl: bookingAffiliateUrl('Cinnamon Wild Yala Sri Lanka'),
    images: ['hotel-36-1', 'hotel-36-2', 'hotel-36-3']
  },
  {
    id: 'hotel-37',
    name: 'Chena Huts',
    area: 'Yala',
    nearestPoiIds: ['yala-national-park'],
    nightlyPriceUsd: 350,
    rating: 4.9,
    bookingUrl: bookingAffiliateUrl('Chena Huts by Uga Escapes Yala Sri Lanka'),
    images: ['hotel-37-1', 'hotel-37-2', 'hotel-37-3']
  },
  {
    id: 'hotel-38',
    name: 'Kulu Safaris Camp',
    area: 'Yala',
    nearestPoiIds: ['yala-national-park'],
    nightlyPriceUsd: 280,
    rating: 4.7,
    bookingUrl: bookingAffiliateUrl('Kulu Safaris Sri Lanka'),
    images: ['hotel-38-1', 'hotel-38-2', 'hotel-38-3']
  },
  {
    id: 'hotel-39',
    name: 'Jetwing Yala',
    area: 'Yala',
    nearestPoiIds: ['yala-national-park'],
    nightlyPriceUsd: 170,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('Jetwing Yala Sri Lanka'),
    images: ['hotel-39-1', 'hotel-39-2', 'hotel-39-3']
  },
  {
    id: 'hotel-40',
    name: 'Uga Jungle Beach',
    area: 'Yala',
    nearestPoiIds: ['yala-national-park'],
    nightlyPriceUsd: 220,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Jungle Beach by Uga Escapes Trincomalee Sri Lanka'),
    images: ['hotel-40-1', 'hotel-40-2', 'hotel-40-3']
  },
  // TRINCOMALEE AREA (5)
  {
    id: 'hotel-41',
    name: 'Trinco Blu by Cinnamon',
    area: 'Trincomalee',
    nearestPoiIds: ['trincomalee-beach', 'pigeon-island'],
    nightlyPriceUsd: 110,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('Trinco Blu by Cinnamon Trincomalee Sri Lanka'),
    images: ['hotel-41-1', 'hotel-41-2', 'hotel-41-3']
  },
  {
    id: 'hotel-42',
    name: 'Jungle Beach Resort',
    area: 'Trincomalee',
    nearestPoiIds: ['nilaveli-beach', 'pigeon-island'],
    nightlyPriceUsd: 230,
    rating: 4.8,
    bookingUrl: bookingAffiliateUrl('Jungle Beach by Uga Escapes Trincomalee Sri Lanka'),
    images: ['hotel-42-1', 'hotel-42-2', 'hotel-42-3']
  },
  {
    id: 'hotel-43',
    name: 'Anilana Nilaveli',
    area: 'Trincomalee',
    nearestPoiIds: ['nilaveli-beach'],
    nightlyPriceUsd: 95,
    rating: 4.2,
    bookingUrl: bookingAffiliateUrl('Anilana Nilaveli Trincomalee Sri Lanka'),
    images: ['hotel-43-1', 'hotel-43-2', 'hotel-43-3']
  },
  {
    id: 'hotel-44',
    name: 'Pigeon Island Beach Resort',
    area: 'Trincomalee',
    nearestPoiIds: ['pigeon-island', 'nilaveli-beach'],
    nightlyPriceUsd: 85,
    rating: 4.1,
    bookingUrl: bookingAffiliateUrl('Pigeon Island Beach Resort Trincomalee Sri Lanka'),
    images: ['hotel-44-1', 'hotel-44-2', 'hotel-44-3']
  },
  {
    id: 'hotel-45',
    name: 'Marble Beach',
    area: 'Trincomalee',
    nearestPoiIds: ['trincomalee-beach'],
    nightlyPriceUsd: 75,
    rating: 4.3,
    bookingUrl: bookingAffiliateUrl('Marble Beach Mirissa Sri Lanka'),
    images: ['hotel-45-1', 'hotel-45-2', 'hotel-45-3']
  },
  // JAFFNA AREA (5)
  {
    id: 'hotel-46',
    name: 'Jetwing Jaffna',
    area: 'Jaffna',
    nearestPoiIds: ['jaffna-fort', 'nallur-temple'],
    nightlyPriceUsd: 110,
    rating: 4.6,
    bookingUrl: bookingAffiliateUrl('Jetwing Jaffna Sri Lanka'),
    images: ['hotel-46-1', 'hotel-46-2', 'hotel-46-3']
  },
  {
    id: 'hotel-47',
    name: 'Thinnai Hotel',
    area: 'Jaffna',
    nearestPoiIds: ['jaffna-fort', 'nallur-temple'],
    nightlyPriceUsd: 95,
    rating: 4.5,
    bookingUrl: bookingAffiliateUrl('The Thinnai Jaffna Sri Lanka'),
    images: ['hotel-47-1', 'hotel-47-2', 'hotel-47-3']
  },
  {
    id: 'hotel-48',
    name: 'The Tilko Jaffna',
    area: 'Jaffna',
    nearestPoiIds: ['jaffna-fort'],
    nightlyPriceUsd: 60,
    rating: 4.1,
    bookingUrl: bookingAffiliateUrl('Tilko Jaffna City Hotel Sri Lanka'),
    images: ['hotel-48-1', 'hotel-48-2', 'hotel-48-3']
  },
  {
    id: 'hotel-49',
    name: 'Fox Jaffna',
    area: 'Jaffna',
    nearestPoiIds: ['nallur-temple', 'delft-island'],
    nightlyPriceUsd: 140,
    rating: 4.7,
    bookingUrl: bookingAffiliateUrl('Fox Jaffna Sri Lanka'),
    images: ['hotel-49-1', 'hotel-49-2', 'hotel-49-3']
  },
  {
    id: 'hotel-50',
    name: 'North Gate by Jetwing',
    area: 'Jaffna',
    nearestPoiIds: ['jaffna-fort', 'nallur-temple'],
    nightlyPriceUsd: 120,
    rating: 4.6,
    bookingUrl: bookingAffiliateUrl('North Gate by Jetwing Jaffna Sri Lanka'),
    images: ['hotel-50-1', 'hotel-50-2', 'hotel-50-3']
  }
];

export const vehicles: VehicleRecord[] = [
  // CARS (5)
  {
    id: 'vehicle-01',
    name: 'Toyota Prius (Hybrid)',
    type: 'car',
    seats: 4,
    pricePerDayLkr: 8500,
    images: ['vehicle-1-1', 'vehicle-1-2', 'vehicle-1-3'],
    features: ['AC', 'Fuel efficient', 'Airport pickup', 'Insurance', 'Bluetooth']
  },
  {
    id: 'vehicle-02',
    name: 'Toyota Axio',
    type: 'car',
    seats: 4,
    pricePerDayLkr: 7500,
    images: ['vehicle-2-1', 'vehicle-2-2', 'vehicle-2-3'],
    features: ['AC', 'Comfortable sedan', 'City tours', 'Insurance']
  },
  {
    id: 'vehicle-03',
    name: 'Suzuki Alto',
    type: 'car',
    seats: 4,
    pricePerDayLkr: 5500,
    images: ['vehicle-3-1', 'vehicle-3-2', 'vehicle-3-3'],
    features: ['AC', 'Budget friendly', 'City rides', 'Insurance']
  },
  {
    id: 'vehicle-04',
    name: 'Honda Vezel (Hybrid)',
    type: 'car',
    seats: 5,
    pricePerDayLkr: 10000,
    images: ['vehicle-4-1', 'vehicle-4-2', 'vehicle-4-3'],
    features: ['AC', 'Spacious boot', 'Hill country ready', 'Insurance', 'USB charging']
  },
  {
    id: 'vehicle-05',
    name: 'Suzuki Swift',
    type: 'car',
    seats: 4,
    pricePerDayLkr: 6500,
    images: ['vehicle-5-1', 'vehicle-5-2', 'vehicle-5-3'],
    features: ['AC', 'Compact', 'Easy parking', 'Insurance']
  },
  // SUVS (5)
  {
    id: 'vehicle-06',
    name: 'Toyota Land Cruiser Prado',
    type: 'suv',
    seats: 7,
    pricePerDayLkr: 25000,
    images: ['vehicle-6-1', 'vehicle-6-2', 'vehicle-6-3'],
    features: ['4WD', 'Safari ready', 'Premium comfort', 'Chauffeur', 'Airport pickup']
  },
  {
    id: 'vehicle-07',
    name: 'Mitsubishi Montero Sport',
    type: 'suv',
    seats: 7,
    pricePerDayLkr: 18000,
    images: ['vehicle-7-1', 'vehicle-7-2', 'vehicle-7-3'],
    features: ['4WD', 'Hill country', 'Large luggage', 'Chauffeur', 'Insurance']
  },
  {
    id: 'vehicle-08',
    name: 'Toyota Fortuner',
    type: 'suv',
    seats: 7,
    pricePerDayLkr: 16000,
    images: ['vehicle-8-1', 'vehicle-8-2', 'vehicle-8-3'],
    features: ['AC', 'Off-road capable', 'Family trips', 'Insurance', 'Chauffeur available']
  },
  {
    id: 'vehicle-09',
    name: 'Hyundai Tucson',
    type: 'suv',
    seats: 5,
    pricePerDayLkr: 13000,
    images: ['vehicle-9-1', 'vehicle-9-2', 'vehicle-9-3'],
    features: ['AC', 'Premium interior', 'Panoramic roof', 'Insurance']
  },
  {
    id: 'vehicle-10',
    name: 'Nissan X-Trail',
    type: 'suv',
    seats: 5,
    pricePerDayLkr: 12000,
    images: ['vehicle-10-1', 'vehicle-10-2', 'vehicle-10-3'],
    features: ['AC', 'Spacious', 'All-terrain', 'Insurance', 'USB charging']
  },
  // VANS (5)
  {
    id: 'vehicle-11',
    name: 'Toyota KDH (High Roof)',
    type: 'van',
    seats: 12,
    pricePerDayLkr: 15000,
    images: ['vehicle-11-1', 'vehicle-11-2', 'vehicle-11-3'],
    features: ['AC', 'Group tours', 'Large luggage', 'Chauffeur included', 'Airport pickup']
  },
  {
    id: 'vehicle-12',
    name: 'Toyota HiAce Commuter',
    type: 'van',
    seats: 14,
    pricePerDayLkr: 18000,
    images: ['vehicle-12-1', 'vehicle-12-2', 'vehicle-12-3'],
    features: ['AC', 'Conference groups', 'Maximum capacity', 'Chauffeur included']
  },
  {
    id: 'vehicle-13',
    name: 'Nissan Caravan',
    type: 'van',
    seats: 10,
    pricePerDayLkr: 12000,
    images: ['vehicle-13-1', 'vehicle-13-2', 'vehicle-13-3'],
    features: ['AC', 'Medium groups', 'Comfortable', 'Chauffeur included']
  },
  {
    id: 'vehicle-14',
    name: 'Toyota KDH (Luxury)',
    type: 'van',
    seats: 8,
    pricePerDayLkr: 20000,
    images: ['vehicle-14-1', 'vehicle-14-2', 'vehicle-14-3'],
    features: ['AC', 'VIP seating', 'Leather interior', 'WiFi', 'Chauffeur', 'Refreshments']
  },
  {
    id: 'vehicle-15',
    name: 'Micro Rosa Bus',
    type: 'van',
    seats: 28,
    pricePerDayLkr: 28000,
    images: ['vehicle-15-1', 'vehicle-15-2', 'vehicle-15-3'],
    features: ['AC', 'Large groups', 'PA system', 'Chauffeur included', 'Tour guide seat']
  },
  // LUXURY (5)
  {
    id: 'vehicle-16',
    name: 'Mercedes-Benz E-Class',
    type: 'luxury',
    seats: 4,
    pricePerDayLkr: 35000,
    images: ['vehicle-16-1', 'vehicle-16-2', 'vehicle-16-3'],
    features: ['Premium leather', 'WiFi', 'Chauffeur', 'Airport VIP', 'Refreshments']
  },
  {
    id: 'vehicle-17',
    name: 'BMW 5 Series',
    type: 'luxury',
    seats: 4,
    pricePerDayLkr: 32000,
    images: ['vehicle-17-1', 'vehicle-17-2', 'vehicle-17-3'],
    features: ['Executive comfort', 'WiFi', 'Chauffeur', 'Airport pickup', 'USB charging']
  },
  {
    id: 'vehicle-18',
    name: 'Toyota Alphard',
    type: 'luxury',
    seats: 7,
    pricePerDayLkr: 30000,
    images: ['vehicle-18-1', 'vehicle-18-2', 'vehicle-18-3'],
    features: ['Captain seats', 'Luxury MPV', 'WiFi', 'Chauffeur', 'Entertainment system']
  },
  {
    id: 'vehicle-19',
    name: 'Mercedes-Benz V-Class',
    type: 'luxury',
    seats: 6,
    pricePerDayLkr: 38000,
    images: ['vehicle-19-1', 'vehicle-19-2', 'vehicle-19-3'],
    features: ['Conference seating', 'WiFi', 'Chauffeur', 'Privacy glass', 'Refreshments']
  },
  {
    id: 'vehicle-20',
    name: 'Lexus ES 300h',
    type: 'luxury',
    seats: 4,
    pricePerDayLkr: 28000,
    images: ['vehicle-20-1', 'vehicle-20-2', 'vehicle-20-3'],
    features: ['Hybrid luxury', 'Silent ride', 'Premium audio', 'Chauffeur', 'Airport pickup']
  }
];

export function findCheapestHotelsNearPoi(poiId: string, limit = 5, isSubscriber = false) {
  const result = hotels
    .filter((hotel) => hotel.nearestPoiIds.includes(poiId))
    .sort((a, b) => a.nightlyPriceUsd - b.nightlyPriceUsd)
    .slice(0, isSubscriber ? limit : Math.min(limit, 2));
  return result;
}

export function canUsePremiumHotelAi(planId: string) {
  return subscriptionPlans.some((plan) => plan.id === planId && plan.id !== 'explorer');
}
