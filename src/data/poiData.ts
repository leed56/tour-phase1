export interface POI {
  id: string;
  name: string;
  region: string;
  category: 'Heritage' | 'Beach' | 'Wildlife' | 'Hill Country' | 'City' | 'Religious' | 'Adventure' | 'Nature' | 'Shopping' | 'Food';
  rating: number;
  crowdLevel: 'Low' | 'Medium' | 'High';
  bestTime: string;
  image: string;
  imageCredit: string;
  shortDescription: string;
  tags: string[];
}

const img = (query: string) => `https://source.unsplash.com/900x1200/?${query},sri-lanka`;

export const premiumPOIs: POI[] = [
  { id: 'sigiriya-rock', name: 'Sigiriya Rock Fortress', region: 'Matale', category: 'Heritage', rating: 4.9, crowdLevel: 'High', bestTime: 'Early morning', image: img('sigiriya'), imageCredit: 'Curated travel image', shortDescription: 'Royal rock citadel with gardens, frescoes, and panoramic summit views.', tags: ['UNESCO', 'Luxury guide', 'Photography'] },
  { id: 'dambulla-cave', name: 'Dambulla Cave Temple', region: 'Dambulla', category: 'Religious', rating: 4.8, crowdLevel: 'Medium', bestTime: 'Morning', image: img('dambulla cave temple'), imageCredit: 'Curated travel image', shortDescription: 'Ancient cave shrine complex with murals and Buddha statues.', tags: ['Temple', 'Culture', 'Heritage'] },
  { id: 'tooth-temple', name: 'Temple of the Sacred Tooth', region: 'Kandy', category: 'Religious', rating: 4.8, crowdLevel: 'High', bestTime: 'Evening ceremony', image: img('temple of tooth kandy'), imageCredit: 'Curated travel image', shortDescription: 'Sacred Buddhist temple at the heart of Kandy city.', tags: ['Kandy', 'Temple', 'Culture'] },
  { id: 'galle-fort', name: 'Galle Fort', region: 'Galle', category: 'Heritage', rating: 4.9, crowdLevel: 'High', bestTime: 'Sunset', image: img('galle fort'), imageCredit: 'Curated travel image', shortDescription: 'Colonial coastal fort with boutique cafes, galleries, and sea views.', tags: ['UNESCO', 'Boutique', 'Walking'] },
  { id: 'yala-national-park', name: 'Yala National Park', region: 'Southern Province', category: 'Wildlife', rating: 4.8, crowdLevel: 'High', bestTime: 'Dawn safari', image: img('yala safari leopard'), imageCredit: 'Curated travel image', shortDescription: 'Premium safari destination known for leopards, elephants, and lagoons.', tags: ['Safari', 'Leopard', 'Wildlife'] },
  { id: 'ella-nine-arch', name: 'Nine Arch Bridge', region: 'Ella', category: 'Hill Country', rating: 4.7, crowdLevel: 'High', bestTime: 'Morning train time', image: img('nine arch bridge ella'), imageCredit: 'Curated travel image', shortDescription: 'Iconic railway bridge surrounded by tea country greenery.', tags: ['Train', 'Viewpoint', 'Photography'] },
  { id: 'little-adams-peak', name: 'Little Adam’s Peak', region: 'Ella', category: 'Adventure', rating: 4.7, crowdLevel: 'Medium', bestTime: 'Sunrise', image: img('little adams peak ella'), imageCredit: 'Curated travel image', shortDescription: 'Short scenic hike with sweeping mountain views.', tags: ['Hiking', 'Sunrise', 'Nature'] },
  { id: 'nuwara-eliya', name: 'Nuwara Eliya Tea Country', region: 'Central Highlands', category: 'Hill Country', rating: 4.7, crowdLevel: 'Medium', bestTime: 'Morning', image: img('nuwara eliya tea plantation'), imageCredit: 'Curated travel image', shortDescription: 'Cool-climate tea estates, colonial charm, and mountain scenery.', tags: ['Tea', 'Luxury stay', 'Cool climate'] },
  { id: 'mirissa-beach', name: 'Mirissa Beach', region: 'South Coast', category: 'Beach', rating: 4.7, crowdLevel: 'High', bestTime: 'Sunset', image: img('mirissa beach'), imageCredit: 'Curated travel image', shortDescription: 'Palm-lined beach popular for whale watching and relaxed luxury stays.', tags: ['Beach', 'Whales', 'Sunset'] },
  { id: 'unawatuna', name: 'Unawatuna Beach', region: 'Galle', category: 'Beach', rating: 4.6, crowdLevel: 'High', bestTime: 'Late afternoon', image: img('unawatuna beach'), imageCredit: 'Curated travel image', shortDescription: 'Lively beach bay with restaurants, villas, and calm swimming areas.', tags: ['Beach', 'Family', 'Dining'] },
  { id: 'bentota', name: 'Bentota River & Beach', region: 'Bentota', category: 'Beach', rating: 4.6, crowdLevel: 'Medium', bestTime: 'Morning', image: img('bentota beach river'), imageCredit: 'Curated travel image', shortDescription: 'Luxury resort coastline with river cruises and water sports.', tags: ['Resort', 'River', 'Water sports'] },
  { id: 'arugam-bay', name: 'Arugam Bay', region: 'Eastern Province', category: 'Beach', rating: 4.7, crowdLevel: 'Medium', bestTime: 'Surf season', image: img('arugam bay surf'), imageCredit: 'Curated travel image', shortDescription: 'Surf capital with laid-back coastal stays and beach cafes.', tags: ['Surf', 'Beach', 'East coast'] },
  { id: 'trincomalee', name: 'Trincomalee Coast', region: 'Eastern Province', category: 'Beach', rating: 4.7, crowdLevel: 'Medium', bestTime: 'May to September', image: img('trincomalee beach'), imageCredit: 'Curated travel image', shortDescription: 'Blue-water coastline with temples, beaches, and whale season.', tags: ['Beach', 'Whales', 'Temple'] },
  { id: 'nilaveli', name: 'Nilaveli Beach', region: 'Trincomalee', category: 'Beach', rating: 4.6, crowdLevel: 'Low', bestTime: 'Morning', image: img('nilaveli beach'), imageCredit: 'Curated travel image', shortDescription: 'Quiet soft-sand beach ideal for peaceful premium stays.', tags: ['Quiet', 'Family', 'Beach'] },
  { id: 'pigeon-island', name: 'Pigeon Island', region: 'Trincomalee', category: 'Nature', rating: 4.6, crowdLevel: 'Medium', bestTime: 'Morning', image: img('pigeon island sri lanka'), imageCredit: 'Curated travel image', shortDescription: 'Marine park known for snorkeling, coral, and reef fish.', tags: ['Snorkeling', 'Marine park', 'Nature'] },
  { id: 'udawalawe', name: 'Udawalawe National Park', region: 'Sabaragamuwa', category: 'Wildlife', rating: 4.7, crowdLevel: 'Medium', bestTime: 'Dawn safari', image: img('udawalawe elephants'), imageCredit: 'Curated travel image', shortDescription: 'Excellent elephant safari park with open landscapes.', tags: ['Elephants', 'Safari', 'Family'] },
  { id: 'minneriya', name: 'Minneriya National Park', region: 'North Central', category: 'Wildlife', rating: 4.6, crowdLevel: 'Medium', bestTime: 'Elephant gathering season', image: img('minneriya elephants'), imageCredit: 'Curated travel image', shortDescription: 'Famous for seasonal elephant gatherings near the reservoir.', tags: ['Elephants', 'Safari', 'Nature'] },
  { id: 'wilpattu', name: 'Wilpattu National Park', region: 'North Western', category: 'Wildlife', rating: 4.7, crowdLevel: 'Low', bestTime: 'Early morning', image: img('wilpattu national park'), imageCredit: 'Curated travel image', shortDescription: 'Large wilderness park with lakes, leopards, and quiet safaris.', tags: ['Leopard', 'Safari', 'Quiet'] },
  { id: 'sinharaja', name: 'Sinharaja Rainforest', region: 'Sabaragamuwa', category: 'Nature', rating: 4.7, crowdLevel: 'Low', bestTime: 'Morning', image: img('sinharaja rainforest'), imageCredit: 'Curated travel image', shortDescription: 'UNESCO rainforest rich in birds, biodiversity, and guided nature walks.', tags: ['UNESCO', 'Rainforest', 'Birding'] },
  { id: 'horton-plains', name: 'Horton Plains & World’s End', region: 'Central Highlands', category: 'Nature', rating: 4.8, crowdLevel: 'Medium', bestTime: 'Early morning', image: img('horton plains worlds end'), imageCredit: 'Curated travel image', shortDescription: 'Highland plateau hike with dramatic cliff viewpoint.', tags: ['Hiking', 'Viewpoint', 'Cool climate'] }
];
