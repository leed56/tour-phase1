import type { HotelRecord, PoiRecord } from './PoiHotelVehicleData';

export type RegionalTourKey =
  | 'southern'
  | 'eastern'
  | 'northern'
  | 'cultural'
  | 'hill-country'
  | 'wildlife';

export type RegionalTourDay = {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  stayArea: string;
};

export type RegionalTour = {
  id: string;
  region: RegionalTourKey;
  title: string;
  shortName: string;
  badge: string;
  subtitle: string;
  provinces: string[];
  areas: string[];
  bestSeason: string;
  duration: string;
  daysCount: number;
  startingCity: string;
  routeSummary: string;
  recommendedVehicle: string;
  highlights: string[];
  inclusions: string[];
  poiIds: string[];
  dayByDay: RegionalTourDay[];
  coverKey: 'mirissa' | 'galle' | 'sigiriya' | 'ella' | 'yala' | 'dambulla';
};

export const REGIONAL_FILTER_OPTIONS: { id: 'all' | RegionalTourKey; key: 'all' | RegionalTourKey; label: string }[] = [
  { id: 'all', key: 'all', label: 'All Regions' },
  { id: 'southern', key: 'southern', label: 'Southern' },
  { id: 'eastern', key: 'eastern', label: 'Eastern' },
  { id: 'northern', key: 'northern', label: 'Northern' },
  { id: 'cultural', key: 'cultural', label: 'Cultural' },
  { id: 'hill-country', key: 'hill-country', label: 'Hill Country' },
  { id: 'wildlife', key: 'wildlife', label: 'Wildlife' },
];

