import { bookingAffiliateUrl } from './ProductionConfig';

export type AffiliateHotel = {
  id: string;
  name: string;
  city: string;
  image: string;
  affiliateUrl: string;
};

/**
 * Curated Booking.com affiliate hotel shortcuts (AID 962717).
 * Synthetic numeric star ratings were intentionally removed so travelers
 * only see live ratings directly on the partner property page.
 */
export const affiliateHotels: AffiliateHotel[] = [
  {
    id: 'shangri-la-colombo',
    name: 'Shangri-La Colombo',
    city: 'Colombo',
    image: 'booking-hotel-colombo',
    affiliateUrl: bookingAffiliateUrl('Shangri-La Colombo Sri Lanka'),
  },
  {
    id: 'heritance-kandalama',
    name: 'Heritance Kandalama',
    city: 'Dambulla',
    image: 'booking-hotel-kandalama',
    affiliateUrl: bookingAffiliateUrl('Heritance Kandalama Dambulla Sri Lanka'),
  },
  {
    id: 'cape-weligama',
    name: 'Cape Weligama',
    city: 'Weligama',
    image: 'booking-hotel-weligama',
    affiliateUrl: bookingAffiliateUrl('Cape Weligama Sri Lanka'),
  },
];

export function featuredAffiliateHotels() {
  return affiliateHotels.slice(0, 3);
}
