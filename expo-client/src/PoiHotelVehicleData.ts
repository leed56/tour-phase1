import { bookingAffiliateUrl } from './ProductionConfig';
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
  lat: 6.8 + index * 0.035,
  lng: 79.8 + index * 0.041,
  images: [`poi-${item[0]}-1`, `poi-${item[0]}-2`, `poi-${item[0]}-3`],
  tags: [item[4], item[2], 'Sri Lanka'],
}));

const hotelAreas = ['Sigiriya', 'Kandy', 'Galle', 'Mirissa', 'Ella', 'Colombo', 'Nuwara Eliya', 'Yala', 'Trincomalee', 'Jaffna'];

export const hotels: HotelRecord[] = Array.from({ length: 50 }, (_, index) => {
  const area = hotelAreas[index % hotelAreas.length];
  const poi = pois.find((entry) => entry.area === area) || pois[index % pois.length];
  const price = 28 + ((index * 11) % 140);
  return {
    id: `hotel-${String(index + 1).padStart(2, '0')}`,
    name: `${area} Royal Stay ${index + 1}`,
    area,
    nearestPoiIds: [poi.id],
    nightlyPriceUsd: price,
    rating: Number((4.1 + ((index % 9) * 0.1)).toFixed(1)),
    bookingUrl: bookingAffiliateUrl(`${area} Sri Lanka`),
    images: [`hotel-${index + 1}-1`, `hotel-${index + 1}-2`, `hotel-${index + 1}-3`],
  };
});

export const vehicles: VehicleRecord[] = Array.from({ length: 20 }, (_, index) => {
  const types: VehicleRecord['type'][] = ['car', 'suv', 'van', 'luxury'];
  const type = types[index % types.length];
  const names = ['Toyota Prius', 'Honda Vezel', 'Toyota Hiace', 'Toyota Land Cruiser', 'Suzuki Wagon R', 'Toyota Axio', 'Nissan Caravan', 'Mercedes Vito'];
  return {
    id: `vehicle-${String(index + 1).padStart(2, '0')}`,
    name: `${names[index % names.length]} ${index + 1}`,
    type,
    seats: type === 'van' ? 12 : type === 'luxury' ? 7 : 4 + (index % 2),
    pricePerDayLkr: 12000 + index * 2500,
    images: [`vehicle-${index + 1}-1`, `vehicle-${index + 1}-2`, `vehicle-${index + 1}-3`],
    features: ['AC', 'Insurance', index % 2 === 0 ? 'Driver available' : 'Self drive', 'Airport pickup'],
  };
});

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