export const REGIONAL_TOURS: RegionalTour[] = [
  {
    id: 'tour-southern',
    region: 'southern',
    title: 'Southern Coast & Heritage Tour',
    shortName: 'Southern Tour',
    badge: 'SOUTH COAST · NOV – APR',
    subtitle: 'Golden beaches, Dutch colonial Galle Fort, whale watching in Mirissa, and luxury oceanfront villas.',
    provinces: ['Southern'],
    areas: ['Galle', 'Mirissa', 'Bentota', 'Hikkaduwa', 'Tangalle', 'Matara', 'Kosgoda', 'Yala'],
    bestSeason: 'November – April',
    duration: '5 Days · 4 Nights',
    daysCount: 5,
    startingCity: 'Colombo',
    routeSummary: 'Colombo → Bentota → Galle Fort → Mirissa → Tangalle',
    recommendedVehicle: 'Luxury Sedan or Executive SUV with private chauffeur',
    highlights: [
      'Sunset rampart walk inside UNESCO Galle Fort',
      'Private whale-watching & golden cove swim in Mirissa',
      'Bentota river safari & Kosgoda sea turtle conservation',
      'Boutique south-coast cliffside & beach villa stays',
    ],
    inclusions: [
      'Private English-speaking royal chauffeur-guide',
      'Handpicked 5-star & boutique coastal resorts',
      'Flexible daily pace with curated seafood & halal dining stops',
      'Airport VIP meet-and-greet & expressway transfers',
    ],
    poiIds: ['bentota-beach', 'kosgoda-turtle', 'hikkaduwa-beach', 'galle-fort', 'unawatuna-beach', 'mirissa-beach', 'matara-fort', 'tangalle-beach'],
    dayByDay: [
      {
        day: 1,
        title: 'Colombo Arrival → Bentota River & Beach',
        morning: 'VIP airport pickup and scenic southern expressway drive to Bentota.',
        afternoon: 'Check into a coastal resort, Madu River mangrove boat ride, and Kosgoda turtle hatchery.',
        evening: 'Sunset cocktails and beachfront seafood dinner in Bentota.',
        stayArea: 'Bentota / Galle',
      },
      {
        day: 2,
        title: 'Hikkaduwa Reefs → UNESCO Galle Fort',
        morning: 'Relaxed coastal drive with coral reef viewing at Hikkaduwa.',
        afternoon: 'Guided heritage walk through Galle Fort, boutiques, lighthouse, and Dutch Hospital.',
        evening: 'Golden hour on Flag Rock Bastion followed by fine dining inside the fort.',
        stayArea: 'Galle',
      },
      {
        day: 3,
        title: 'Unawatuna Cove → Mirissa Bay',
        morning: 'Morning swim at Unawatuna & Jungle Beach, then transfer to Mirissa.',
        afternoon: 'Coconut Tree Hill viewpoints, stilt fishermen photo stop, and beach club leisure.',
        evening: 'Fresh grilled catch by the bay under lantern light.',
        stayArea: 'Mirissa',
      },
      {
        day: 4,
        title: 'Mirissa Whale Watching → Tangalle Cliffs',
        morning: 'Early private-deck blue whale & dolphin cruise off Mirissa.',
        afternoon: 'Drive east past Matara Fort to secluded turquoise coves in Tangalle.',
        evening: 'Quiet luxury resort spa & cliffside dinner.',
        stayArea: 'Tangalle / Mirissa',
      },
      {
        day: 5,
        title: 'South Coast Leisure → Departure',
        morning: 'Unrushed beachfront breakfast and optional spice garden stop.',
        afternoon: 'Expressway transfer back to Colombo or Bandaranaike International Airport.',
        evening: 'Departure or optional Colombo city night.',
        stayArea: 'Colombo',
      },
    ],
    coverKey: 'mirissa',
  },
  {
    id: 'tour-eastern',
    region: 'eastern',
    title: 'Eastern Coast & Pristine Bays Tour',
    shortName: 'Eastern Tour',
    badge: 'EAST COAST · MAY – SEP',
    subtitle: 'Crystal-clear Trincomalee lagoons, Pigeon Island reefs, calm Pasikuda shallows, and Arugam Bay surf.',
    provinces: ['Eastern'],
    areas: ['Trincomalee', 'Batticaloa', 'Arugam Bay'],
    bestSeason: 'May – September',
    duration: '5 Days · 4 Nights',
    daysCount: 5,
    startingCity: 'Colombo',
    routeSummary: 'Colombo → Trincomalee → Pigeon Island → Pasikuda → Arugam Bay',
    recommendedVehicle: 'Executive SUV or Luxury Van for comfortable cross-island highway travel',
    highlights: [
      'Snorkeling coral reefs & reef sharks at Pigeon Island Marine Park',
      'Calm turquoise waters of Nilaveli & Pasikuda Bay',
      'Clifftop heritage & harbour panoramas in Trincomalee',
      'Laid-back sunset lagoon safari & surf vibe in Arugam Bay',
    ],
    inclusions: [
      'Dedicated long-distance chauffeur & air-conditioned SUV/Van',
      'Curated East Coast beachfront resorts & boutique lodges',
      'Pigeon Island boat & marine park coordination',
      'Halal-friendly & coastal seafood dining recommendations',
    ],
    poiIds: ['trincomalee-beach', 'nilaveli-beach', 'pigeon-island', 'pasikuda-beach', 'arugam-bay'],
    dayByDay: [
      {
        day: 1,
        title: 'Scenic Transfer to Trincomalee & Nilaveli',
        morning: 'Depart Colombo with a relaxed mid-island refreshment stop.',
        afternoon: 'Arrive on the powdery white sands of Nilaveli Beach.',
        evening: 'Oceanfront dinner overlooking the calm Indian Ocean.',
        stayArea: 'Trincomalee',
      },
      {
        day: 2,
        title: 'Pigeon Island National Park & Harbour Heritage',
        morning: 'Private speedboat to Pigeon Island for coral reef snorkeling.',
        afternoon: 'Explore Trincomalee natural harbour, Fort Frederick, and clifftop viewpoints.',
        evening: 'Fresh east-coast crab & lagoon seafood dinner.',
        stayArea: 'Trincomalee',
      },
      {
        day: 3,
        title: 'Trincomalee → Pasikuda Bay',
        morning: 'Coastal drive south to Pasikuda, famous for its shallow reef-protected bay.',
        afternoon: 'Effortless swimming, paddleboarding, and beachfront cabana relaxation.',
        evening: 'Starlight beach dining at a luxury Pasikuda resort.',
        stayArea: 'Pasikuda / Trincomalee',
      },
      {
        day: 4,
        title: 'Pasikuda → Arugam Bay Lagoon & Surf',
        morning: 'Drive down the scenic eastern coast to Arugam Bay.',
        afternoon: 'Optional beginner surf lesson or Pottuvil Lagoon wildlife boat safari.',
        evening: 'Sunset over Main Point and relaxed coastal café dining.',
        stayArea: 'Arugam Bay',
      },
      {
        day: 5,
        title: 'East Coast Sunrise → Return / Ella Connection',
        morning: 'Early ocean sunrise walk and slow breakfast.',
        afternoon: 'Transfer toward Ella hill country or return to Colombo.',
        evening: 'Evening arrival at next destination or airport.',
        stayArea: 'Colombo / Ella',
      },
    ],
    coverKey: 'galle',
  },
  {
    id: 'tour-northern',
    region: 'northern',
    title: 'Northern Heritage & Islands Tour',
    shortName: 'Northern Tour',
    badge: 'NORTHERN · FEB – SEP',
    subtitle: 'Vibrant Tamil culture in Jaffna, grand Nallur Temple, Dutch Jaffna Fort, wild Delft ponies, and Mannar Island.',
    provinces: ['Northern'],
    areas: ['Jaffna', 'Mannar'],
    bestSeason: 'February – September',
    duration: '4 Days · 3 Nights',
    daysCount: 4,
    startingCity: 'Colombo',
    routeSummary: 'Colombo → Jaffna Fort → Nallur Temple → Delft Island → Mannar Island',
    recommendedVehicle: 'Luxury SUV or Private Van (optional domestic flight to Jaffna)',
    highlights: [
      'Sacred architecture & evening pooja at Nallur Kandaswamy Temple',
      'Historic star-shaped Jaffna Fort & lagoon causeways',
      'Island-hopping to Delft Island (wild horses & coral walls)',
      'Baobab trees, sandbars & migratory birds of Mannar Island',
    ],
    inclusions: [
      'Private chauffeur familiar with Northern peninsula routes',
      'Top Jaffna heritage hotels & boutique stays',
      'Authentic Jaffna crab curry & northern culinary curation',
      'Island ferry & local guide coordination',
    ],
    poiIds: ['jaffna-fort', 'nallur-temple', 'delft-island', 'mannar-island'],
    dayByDay: [
      {
        day: 1,
        title: 'Journey North to Jaffna Peninsula',
        morning: 'Depart Colombo (or Cultural Triangle) along the scenic A9 northern highway.',
        afternoon: 'Check in at your Jaffna hotel and stroll the historic Jaffna Public Library & Fort.',
        evening: 'Signature Jaffna culinary dinner featuring traditional northern spices.',
        stayArea: 'Jaffna',
      },
      {
        day: 2,
        title: 'Nallur Temple, Lagoon Causeways & Point Pedro',
        morning: 'Visit iconic Nallur Kandaswamy Temple and bustling local palmyrah markets.',
        afternoon: 'Drive across turquoise causeways to northern beaches and coastal villages.',
        evening: 'Sunset along the Jaffna lagoon and traditional northern thali dinner.',
        stayArea: 'Jaffna',
      },
      {
        day: 3,
        title: 'Delft Island Adventure',
        morning: 'Morning boat crossing to remote Delft Island.',
        afternoon: 'Explore coral stone walls, ancient baobab tree, Dutch ruins, and wild ponies.',
        evening: 'Return to Jaffna for a restful final evening.',
        stayArea: 'Jaffna',
      },
      {
        day: 4,
        title: 'Mannar Island & Return South',
        morning: 'Scenic west-coast detour to Mannar Island, Adam’s Bridge sandbars, and birdlife.',
        afternoon: 'Continue south toward Wilpattu / Anuradhapura or Colombo.',
        evening: 'Evening arrival at Colombo or Cultural Triangle hotel.',
        stayArea: 'Colombo',
      },
    ],
    coverKey: 'dambulla',
  },
  {
    id: 'tour-cultural',
    region: 'cultural',
    title: 'Cultural Triangle & Ancient Kingdoms',
    shortName: 'Cultural Triangle',
    badge: 'HERITAGE · YEAR-ROUND',
    subtitle: 'UNESCO rock citadels, sacred cave temples, royal ruins of Anuradhapura & Polonnaruwa, and secret Ritigala.',
    provinces: ['North Central', 'Central'],
    areas: ['Sigiriya', 'Dambulla', 'Anuradhapura', 'Polonnaruwa', 'Habarana'],
    bestSeason: 'Year-round (best Jan – Sep)',
    duration: '5 Days · 4 Nights',
    daysCount: 5,
    startingCity: 'Colombo',
    routeSummary: 'Colombo → Dambulla → Sigiriya → Polonnaruwa → Anuradhapura',
    recommendedVehicle: 'Executive SUV or Luxury Sedan with licensed heritage guide',
    highlights: [
      'Sunrise ascent of Sigiriya Rock Fortress & Pidurangala panorama',
      'Golden painted caves of UNESCO Dambulla Cave Temple',
      'Cycling past royal palaces & stone Buddhas in Polonnaruwa',
      'Sacred stupas of Anuradhapura & mystical Ritigala forest monastery',
    ],
    inclusions: [
      'Private chauffeur & archaeological heritage specialist options',
      'Eco-luxury jungle & lakefront resorts in Sigiriya/Habarana',
      'Early-morning climb scheduling to beat heat & crowds',
      'Optional Minneriya elephant gathering add-on',
    ],
    poiIds: ['sigiriya-rock', 'pidurangala-rock', 'dambulla-cave-temple', 'polonnaruwa-ruins', 'anuradhapura-sacred-city', 'mihintale', 'ritigala'],
    dayByDay: [
      {
        day: 1,
        title: 'Colombo → Dambulla Cave Temple → Sigiriya',
        morning: 'Private transfer into the heart of Sri Lanka’s Cultural Triangle.',
        afternoon: 'Explore the 2,000-year-old Dambulla Cave Temple complex.',
        evening: 'Check into a serene jungle resort overlooking Sigiriya.',
        stayArea: 'Sigiriya',
      },
      {
        day: 2,
        title: 'Sigiriya Rock Fortress & Pidurangala Sunset',
        morning: 'Early-morning climb of UNESCO Sigiriya Lion Rock before peak sun.',
        afternoon: 'Resort pool leisure, Ayurvedic spa, and village lakeside lunch.',
        evening: 'Optional sunset hike up Pidurangala Rock facing Sigiriya.',
        stayArea: 'Sigiriya',
      },
      {
        day: 3,
        title: 'Polonnaruwa Ancient City & Minneriya',
        morning: 'Guided tour of Polonnaruwa’s medieval royal quadrangle and Gal Vihara.',
        afternoon: 'Optional jeep safari in Minneriya National Park for wild elephants.',
        evening: 'Lakeside dinner under the stars.',
        stayArea: 'Sigiriya',
      },
      {
        day: 4,
        title: 'Anuradhapura Sacred City & Mihintale',
        morning: 'Explore the sacred Bodhi Tree and colossal stupas of Anuradhapura.',
        afternoon: 'Visit mystical Ritigala forest ruins or sunset steps of Mihintale.',
        evening: 'Relaxed final evening in the Cultural Triangle.',
        stayArea: 'Sigiriya / Anuradhapura',
      },
      {
        day: 5,
        title: 'Cultural Triangle → Kandy or Colombo',
        morning: 'Leisurely breakfast amidst birdlife and forest mist.',
        afternoon: 'Continue south to Kandy Hill Country or return to Colombo.',
        evening: 'Arrival at next destination.',
        stayArea: 'Kandy / Colombo',
      },
    ],
    coverKey: 'sigiriya',
  },
  {
    id: 'tour-hill-country',
    region: 'hill-country',
    title: 'Hill Country & Emerald Tea Trails',
    shortName: 'Hill Country',
    badge: 'HIGHLANDS · DEC – APR',
    subtitle: 'Sacred Kandy, misty Nuwara Eliya tea bungalows, World’s End cliffs, scenic highland train, and Ella ridges.',
    provinces: ['Central', 'Uva'],
    areas: ['Kandy', 'Nuwara Eliya', 'Ella', 'Hatton', 'Matale', 'Knuckles', 'Gampola'],
    bestSeason: 'December – April',
    duration: '5 Days · 4 Nights',
    daysCount: 5,
    startingCity: 'Colombo',
    routeSummary: 'Colombo → Kandy → Nuwara Eliya → Scenic Train → Ella',
    recommendedVehicle: 'Mountain-ready Executive SUV with experienced highland chauffeur',
    highlights: [
      'Sacred Temple of the Tooth & Royal Botanical Gardens in Kandy',
      'Colonial tea estate tasting & Horton Plains World’s End hike',
      'First-class scenic mountain train ride into Ella',
      'Nine Arch Bridge, Little Adam’s Peak & Ravana Falls',
    ],
    inclusions: [
      'Experienced highland chauffeur for winding mountain roads',
      'Heritage tea bungalows & boutique mountain-view villas',
      'Scenic train ticket assistance & luggage transfer by chauffeur',
      'Curated private tea-factory & waterfall stops',
    ],
    poiIds: ['temple-tooth', 'peradeniya-gardens', 'ambuluwawa', 'nuwara-eliya-lake', 'horton-plains', 'ella-nine-arch', 'little-adams-peak', 'ravana-falls', 'knuckles-range', 'meemure'],
    dayByDay: [
      {
        day: 1,
        title: 'Colombo → Royal Kandy & Peradeniya',
        morning: 'Scenic climb into the hill capital of Kandy.',
        afternoon: 'Stroll Peradeniya Royal Botanical Gardens and Kandy Lake.',
        evening: 'Evening ceremony at the Sacred Temple of the Tooth.',
        stayArea: 'Kandy',
      },
      {
        day: 2,
        title: 'Kandy → Tea Plantations → Nuwara Eliya',
        morning: 'Wind through emerald tea hills with a private Ceylon tea tasting.',
        afternoon: 'Visit Gregory Lake and colonial-era Nuwara Eliya town.',
        evening: 'Fireside dinner in a classic highland tea bungalow.',
        stayArea: 'Nuwara Eliya',
      },
      {
        day: 3,
        title: 'Horton Plains National Park',
        morning: 'Early-morning cloud-forest walk to World’s End & Baker’s Falls.',
        afternoon: 'Afternoon high tea overlooking misty valleys.',
        evening: 'Relaxed mountain evening.',
        stayArea: 'Nuwara Eliya',
      },
      {
        day: 4,
        title: 'Scenic Highland Train → Ella',
        morning: 'Board the iconic hill-country train while your chauffeur transfers luggage.',
        afternoon: 'Photo stop at Nine Arch Bridge and easy sunset hike to Little Adam’s Peak.',
        evening: 'Mountain-view dining in Ella.',
        stayArea: 'Ella',
      },
      {
        day: 5,
        title: 'Ravana Falls → South Coast or Colombo',
        morning: 'Stop at Ravana Falls before descending from the highlands.',
        afternoon: 'Connect seamlessly to Yala Safari, South Coast beaches, or Colombo.',
        evening: 'Evening arrival.',
        stayArea: 'Yala / Colombo',
      },
    ],
    coverKey: 'ella',
  },
  {
    id: 'tour-wildlife',
    region: 'wildlife',
    title: 'Wildlife Safari & Rainforest Expedition',
    shortName: 'Wildlife Safari',
    badge: 'SAFARI · YEAR-ROUND',
    subtitle: 'Leopard tracking in Yala, wild elephant herds in Udawalawe & Minneriya, and UNESCO Sinharaja rainforest.',
    provinces: ['Southern', 'Sabaragamuwa', 'North Central'],
    areas: ['Yala', 'Udawalawe', 'Hambantota', 'Ratnapura', 'Habarana', 'Anuradhapura'],
    bestSeason: 'Year-round (peak Feb – Jul & Nov – Apr)',
    duration: '5 Days · 4 Nights',
    daysCount: 5,
    startingCity: 'Colombo',
    routeSummary: 'Colombo → Sinharaja Rainforest → Udawalawe → Yala National Park → Bundala',
    recommendedVehicle: 'Private SUV transfer + dedicated 4x4 open-top safari jeeps with tracker',
    highlights: [
      'Private dawn & dusk leopard-tracking safaris in Yala National Park',
      'Guaranteed close-up wild elephant sightings in Udawalawe',
      'Guided naturalist walk in UNESCO Sinharaja Rainforest',
      'Luxury glamping tented camps & wetland birding at Bundala',
    ],
    inclusions: [
      'Private 4x4 safari jeeps with senior wildlife tracker',
      'Luxury tented safari lodges & rainforest eco-retreats',
      'National park entry coordination & picnic breakfast hampers',
      'Comfortable inter-park SUV chauffeur transfers',
    ],
    poiIds: ['sinharaja', 'udawalawe-park', 'yala-national-park', 'bundala-park', 'minneriya-park', 'wilpattu-park', 'pinnawala'],
    dayByDay: [
      {
        day: 1,
        title: 'Colombo → Sinharaja Rainforest Retreat',
        morning: 'Depart south-east into Sri Lanka’s lowland wet-zone canopy.',
        afternoon: 'Check into an eco-luxury rainforest lodge surrounded by endemic birdlife.',
        evening: 'Guided twilight nature walk & farm-to-table dinner.',
        stayArea: 'Sinharaja / Ratnapura',
      },
      {
        day: 2,
        title: 'Sinharaja Naturalist Trek → Udawalawe',
        morning: 'Half-day guided rainforest trek spotting endemic birds and waterfalls.',
        afternoon: 'Transfer to Udawalawe and check into a boutique safari lodge.',
        evening: 'Sunset view over Udawalawe reservoir.',
        stayArea: 'Udawalawe',
      },
      {
        day: 3,
        title: 'Udawalawe Elephant Safari → Yala',
        morning: 'Dawn 4x4 jeep safari through Udawalawe’s open grasslands & elephant herds.',
        afternoon: 'Scenic drive to Yala buffer zone; check into a luxury tented camp.',
        evening: 'Lantern-lit bush dinner around the campfire.',
        stayArea: 'Yala',
      },
      {
        day: 4,
        title: 'Full Yala Leopard & Wildlife Safaris',
        morning: 'Early-morning private 4x4 safari seeking Sri Lankan leopards & sloth bears.',
        afternoon: 'Rest at camp, then golden-hour afternoon game drive or Bundala wetlands.',
        evening: 'Final safari camp dinner under clear southern skies.',
        stayArea: 'Yala',
      },
      {
        day: 5,
        title: 'Safari Finale → South Coast or Colombo',
        morning: 'Relaxed bush breakfast and checkout.',
        afternoon: 'Transfer to Mirissa/Galle beaches or expressway return to Colombo.',
        evening: 'Departure or beach extension.',
        stayArea: 'Colombo / Mirissa',
      },
    ],
    coverKey: 'yala',
  },
];

