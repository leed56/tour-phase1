import type { ImageSourcePropType } from 'react-native';

export type HomeEditorialPick = {
  id: string;
  poiId?: string;
  kicker: string;
  title: string;
  subtitle: string;
  tag: string;
  image: ImageSourcePropType;
  screen: 'destinations' | 'vehicles' | 'itinerary' | 'map';
};

const sigiriya = require('../assets/home/sigiriya.png');
const mirissa = require('../assets/home/mirissa.png');
const ella = require('../assets/home/ella.png');
const yala = require('../assets/pois/yala-national-park/cover.jpg');
const vehicleRentals = require('../assets/home/vehicle-rentals.png');

/** Static editorial rail — structured for future Firebase CMS sync. */
export const homeEditorialPicks: HomeEditorialPick[] = [
  {
    id: 'edit-sigiriya',
    poiId: 'sigiriya-rock',
    kicker: 'Curated by Royal Concierge',
    title: 'Sigiriya sunrise route',
    subtitle: 'Private guide · boutique stay · chauffeur timing',
    tag: 'Heritage season',
    image: sigiriya,
    screen: 'destinations',
  },
  {
    id: 'edit-mirissa',
    poiId: 'mirissa-beach',
    kicker: 'South coast edit',
    title: 'Mirissa golden hour',
    subtitle: 'Beach villas · whale season · sunset transfers',
    tag: 'Coastal picks',
    image: mirissa,
    screen: 'destinations',
  },
  {
    id: 'edit-yala',
    poiId: 'yala-national-park',
    kicker: 'Wildlife luxury',
    title: 'Yala safari window',
    subtitle: 'Private jeep · camp dinner · quote-ready route',
    tag: 'Safari season',
    image: yala,
    screen: 'map',
  },
  {
    id: 'edit-chauffeur',
    kicker: 'Fleet spotlight',
    title: 'Chauffeur SUV for hill country',
    subtitle: 'Ella · tea country · flexible luggage',
    tag: 'Royal fleet',
    image: vehicleRentals,
    screen: 'vehicles',
  },
  {
    id: 'edit-ella',
    poiId: 'ella-nine-arch',
    kicker: 'Tea country mood',
    title: 'Nine Arch mist mornings',
    subtitle: 'Train timing · mist viewpoints · slow luxury',
    tag: 'Hill country',
    image: ella,
    screen: 'destinations',
  },
];

export function getSeasonalHomeLabel(date = new Date()): string {
  const month = date.getMonth();
  if (month >= 11 || month <= 3) return 'Peak south-coast & wildlife season';
  if (month >= 4 && month <= 8) return 'East coast & cultural triangle season';
  return 'Shoulder season — flexible boutique routing';
}

export function getMemberHomeCopy(subStatus: 'free' | 'royal', name: string) {
  const first = name.split(' ')[0] || 'Traveler';
  if (subStatus === 'royal') {
    return {
      eyebrow: 'ROYAL MEMBER',
      title: `${first}, your concierge, secret POIs and unlimited AI are unlocked.`,
      cta: 'Open My Trips',
    };
  }
  return {
    eyebrow: 'FREE DISCOVERY PLAN',
    title: `${first}, explore verified POIs free — upgrade for unlimited AI & secret locations.`,
    cta: 'See Royal benefits',
  };
}
