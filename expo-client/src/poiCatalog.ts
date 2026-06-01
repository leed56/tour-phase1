export type POICategory = 'Heritage' | 'Beach' | 'Hill Country' | 'Wildlife' | 'Adventure' | 'Religious' | 'Food' | 'Shopping';

export type PremiumPOI = {
  id: string;
  title: string;
  category: POICategory;
  location: string;
  district: string;
  subtitle: string;
  bestTime: string;
  duration: string;
  luxuryTag: string;
  familyFriendly: boolean;
  rating: string;
  isSecret?: boolean;
};

export const poiCategories: POICategory[] = ['Heritage', 'Beach', 'Hill Country', 'Wildlife', 'Adventure', 'Religious', 'Food', 'Shopping'];

export const categoryImages: Record<POICategory, string> = {
  Heritage: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop',
  Beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop',
  'Hill Country': 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1200&auto=format&fit=crop',
  Wildlife: 'https://images.unsplash.com/photo-1549366021-9f761d040a94?q=80&w=1200&auto=format&fit=crop',
  Adventure: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop',
  Religious: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop',
  Food: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
  Shopping: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=1200&auto=format&fit=crop',
};

export const premiumPOIs: PremiumPOI[] = [
  { id: 'sigiriya-rock', title: 'Sigiriya Rock Fortress', category: 'Heritage', location: 'Sigiriya', district: 'Matale', subtitle: 'UNESCO fortress, frescoes and royal gardens', bestTime: 'Sunrise', duration: '3-4 hrs', luxuryTag: 'Private heritage guide', familyFriendly: true, rating: '4.9' },
  { id: 'galle-fort', title: 'Galle Fort', category: 'Heritage', location: 'Galle', district: 'Galle', subtitle: 'Colonial fort, boutique lanes and ocean walls', bestTime: 'Evening', duration: '2-3 hrs', luxuryTag: 'Boutique walk', familyFriendly: true, rating: '4.9' },
  { id: 'dambulla-cave', title: 'Dambulla Cave Temple', category: 'Heritage', location: 'Dambulla', district: 'Matale', subtitle: 'Ancient cave murals and Buddha statues', bestTime: 'Morning', duration: '1-2 hrs', luxuryTag: 'Cultural route stop', familyFriendly: true, rating: '4.8' },
  { id: 'polonnaruwa', title: 'Polonnaruwa Ancient City', category: 'Heritage', location: 'Polonnaruwa', district: 'Polonnaruwa', subtitle: 'Royal ruins, temples and stone sculptures', bestTime: 'Morning', duration: '3-4 hrs', luxuryTag: 'Private cycling tour', familyFriendly: true, rating: '4.8' },
  { id: 'anuradhapura', title: 'Anuradhapura Sacred City', category: 'Heritage', location: 'Anuradhapura', district: 'Anuradhapura', subtitle: 'Ancient stupas and royal history', bestTime: 'Morning', duration: '4-5 hrs', luxuryTag: 'Sacred city guide', familyFriendly: true, rating: '4.8' },
  { id: 'ritigala', title: 'Ritigala Monastery', category: 'Heritage', location: 'Ritigala', district: 'Anuradhapura', subtitle: 'Forest monastery and archaeological trail', bestTime: 'Morning', duration: '2-3 hrs', luxuryTag: 'Quiet heritage escape', familyFriendly: true, rating: '4.7', isSecret: true },
  { id: 'diyaluma-upper', title: 'Upper Diyaluma Secret Pools', category: 'Adventure', location: 'Koslanda', district: 'Badulla', subtitle: 'Hidden natural infinity pools above the falls', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Exclusive nature hike', familyFriendly: false, rating: '4.9', isSecret: true },

  { id: 'bentota', title: 'Bentota Beach', category: 'Beach', location: 'Bentota', district: 'Galle', subtitle: 'Golden beach, villas and watersports', bestTime: 'Evening', duration: 'Half day', luxuryTag: 'Beach villa access', familyFriendly: true, rating: '4.8' },
  { id: 'mirissa', title: 'Mirissa Beach', category: 'Beach', location: 'Mirissa', district: 'Matara', subtitle: 'Whale watching and relaxed coast', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Private whale tour', familyFriendly: true, rating: '4.8' },
  { id: 'secret-beach-mirissa', title: 'Secret Beach Mirissa', category: 'Beach', location: 'Mirissa', district: 'Matara', subtitle: 'Hidden cove with pristine sands and calm waters', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Private beach access', familyFriendly: true, rating: '4.8', isSecret: true },
  { id: 'unawatuna', title: 'Unawatuna Beach', category: 'Beach', location: 'Unawatuna', district: 'Galle', subtitle: 'Calm beach, cafes and family swimming', bestTime: 'Evening', duration: 'Half day', luxuryTag: 'Family beach stop', familyFriendly: true, rating: '4.7' },
  { id: 'arugam-bay', title: 'Arugam Bay', category: 'Beach', location: 'Arugam Bay', district: 'Ampara', subtitle: 'Surf culture and east coast vibes', bestTime: 'Morning', duration: 'Full day', luxuryTag: 'Surf concierge', familyFriendly: false, rating: '4.7' },
  { id: 'pasikuda', title: 'Pasikuda Beach', category: 'Beach', location: 'Pasikuda', district: 'Batticaloa', subtitle: 'Shallow calm bay and resorts', bestTime: 'Evening', duration: 'Half day', luxuryTag: 'Resort coastline', familyFriendly: true, rating: '4.8' },
  { id: 'hikkaduwa', title: 'Hikkaduwa Coral Beach', category: 'Beach', location: 'Hikkaduwa', district: 'Galle', subtitle: 'Coral reef, turtles and coast cafes', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Marine stop', familyFriendly: true, rating: '4.6' },

  { id: 'ella', title: 'Ella Viewpoint', category: 'Hill Country', location: 'Ella', district: 'Badulla', subtitle: 'Mountain views, cafes and scenic trails', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Mountain villa route', familyFriendly: true, rating: '4.9' },
  { id: 'nine-arch', title: 'Nine Arch Bridge', category: 'Hill Country', location: 'Ella', district: 'Badulla', subtitle: 'Iconic railway bridge and photo stop', bestTime: 'Before 9 AM', duration: '1 hr', luxuryTag: 'Photo concierge', familyFriendly: true, rating: '4.8' },
  { id: 'nuwara-eliya', title: 'Nuwara Eliya Tea Country', category: 'Hill Country', location: 'Nuwara Eliya', district: 'Nuwara Eliya', subtitle: 'Tea estates, cool weather and colonial charm', bestTime: 'Morning', duration: 'Full day', luxuryTag: 'Tea bungalow stay', familyFriendly: true, rating: '4.8' },
  { id: 'horton-plains', title: 'Horton Plains', category: 'Hill Country', location: 'Ohiya', district: 'Nuwara Eliya', subtitle: "World's End viewpoint and grasslands", bestTime: 'Early morning', duration: '4-5 hrs', luxuryTag: 'Nature trail escort', familyFriendly: false, rating: '4.8' },
  { id: 'adams-peak', title: "Adam's Peak", category: 'Hill Country', location: 'Nallathanniya', district: 'Ratnapura', subtitle: 'Sacred mountain sunrise climb', bestTime: 'Night climb', duration: '6-8 hrs', luxuryTag: 'Pilgrim route support', familyFriendly: false, rating: '4.7' },
  { id: 'liptons-seat', title: "Lipton's Seat", category: 'Hill Country', location: 'Haputale', district: 'Badulla', subtitle: 'Tea estate panorama and sunrise viewpoint', bestTime: 'Sunrise', duration: '2 hrs', luxuryTag: 'Tea country drive', familyFriendly: true, rating: '4.7' },

  { id: 'secret-elephant-gathering', title: 'Secret Elephant Gathering', category: 'Wildlife', location: 'Minneriya', district: 'Polonnaruwa', subtitle: 'Exclusive private safari route to witness hundreds of elephants', bestTime: 'Evening', duration: '3-4 hrs', luxuryTag: 'Private 4x4 access', familyFriendly: true, rating: '4.9', isSecret: true },
  { id: 'yala', title: 'Yala National Park', category: 'Wildlife', location: 'Yala', district: 'Hambantota', subtitle: 'Leopard safari and luxury camps', bestTime: 'Morning safari', duration: 'Half day', luxuryTag: 'Private safari jeep', familyFriendly: true, rating: '4.9' },
  { id: 'udawalawe', title: 'Udawalawe National Park', category: 'Wildlife', location: 'Udawalawe', district: 'Ratnapura', subtitle: 'Elephants and family-friendly safari', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Elephant safari', familyFriendly: true, rating: '4.8' },
  { id: 'wilpattu', title: 'Wilpattu National Park', category: 'Wildlife', location: 'Wilpattu', district: 'Puttalam', subtitle: 'Quiet safari, lakes and leopard territory', bestTime: 'Morning', duration: 'Full day', luxuryTag: 'Remote safari', familyFriendly: true, rating: '4.7' },
  { id: 'minneriya', title: 'Minneriya Elephant Gathering', category: 'Wildlife', location: 'Minneriya', district: 'Polonnaruwa', subtitle: 'Seasonal elephant gathering', bestTime: 'Afternoon', duration: 'Half day', luxuryTag: 'Elephant viewing', familyFriendly: true, rating: '4.8' },
  { id: 'sinharaja', title: 'Sinharaja Rainforest', category: 'Wildlife', location: 'Sinharaja', district: 'Ratnapura', subtitle: 'UNESCO rainforest and birdlife', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Nature specialist', familyFriendly: false, rating: '4.7' },
  { id: 'pinnawala', title: 'Pinnawala Elephant Area', category: 'Wildlife', location: 'Pinnawala', district: 'Kegalle', subtitle: 'Elephant viewing and family stop', bestTime: 'Morning', duration: '2 hrs', luxuryTag: 'Family route stop', familyFriendly: true, rating: '4.4' },

  { id: 'kitulgala-rafting', title: 'Kitulgala Rafting', category: 'Adventure', location: 'Kitulgala', district: 'Kegalle', subtitle: 'White water rafting and rainforest fun', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Adventure escort', familyFriendly: false, rating: '4.7' },
  { id: 'mirissa-whale', title: 'Mirissa Whale Watching', category: 'Adventure', location: 'Mirissa', district: 'Matara', subtitle: 'Blue whale watching by boat', bestTime: 'Early morning', duration: '4 hrs', luxuryTag: 'Private boat option', familyFriendly: true, rating: '4.6' },
  { id: 'hot-air-balloon', title: 'Hot Air Ballooning', category: 'Adventure', location: 'Dambulla', district: 'Matale', subtitle: 'Aerial sunrise over cultural triangle', bestTime: 'Sunrise', duration: '2 hrs', luxuryTag: 'Luxury aerial view', familyFriendly: true, rating: '4.8' },
  { id: 'little-adams-peak', title: "Little Adam's Peak", category: 'Adventure', location: 'Ella', district: 'Badulla', subtitle: 'Soft hike and scenic ridge views', bestTime: 'Morning', duration: '2 hrs', luxuryTag: 'Soft adventure', familyFriendly: true, rating: '4.8' },
  { id: 'arugam-surf', title: 'Arugam Bay Surfing', category: 'Adventure', location: 'Arugam Bay', district: 'Ampara', subtitle: 'Surf lessons and beach culture', bestTime: 'Morning', duration: 'Half day', luxuryTag: 'Surf coach', familyFriendly: false, rating: '4.7' },
  { id: 'madhu-river', title: 'Madu River Safari', category: 'Adventure', location: 'Balapitiya', district: 'Galle', subtitle: 'Mangrove boat safari and island stops', bestTime: 'Morning', duration: '2 hrs', luxuryTag: 'Private boat', familyFriendly: true, rating: '4.6' },

  { id: 'tooth-relic', title: 'Temple of the Tooth', category: 'Religious', location: 'Kandy', district: 'Kandy', subtitle: 'Sacred Buddhist temple and rituals', bestTime: 'Morning or evening', duration: '1-2 hrs', luxuryTag: 'Sacred guide', familyFriendly: true, rating: '4.9' },
  { id: 'kataragama', title: 'Kataragama Sacred City', category: 'Religious', location: 'Kataragama', district: 'Monaragala', subtitle: 'Multi-faith pilgrimage town', bestTime: 'Evening', duration: '2 hrs', luxuryTag: 'Spiritual route', familyFriendly: true, rating: '4.7' },
  { id: 'kelaniya', title: 'Kelaniya Temple', category: 'Religious', location: 'Kelaniya', district: 'Colombo', subtitle: 'Historic temple near Colombo', bestTime: 'Morning', duration: '1 hr', luxuryTag: 'Colombo sacred stop', familyFriendly: true, rating: '4.7' },
  { id: 'red-mosque', title: 'Jami Ul-Alfar Mosque', category: 'Religious', location: 'Pettah', district: 'Colombo', subtitle: 'Iconic red mosque architecture', bestTime: 'Daytime', duration: '30 mins', luxuryTag: 'City heritage stop', familyFriendly: true, rating: '4.6' },
  { id: 'madhu-church', title: 'Madhu Church', category: 'Religious', location: 'Madhu', district: 'Mannar', subtitle: 'Historic Catholic pilgrimage site', bestTime: 'Morning', duration: '1-2 hrs', luxuryTag: 'Pilgrim route', familyFriendly: true, rating: '4.7' },
  { id: 'seetha-amman', title: 'Seetha Amman Temple', category: 'Religious', location: 'Nuwara Eliya', district: 'Nuwara Eliya', subtitle: 'Ramayana-linked temple near tea country', bestTime: 'Morning', duration: '45 mins', luxuryTag: 'Ramayana trail', familyFriendly: true, rating: '4.5' },

  { id: 'colombo-street-food', title: 'Colombo Street Food', category: 'Food', location: 'Colombo', district: 'Colombo', subtitle: 'Kottu, hoppers and local snacks', bestTime: 'Evening', duration: '2 hrs', luxuryTag: 'Curated food walk', familyFriendly: true, rating: '4.7' },
  { id: 'galle-cafes', title: 'Galle Fort Cafes', category: 'Food', location: 'Galle Fort', district: 'Galle', subtitle: 'Boutique cafes and seafood dining', bestTime: 'Evening', duration: '2 hrs', luxuryTag: 'Boutique dining', familyFriendly: true, rating: '4.8' },
  { id: 'tea-tasting', title: 'Tea Tasting Experience', category: 'Food', location: 'Nuwara Eliya', district: 'Nuwara Eliya', subtitle: 'Factory tour and premium tea tasting', bestTime: 'Morning', duration: '1-2 hrs', luxuryTag: 'Private tea host', familyFriendly: true, rating: '4.8' },
  { id: 'negombo-seafood', title: 'Negombo Seafood Dinner', category: 'Food', location: 'Negombo', district: 'Gampaha', subtitle: 'Lagoon seafood and beach dining', bestTime: 'Evening', duration: '2 hrs', luxuryTag: 'Seafood table', familyFriendly: true, rating: '4.6' },
  { id: 'kandy-market', title: 'Kandy Local Market', category: 'Food', location: 'Kandy', district: 'Kandy', subtitle: 'Fruit, spices and local snacks', bestTime: 'Morning', duration: '1 hr', luxuryTag: 'Local guide', familyFriendly: true, rating: '4.5' },
  { id: 'jaffna-food', title: 'Jaffna Food Trail', category: 'Food', location: 'Jaffna', district: 'Jaffna', subtitle: 'Tamil cuisine, crab curry and local sweets', bestTime: 'Lunch', duration: '2 hrs', luxuryTag: 'Cultural food route', familyFriendly: true, rating: '4.8' },

  { id: 'one-galle-face', title: 'One Galle Face', category: 'Shopping', location: 'Colombo', district: 'Colombo', subtitle: 'Premium mall, dining and oceanfront', bestTime: 'Evening', duration: '2-3 hrs', luxuryTag: 'Luxury city stop', familyFriendly: true, rating: '4.7' },
  { id: 'pettah-market', title: 'Pettah Market', category: 'Shopping', location: 'Pettah', district: 'Colombo', subtitle: 'Busy local market and old Colombo', bestTime: 'Morning', duration: '1-2 hrs', luxuryTag: 'Guided local walk', familyFriendly: false, rating: '4.4' },
  { id: 'dutch-hospital', title: 'Dutch Hospital Precinct', category: 'Shopping', location: 'Colombo Fort', district: 'Colombo', subtitle: 'Dining, shopping and heritage courtyard', bestTime: 'Evening', duration: '2 hrs', luxuryTag: 'City dining stop', familyFriendly: true, rating: '4.6' },
  { id: 'gem-shops', title: 'Ratnapura Gem Shops', category: 'Shopping', location: 'Ratnapura', district: 'Ratnapura', subtitle: 'Gemstone buying and gem museum stops', bestTime: 'Daytime', duration: '2 hrs', luxuryTag: 'Gem specialist', familyFriendly: true, rating: '4.5' },
  { id: 'barefoot', title: 'Barefoot Colombo', category: 'Shopping', location: 'Colombo', district: 'Colombo', subtitle: 'Textiles, books, cafe and design gifts', bestTime: 'Daytime', duration: '1 hr', luxuryTag: 'Design shopping', familyFriendly: true, rating: '4.6' },
  { id: 'lakpahana', title: 'Lakpahana Handicrafts', category: 'Shopping', location: 'Colombo', district: 'Colombo', subtitle: 'Sri Lankan crafts and souvenirs', bestTime: 'Daytime', duration: '1 hr', luxuryTag: 'Curated souvenirs', familyFriendly: true, rating: '4.5' },
];