export function getRegionalTourById(id: string): RegionalTour | undefined {
  return REGIONAL_TOURS.find((tour) => tour.id === id);
}

const FRENCH_TOUR_OVERRIDES: Record<
  RegionalTourKey,
  Partial<Pick<RegionalTour, 'title' | 'shortName' | 'badge' | 'subtitle' | 'bestSeason' | 'duration' | 'routeSummary' | 'recommendedVehicle' | 'highlights' | 'inclusions'>>
> = {
  southern: {
    title: 'Circuit Côte Sud et Patrimoine',
    shortName: 'Circuit Sud',
    badge: 'CÔTE SUD · NOV – AVR',
    subtitle: 'Plages dorées, Fort colonial de Galle, observation des baleines à Mirissa et villas de luxe face à l’océan.',
    bestSeason: 'Novembre – Avril',
    duration: '5 jours · 4 nuits',
    routeSummary: 'Colombo → Bentota → Fort de Galle → Mirissa → Tangalle',
    recommendedVehicle: 'Berline de luxe ou SUV exécutif avec chauffeur privé',
    highlights: [
      'Promenade au coucher du soleil sur les remparts du Fort de Galle (UNESCO)',
      'Croisière privée d’observation des baleines et baignade à Mirissa',
      'Safari fluvial à Bentota et centre de protection des tortues à Kosgoda',
      'Séjours en villas boutique et hôtels de charme sur la côte Sud',
    ],
    inclusions: [
      'Chauffeur-guide privé francophone/anglophone dédié',
      'Hôtels 5 étoiles et resorts boutique sélectionnés',
      'Rythme flexible avec adresses gastronomiques et fruits de mer',
      'Accueil VIP à l’aéroport et transferts par autoroute',
    ],
  },
  eastern: {
    title: 'Circuit Côte Est et Baies Préservées',
    shortName: 'Circuit Est',
    badge: 'CÔTE EST · MAI – SEP',
    subtitle: 'Lagons limpides de Trincomalee, récifs de Pigeon Island, eaux calmes de Pasikuda et surf à Arugam Bay.',
    bestSeason: 'Mai – Septembre',
    duration: '5 jours · 4 nuits',
    routeSummary: 'Colombo → Trincomalee → Pigeon Island → Pasikuda → Arugam Bay',
    recommendedVehicle: 'SUV exécutif ou van de luxe pour traverser l’île en tout confort',
    highlights: [
      'Snorkeling sur les récifs coralliens du parc marin de Pigeon Island',
      'Eaux turquoise calmes de Nilaveli et de la baie de Pasikuda',
      'Patrimoine en falaise et panoramas sur la baie de Trincomalee',
      'Ambiance surf et safari lagunaire au coucher du soleil à Arugam Bay',
    ],
    inclusions: [
      'Chauffeur longue distance dédié en SUV ou van climatisé',
      'Resorts balnéaires et lodges boutique sélectionnés sur la côte Est',
      'Organisation bateau et accès au parc marin de Pigeon Island',
      'Recommandations de tables côtières et options sur mesure',
    ],
  },
  northern: {
    title: 'Circuit Patrimoine du Nord et Îles de Jaffna',
    shortName: 'Circuit Nord',
    badge: 'NORD · FÉV – SEP',
    subtitle: 'Culture tamoule vibrante, fort de Jaffna, temple de Nallur, poneys sauvages de Delft et île de Mannar.',
    bestSeason: 'Février – Septembre',
    duration: '4 jours · 3 nuits',
    routeSummary: 'Colombo → Anuradhapura → Jaffna → Île de Delft → Mannar',
    recommendedVehicle: 'SUV exécutif privé ou van de luxe (vol intérieur en option)',
    highlights: [
      'Temple Nallur Kandaswamy, fort historique et bibliothèque de Jaffna',
      'Traversée vers l’île de Delft, ses murs de corail et poneys sauvages',
      'Gastronomie du Nord, fruits de mer et marchés authentiques',
      'Routes lagunaires paisibles et littoral préservé de Point Pedro',
    ],
    inclusions: [
      'Chauffeur-guide privé connaissant parfaitement le Nord',
      'Séjours en hôtels boutique sélectionnés à Jaffna',
      'Coordination des traversées en bateau vers Delft',
      'Transferts privés climatisés tout au long du circuit',
    ],
  },
  cultural: {
    title: 'Circuit Triangle Culturel et Royaumes Anciens',
    shortName: 'Triangle Culturel',
    badge: 'PATRIMOINE · TOUTE L’ANNÉE',
    subtitle: 'Rocher du Lion à Sigiriya, temples troglodytes de Dambulla, Polonnaruwa et sanctuaires UNESCO.',
    bestSeason: 'Toute l’année',
    duration: '4 jours · 3 nuits',
    routeSummary: 'Colombo → Dambulla → Sigiriya → Polonnaruwa → Kandy',
    recommendedVehicle: 'Berline de luxe ou SUV exécutif avec guide privé',
    highlights: [
      'Ascension matinale du rocher de Sigiriya et jardins royaux',
      'Grottes dorées de Dambulla et vestiges anciens de Polonnaruwa',
      'Safari éléphants dans le parc national de Minneriya',
      'Lodges nature et retraites de luxe au cœur de la jungle',
    ],
    inclusions: [
      'Chauffeur privé et accompagnement culturel sur mesure',
      'Hôtels boutique et lodges nature 5 étoiles',
      'Horaires optimisés pour éviter la chaleur et l’affluence',
      'Transferts privés depuis et vers Colombo',
    ],
  },
  'hill-country': {
    title: 'Circuit Hautes Terres et Plantations de Thé',
    shortName: 'Hautes Terres',
    badge: 'MONTAGNES · JAN – AVR & JUL – AOÛ',
    subtitle: 'Kandy, plantations de thé de Nuwara Eliya, train panoramique mythique et pont aux Neuf Arches à Ella.',
    bestSeason: 'Janvier – Avril et Juillet – Août',
    duration: '4 jours · 3 nuits',
    routeSummary: 'Kandy → Nuwara Eliya → Train panoramique → Ella → Haputale',
    recommendedVehicle: 'SUV exécutif de montagne avec transfert séparé des bagages',
    highlights: [
      'Temple de la Dent à Kandy et jardins botaniques royaux',
      'Dégustation de thé de Ceylan en bungalow colonial à Nuwara Eliya',
      'Trajet en train panoramique à travers les montagnes vers Ella',
      'Pont aux Neuf Arches et coucher de soleil à Little Adam’s Peak',
    ],
    inclusions: [
      'Chauffeur habitué aux routes de montagne avec transfert bagages',
      'Bungalows de thé et hôtels boutique panoramiques',
      'Assistance réservation pour le train panoramique',
      'Rythme doux adapté aux panoramas et pauses photos',
    ],
  },
  wildlife: {
    title: 'Circuit Safaris et Faune Sauvage',
    shortName: 'Circuit Safari',
    badge: 'SAFARIS · DÉC – JUL',
    subtitle: 'Léopards de Yala, éléphants d’Udawalawe, forêt tropicale de Sinharaja et lodges safari d’exception.',
    bestSeason: 'Décembre – Juillet',
    duration: '4 jours · 3 nuits',
    routeSummary: 'Colombo → Udawalawe → Yala → Côte Sud',
    recommendedVehicle: 'SUV privé pour les transferts + Jeep 4×4 dédiée dans les parcs',
    highlights: [
      'Safaris privés à l’aube dans le parc national de Yala',
      'Rencontre avec les troupeaux d’éléphants à Udawalawe',
      'Lodges de luxe en lisière de parc et dîners sous les étoiles',
      'Extension balnéaire facile vers Mirissa ou Tangalle',
    ],
    inclusions: [
      'Transferts en véhicule privé climatisé avec chauffeur',
      'Jeeps safari privées avec pisteur expérimenté',
      'Lodges safari haut de gamme sélectionnés',
      'Horaires matinaux et fin d’après-midi optimisés pour la faune',
    ],
  },
};

