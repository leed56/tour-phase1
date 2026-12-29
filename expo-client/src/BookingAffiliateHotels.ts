import { bookingAffiliateUrl } from './ProductionConfig';

export type AffiliateHotel = {
  id: string;
  name: string;
  city: string;
  rating: number;
  image: string;
  affiliateUrl: string;
};

export const affiliateHotels: AffiliateHotel[] = [
  {
    id: 'shangri-la-colombo',
    name: 'Shangri-La Colombo',
    city: 'Colombo',
    rating: 4.9,
    image: 'booking-hotel-colombo',
    affiliateUrl: bookingAffiliateUrl('Shangri-La Colombo Sri Lanka'),
  },
  {
    id: 'heritance-kandalama',
    name: 'Heritance Kandalama',
    city: 'Dambulla',
    rating: 4.8,
    image: 'booking-hotel-kandalama',
    affiliateUrl: bookingAffiliateUrl('Heritance Kandalama Dambulla Sri Lanka'),
  },
  {
    id: 'cape-weligama',
    name: 'Cape Weligama',
    city: 'Weligama',
    rating: 4.8,
    image: 'booking-hotel-weligama',
    affiliateUrl: bookingAffiliateUrl('Cape Weligama Sri Lanka'),
  },
];

export function featuredAffiliateHotels() {
  return affiliateHotels.slice(0, 3);
}