export function localizeRegionalTour(tour: RegionalTour, language: string): RegionalTour {
  if (language !== 'fr') return tour;
  const override = FRENCH_TOUR_OVERRIDES[tour.region];
  return override ? { ...tour, ...override } : tour;
}

export function getRegionalTourByKey(key: RegionalTourKey): RegionalTour | undefined {
  return REGIONAL_TOURS.find((tour) => tour.region === key);
}

export function getRegionForPoi(poi: PoiRecord): RegionalTourKey {
  if (poi.province === 'Eastern') return 'eastern';
  if (poi.province === 'Northern') return 'northern';
  if (poi.category === 'wildlife') return 'wildlife';
  if (poi.province === 'Southern') return 'southern';
  if (poi.province === 'North Central') return 'cultural';
  if (poi.province === 'Uva') return 'hill-country';
  if (['sigiriya-rock', 'pidurangala-rock', 'dambulla-cave-temple'].includes(poi.id)) return 'cultural';
  if (poi.province === 'Central') return 'hill-country';
  if (poi.id === 'sinharaja') return 'wildlife';
  return 'southern';
}

export function poiMatchesRegion(poi: PoiRecord, region: 'all' | RegionalTourKey): boolean {
  if (region === 'all') return true;
  const tour = getRegionalTourByKey(region);
  if (tour && tour.poiIds.includes(poi.id)) return true;
  return getRegionForPoi(poi) === region;
}

export function getHotelsForRegion(region: RegionalTourKey, allHotels: HotelRecord[], allPois: PoiRecord[]): HotelRecord[] {
  const tour = getRegionalTourByKey(region);
  if (!tour) return [];
  const regionPoiIds = new Set(allPois.filter((p) => poiMatchesRegion(p, region)).map((p) => p.id));
  const areaSet = new Set(tour.areas.map((a) => a.toLowerCase()));
  return allHotels.filter(
    (hotel) =>
      areaSet.has(hotel.area.toLowerCase()) ||
      hotel.nearestPoiIds.some((poiId) => regionPoiIds.has(poiId)),
  );
}
