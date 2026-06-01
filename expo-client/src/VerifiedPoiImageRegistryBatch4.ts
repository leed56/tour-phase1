import type { VerifiedPoiImageAsset } from './VerifiedPoiImageRegistry';

// Keys here MUST match the exact POI IDs from PoiHotelVehicleData.ts poiSeed array.
// POIs already covered by local assets in base/batch2/batch3:
//   sigiriya-rock, temple-tooth, galle-fort (base)
//   mirissa-beach, ella-nine-arch, yala-national-park (batch2)
//   dambulla-cave-temple, pidurangala-rock, little-adams-peak (batch3)
//
// This batch covers ALL remaining 41 POIs from the data file.

function u(id: string, w = 800, q = 80) {
  return { uri: `https://images.unsplash.com/photo-${id}?w=${w}&q=${q}` } as any;
}

export const verifiedPoiImageRegistryBatch4: Record<string, VerifiedPoiImageAsset[]> = {
  // --- Central Province ---
  'peradeniya-gardens': [
    { key: 'peradeniya-gardens-cover', label: 'Peradeniya Botanical Gardens', source: { uri: 'https://plus.unsplash.com/premium_photo-1678693022621-0c7ded9d40a1?w=800&q=80' } as any },
    { key: 'peradeniya-gardens-gallery-1', label: 'Royal Botanic Gardens', source: { uri: 'https://images.unsplash.com/photo-1746931736015-9cbb975edc14?w=800&q=80' } as any },
    { key: 'peradeniya-gardens-gallery-2', label: 'Gardens walkway', source: { uri: 'https://images.unsplash.com/photo-1651349776781-7a8cf162a494?w=800&q=80' } as any },
  ],
  'nuwara-eliya-lake': [
    { key: 'nuwara-eliya-lake-cover', label: 'Gregory Lake', source: { uri: 'https://plus.unsplash.com/premium_photo-1712736395822-362ce937ee75?w=800&q=80' } as any },
    { key: 'nuwara-eliya-lake-gallery-1', label: 'Nuwara Eliya hills', source: { uri: 'https://images.unsplash.com/photo-1619974643633-12acfdcedd16?w=800&q=80' } as any },
    { key: 'nuwara-eliya-lake-gallery-2', label: 'Gregory Lake shore', source: { uri: 'https://images.unsplash.com/photo-1708338914870-797de586672d?w=800&q=80' } as any },
  ],
  'horton-plains': [
    { key: 'horton-plains-cover', label: 'Horton Plains', source: { uri: 'https://plus.unsplash.com/premium_photo-1684571969163-b11899b8723b?w=800&q=80' } as any },
    { key: 'horton-plains-gallery-1', label: 'Worlds End viewpoint', source: { uri: 'https://images.unsplash.com/photo-1610017810004-a6f3c531df34?w=800&q=80' } as any },
    { key: 'horton-plains-gallery-2', label: 'Plains landscape', source: { uri: 'https://images.unsplash.com/photo-1607378112100-4c6a10ec4d50?w=800&q=80' } as any },
  ],
  'knuckles-range': [
    { key: 'knuckles-range-cover', label: 'Knuckles Mountain Range', source: { uri: 'https://images.unsplash.com/photo-1656495783008-172d887b9530?w=800&q=80' } as any },
    { key: 'knuckles-range-gallery-1', label: 'Mountain trail', source: { uri: 'https://plus.unsplash.com/premium_photo-1687879693677-d04e793214a3?w=800&q=80' } as any },
    { key: 'knuckles-range-gallery-2', label: 'Cloud forest', source: { uri: 'https://plus.unsplash.com/premium_photo-1661955494685-3e49300391a2?w=800&q=80' } as any },
  ],
  'meemure': [
    { key: 'meemure-cover', label: 'Meemure Village', source: { uri: 'https://images.unsplash.com/photo-1571332681179-d62def9c7d89?w=800&q=80' } as any },
    { key: 'meemure-gallery-1', label: 'Village valley', source: { uri: 'https://images.unsplash.com/photo-1544015759-237f87d55ef3?w=800&q=80' } as any },
    { key: 'meemure-gallery-2', label: 'Rural landscape', source: { uri: 'https://images.unsplash.com/photo-1656495783008-172d887b9530?w=800&q=80' } as any },
  ],
  'ambuluwawa': [
    { key: 'ambuluwawa-cover', label: 'Ambuluwawa Tower', source: { uri: 'https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?w=800&q=80' } as any },
    { key: 'ambuluwawa-gallery-1', label: 'Spiral tower view', source: { uri: 'https://images.unsplash.com/photo-1731210719117-775cc636c8bc?w=800&q=80' } as any },
    { key: 'ambuluwawa-gallery-2', label: 'Panoramic views', source: { uri: 'https://images.unsplash.com/photo-1731210719054-1a3a1e3e4c3e?w=800&q=80' } as any },
  ],

  // --- Southern Province ---
  'unawatuna-beach': [
    { key: 'unawatuna-beach-cover', label: 'Unawatuna Beach', source: { uri: 'https://images.unsplash.com/photo-1734279135136-dcaca9fdffaf?w=800&q=80' } as any },
    { key: 'unawatuna-beach-gallery-1', label: 'Stilt fishing in Unawatuna', source: { uri: 'https://images.unsplash.com/photo-1734279135153-a33f74f2dc2e?w=800&q=80' } as any },
    { key: 'unawatuna-beach-gallery-2', label: 'Tropical shoreline', source: { uri: 'https://images.unsplash.com/photo-1734279135089-a3cb47fa52bf?w=800&q=80' } as any },
  ],
  'hikkaduwa-beach': [
    { key: 'hikkaduwa-beach-cover', label: 'Hikkaduwa Beach', source: { uri: 'https://plus.unsplash.com/premium_photo-1678693021752-032389ea27cd?w=800&q=80' } as any },
    { key: 'hikkaduwa-beach-gallery-1', label: 'Calm waters', source: { uri: 'https://images.unsplash.com/photo-1682368593766-1f788256c116?w=800&q=80' } as any },
    { key: 'hikkaduwa-beach-gallery-2', label: 'Beach sunset', source: { uri: 'https://images.unsplash.com/photo-1585863721866-36d8f9c0ff77?w=800&q=80' } as any },
  ],
  'bentota-beach': [
    { key: 'bentota-beach-cover', label: 'Bentota Beach', source: { uri: 'https://images.unsplash.com/photo-1708868065091-a6f0ac265dfa?w=800&q=80' } as any },
    { key: 'bentota-beach-gallery-1', label: 'Golden sands', source: { uri: 'https://images.unsplash.com/photo-1706257023817-851555857321?w=800&q=80' } as any },
    { key: 'bentota-beach-gallery-2', label: 'Sunset stroll', source: { uri: 'https://images.unsplash.com/photo-1706256840752-c9444038ac3b?w=800&q=80' } as any },
  ],
  'kosgoda-turtle': [
    { key: 'kosgoda-turtle-cover', label: 'Kosgoda Turtle Hatchery', source: { uri: 'https://images.unsplash.com/photo-1743613314177-fc7193605955?w=800&q=80' } as any },
    { key: 'kosgoda-turtle-gallery-1', label: 'Baby turtles', source: { uri: 'https://images.unsplash.com/photo-1743613315235-d7dba6bfb5f4?w=800&q=80' } as any },
    { key: 'kosgoda-turtle-gallery-2', label: 'Turtle sanctuary', source: { uri: 'https://images.unsplash.com/photo-1526352393350-d58abf5b6f4e?w=800&q=80' } as any },
  ],
  'matara-fort': [
    { key: 'matara-fort-cover', label: 'Dondra Head Lighthouse', source: { uri: 'https://images.unsplash.com/photo-1547818832-470a7998a99a?w=800&q=80' } as any },
    { key: 'matara-fort-gallery-1', label: 'Paravi Duwa Temple bridge', source: { uri: 'https://images.unsplash.com/photo-1607672996533-98ec2fb71625?w=800&q=80' } as any },
    { key: 'matara-fort-gallery-2', label: 'Matara coastal temple', source: { uri: 'https://images.unsplash.com/photo-1770021601481-146b884b1c62?w=800&q=80' } as any },
  ],
  'bundala-park': [
    { key: 'bundala-park-cover', label: 'Bundala Elephant Safari', source: { uri: 'https://images.unsplash.com/photo-1566650576880-6740b03eaad1?w=800&q=80' } as any },
    { key: 'bundala-park-gallery-1', label: 'Wild peacocks', source: { uri: 'https://images.unsplash.com/photo-1728475393815-8f5f4fa0ccaa?w=800&q=80' } as any },
    { key: 'bundala-park-gallery-2', label: 'Wetland elephants', source: { uri: 'https://images.unsplash.com/photo-1533484482814-3fe2d922be89?w=800&q=80' } as any },
  ],
  'tangalle-beach': [
    { key: 'tangalle-beach-cover', label: 'Tangalle Beach aerial', source: { uri: 'https://images.unsplash.com/photo-1711450470921-e055a47cd1d6?w=800&q=80' } as any },
    { key: 'tangalle-beach-gallery-1', label: 'Golden bay shoreline', source: { uri: 'https://images.unsplash.com/photo-1711450470946-87b7136e63ce?w=800&q=80' } as any },
    { key: 'tangalle-beach-gallery-2', label: 'Beach stroll', source: { uri: 'https://images.unsplash.com/photo-1627895456214-c9e9b1df5149?w=800&q=80' } as any },
  ],

  // --- Uva Province ---
  'ravana-falls': [
    { key: 'ravana-falls-cover', label: 'Ravana Falls cascade', source: { uri: 'https://images.unsplash.com/photo-1609681980718-340e7f4b11d7?w=800&q=80' } as any },
    { key: 'ravana-falls-gallery-1', label: 'Highland waterfall', source: { uri: 'https://images.unsplash.com/photo-1609515286252-3429567a66fd?w=800&q=80' } as any },
    { key: 'ravana-falls-gallery-2', label: 'Tropical forest cascade', source: { uri: 'https://plus.unsplash.com/premium_photo-1664360971620-fa24e4edb9c5?w=800&q=80' } as any },
  ],

  // --- Sabaragamuwa Province ---
  'adams-peak': [
    { key: 'adams-peak-cover', label: 'Sri Pada Adam\'s Peak summit', source: { uri: 'https://images.unsplash.com/photo-1566893298691-bfd8e0e62e10?w=800&q=80' } as any },
    { key: 'adams-peak-gallery-1', label: 'Highland mountain peaks', source: { uri: 'https://images.unsplash.com/photo-1656495783008-172d887b9530?w=800&q=80' } as any },
    { key: 'adams-peak-gallery-2', label: 'Sunrise peak view', source: { uri: 'https://images.unsplash.com/photo-1610017810004-a6f3c531df34?w=800&q=80' } as any },
  ],
  'pinnawala': [
    { key: 'pinnawala-cover', label: 'Pinnawala river elephant bath', source: { uri: 'https://images.unsplash.com/photo-1674567926019-b0388b4de9e1?w=800&q=80' } as any },
    { key: 'pinnawala-gallery-1', label: 'Pinnawala Elephant Orphanage', source: { uri: 'https://images.unsplash.com/photo-1533484482814-3fe2d922be89?w=800&q=80' } as any },
    { key: 'pinnawala-gallery-2', label: 'Herd of elephants bathing', source: { uri: 'https://images.unsplash.com/photo-1649690451824-7e8618ab8bb3?w=800&q=80' } as any },
  ],
  'udawalawe-park': [
    { key: 'udawalawe-park-cover', label: 'Udawalawe elephant safari', source: { uri: 'https://images.unsplash.com/photo-1581852017103-68ac65514cf7?w=800&q=80' } as any },
    { key: 'udawalawe-park-gallery-1', label: 'Elephants at waterhole', source: { uri: 'https://plus.unsplash.com/premium_photo-1661810056990-57be781caa2d?w=800&q=80' } as any },
    { key: 'udawalawe-park-gallery-2', label: 'Wild elephants gathering', source: { uri: 'https://images.unsplash.com/photo-1533484482814-3fe2d922be89?w=800&q=80' } as any },
  ],
  'sinharaja': [
    { key: 'sinharaja-cover', label: 'Sinharaja Lankagama Entrance', source: { uri: 'https://images.unsplash.com/photo-1703566324597-9aa71bbab450?w=800&q=80' } as any },
    { key: 'sinharaja-gallery-1', label: 'Brahmana Waterfall in Sinharaja', source: { uri: 'https://images.unsplash.com/photo-1703566567802-e1945c83f0cb?w=800&q=80' } as any },
    { key: 'sinharaja-gallery-2', label: 'Lush green rainforest canopy', source: { uri: 'https://plus.unsplash.com/premium_photo-1687525933572-e5d144fea470?w=800&q=80' } as any },
  ],
  'kithulgala': [
    { key: 'kithulgala-cover', label: 'Kitulgala rapid water rafting', source: { uri: 'https://images.unsplash.com/photo-1709754756130-d108ad5f4025?w=800&q=80' } as any },
    { key: 'kithulgala-gallery-1', label: 'Kitulgala white water rafting', source: { uri: 'https://images.unsplash.com/photo-1636482022093-7e385f69bbce?w=800&q=80' } as any },
    { key: 'kithulgala-gallery-2', label: 'Rushing forest river', source: { uri: 'https://images.unsplash.com/photo-1609681980718-340e7f4b11d7?w=800&q=80' } as any },
  ],
  'belihuloya': [
    { key: 'belihuloya-cover', label: 'Belihuloya forested hills road', source: { uri: 'https://images.unsplash.com/photo-1656314938753-04e10ebcbbc4?w=800&q=80' } as any },
    { key: 'belihuloya-gallery-1', label: 'Highland mountain peaks', source: { uri: 'https://images.unsplash.com/photo-1656495783008-172d887b9530?w=800&q=80' } as any },
    { key: 'belihuloya-gallery-2', label: 'Highland valley landscape', source: { uri: 'https://images.unsplash.com/photo-1610017810004-a6f3c531df34?w=800&q=80' } as any },
  ],

  // --- Western Province (Colombo) ---
  'colombo-galle-face': [
    { key: 'colombo-galle-face-cover', label: 'Galle Face Green street food', source: { uri: 'https://images.unsplash.com/photo-1687688207382-ef9c031f30ea?w=800&q=80' } as any },
    { key: 'colombo-galle-face-gallery-1', label: 'Galle Face Wade stalls', source: { uri: 'https://images.unsplash.com/photo-1687688203593-569726f743d3?w=800&q=80' } as any },
    { key: 'colombo-galle-face-gallery-2', label: 'Galle Face food street', source: { uri: 'https://images.unsplash.com/photo-1687688207156-6759c76bb589?w=800&q=80' } as any },
  ],
  'colombo-lotus-tower': [
    { key: 'colombo-lotus-tower-cover', label: 'Colombo Lotus Tower', source: { uri: 'https://images.unsplash.com/photo-1664256608032-3007263ab0d6?w=800&q=80' } as any },
    { key: 'colombo-lotus-tower-gallery-1', label: 'Lotus Tower skyline', source: { uri: 'https://images.unsplash.com/photo-1700805047443-ab0ba14e0ced?w=800&q=80' } as any },
    { key: 'colombo-lotus-tower-gallery-2', label: 'Lotus Tower view', source: { uri: 'https://images.unsplash.com/photo-1561426802-392f5b6290cf?w=800&q=80' } as any },
  ],
  'pettah-market': [
    { key: 'pettah-market-cover', label: 'Pettah street market bustle', source: { uri: 'https://images.unsplash.com/photo-1675910098897-2c23e1741fe7?w=800&q=80' } as any },
    { key: 'pettah-market-gallery-1', label: 'Fresh vegetable stall', source: { uri: 'https://images.unsplash.com/photo-1771013100796-25875bebb0bd?w=800&q=80' } as any },
    { key: 'pettah-market-gallery-2', label: 'Colombo street market food', source: { uri: 'https://images.unsplash.com/photo-1687688207382-ef9c031f30ea?w=800&q=80' } as any },
  ],
  'negombo-beach': [
    { key: 'negombo-beach-cover', label: 'Negombo catamaran beach boat', source: { uri: 'https://images.unsplash.com/photo-1734117426079-62d11be77570?w=800&q=80' } as any },
    { key: 'negombo-beach-gallery-1', label: 'Negombo sandy shoreline', source: { uri: 'https://images.unsplash.com/photo-1682091052512-18b00e81105c?w=800&q=80' } as any },
    { key: 'negombo-beach-gallery-2', label: 'Fisherman catamaran boat', source: { uri: 'https://images.unsplash.com/photo-1578395960268-50ad1f4d714f?w=800&q=80' } as any },
  ],

  // --- North Central Province ---
  'wilpattu-park': [
    { key: 'wilpattu-park-cover', label: 'Sri Lankan Leopard in Wilpattu', source: { uri: 'https://images.unsplash.com/photo-1627401099591-4772d63b86a4?w=800&q=80' } as any },
    { key: 'wilpattu-park-gallery-1', label: 'Leopard resting on log', source: { uri: 'https://images.unsplash.com/photo-1680967462466-aa9321bd5fce?w=800&q=80' } as any },
    { key: 'wilpattu-park-gallery-2', label: 'Wild leopard in jungle', source: { uri: 'https://images.unsplash.com/photo-1680967379888-25d4436bfa1f?w=800&q=80' } as any },
  ],
  'anuradhapura-sacred-city': [
    { key: 'anuradhapura-sacred-city-cover', label: 'Ruwanweli Maha Seya stupa', source: { uri: 'https://images.unsplash.com/photo-1663403766714-1b43bd155a17?w=800&q=80' } as any },
    { key: 'anuradhapura-sacred-city-gallery-1', label: 'Ruwanweli Maha Seya Anuradhapura', source: { uri: 'https://images.unsplash.com/photo-1663403764000-f927ff20fcbb?w=800&q=80' } as any },
    { key: 'anuradhapura-sacred-city-gallery-2', label: 'Sacred ruins park', source: { uri: 'https://images.unsplash.com/photo-1621393614326-2f9ed389ce02?w=800&q=80' } as any },
  ],
  'mihintale': [
    { key: 'mihintale-cover', label: 'Mihinthala Maha Seya Dagoba', source: { uri: 'https://images.unsplash.com/photo-1673002215821-fb32b4a8ba90?w=800&q=80' } as any },
    { key: 'mihintale-gallery-1', label: 'Ambasthala Seya Mihintale', source: { uri: 'https://images.unsplash.com/photo-1648517882187-2b4669f3aade?w=800&q=80' } as any },
    { key: 'mihintale-gallery-2', label: 'Mihinthala Maha Seya view', source: { uri: 'https://images.unsplash.com/photo-1673002216459-bbef4df240f5?w=800&q=80' } as any },
  ],
  'polonnaruwa-ruins': [
    { key: 'polonnaruwa-ruins-cover', label: 'Polonnaruwa Vatadage ruins', source: { uri: 'https://images.unsplash.com/photo-1566299589192-bdf059d4b0be?w=800&q=80' } as any },
    { key: 'polonnaruwa-ruins-gallery-1', label: 'Polonnaruwa Vatadage staircase', source: { uri: 'https://images.unsplash.com/photo-1709729519591-2fb2d25395df?w=800&q=80' } as any },
    { key: 'polonnaruwa-ruins-gallery-2', label: 'Gal Vihara Buddha statue', source: { uri: 'https://images.unsplash.com/photo-1593377685064-720da51f3634?w=800&q=80' } as any },
  ],
  'minneriya-park': [
    { key: 'minneriya-park-cover', label: 'Minneriya elephant gathering', source: { uri: 'https://images.unsplash.com/photo-1619183318129-cd95bc882275?w=800&q=80' } as any },
    { key: 'minneriya-park-gallery-1', label: 'Safari elephant in Minneriya', source: { uri: 'https://images.unsplash.com/photo-1566650576880-6740b03eaad1?w=800&q=80' } as any },
    { key: 'minneriya-park-gallery-2', label: 'Wild elephants gathering', source: { uri: 'https://images.unsplash.com/photo-1533484482814-3fe2d922be89?w=800&q=80' } as any },
  ],
  'ritigala': [
    { key: 'ritigala-cover', label: 'Ritigala dense forest entrance', source: { uri: 'https://images.unsplash.com/photo-1703566324597-9aa71bbab450?w=800&q=80' } as any },
    { key: 'ritigala-gallery-1', label: 'Ancient forest monastery ruins', source: { uri: 'https://images.unsplash.com/photo-1621393614326-2f9ed389ce02?w=800&q=80' } as any },
    { key: 'ritigala-gallery-2', label: 'Forest monastery trail', source: { uri: 'https://plus.unsplash.com/premium_photo-1687525933572-e5d144fea470?w=800&q=80' } as any },
  ],

  // --- Eastern Province ---
  'trincomalee-beach': [
    { key: 'trincomalee-beach-cover', label: 'Koneswaram Kovil cliff view', source: { uri: 'https://images.unsplash.com/photo-1693112118583-7006a44ea44e?w=800&q=80' } as any },
    { key: 'trincomalee-beach-gallery-1', label: 'Koneswaram Temple Trincomalee', source: { uri: 'https://images.unsplash.com/photo-1558446791-ac5fec3caddf?w=800&q=80' } as any },
    { key: 'trincomalee-beach-gallery-2', label: 'Trincomalee rocky shoreline', source: { uri: 'https://images.unsplash.com/photo-1650970366119-34cb82f8b4c1?w=800&q=80' } as any },
  ],
  'nilaveli-beach': [
    { key: 'nilaveli-beach-cover', label: 'Nilaveli Beach catamaran boat', source: { uri: 'https://images.unsplash.com/photo-1695090177375-0351b2314e3a?w=800&q=80' } as any },
    { key: 'nilaveli-beach-gallery-1', label: 'Pristine Nilaveli white sand', source: { uri: 'https://plus.unsplash.com/premium_photo-1691675469394-f843e044e340?w=800&q=80' } as any },
    { key: 'nilaveli-beach-gallery-2', label: 'Lagoon coastal bird', source: { uri: 'https://images.unsplash.com/photo-1695090177342-5db0d991d04f?w=800&q=80' } as any },
  ],
  'pigeon-island': [
    { key: 'pigeon-island-cover', label: 'Pigeon Island white shoreline', source: { uri: 'https://plus.unsplash.com/premium_photo-1691675469394-f843e044e340?w=800&q=80' } as any },
    { key: 'pigeon-island-gallery-1', label: 'Coral beach catamaran', source: { uri: 'https://images.unsplash.com/photo-1695090177375-0351b2314e3a?w=800&q=80' } as any },
    { key: 'pigeon-island-gallery-2', label: 'Pigeon Island blue lagoon', source: { uri: 'https://images.unsplash.com/photo-1711450470921-e055a47cd1d6?w=800&q=80' } as any },
  ],
  'arugam-bay': [
    { key: 'arugam-bay-cover', label: 'Arugam Bay surf beach', source: { uri: 'https://images.unsplash.com/photo-1619531103472-7cc0d6479b59?w=800&q=80' } as any },
    { key: 'arugam-bay-gallery-1', label: 'Surfboards on Arugam sand', source: { uri: 'https://images.unsplash.com/photo-1721076523747-5dbf1e0823e7?w=800&q=80' } as any },
    { key: 'arugam-bay-gallery-2', label: 'Aerial Arugam shore boats', source: { uri: 'https://images.unsplash.com/photo-1552055568-f8c4fb8c6320?w=800&q=80' } as any },
  ],
  'pasikuda-beach': [
    { key: 'pasikuda-beach-cover', label: 'Pasikuda shallow bay view', source: { uri: 'https://images.unsplash.com/photo-1596967829313-0fe1918d3358?w=800&q=80' } as any },
    { key: 'pasikuda-beach-gallery-1', label: 'Pristine calm shallow lagoon', source: { uri: 'https://plus.unsplash.com/premium_photo-1691675469394-f843e044e340?w=800&q=80' } as any },
    { key: 'pasikuda-beach-gallery-2', label: 'Aerial blue ocean bay', source: { uri: 'https://images.unsplash.com/photo-1711450470921-e055a47cd1d6?w=800&q=80' } as any },
  ],

  // --- Northern Province ---
  'jaffna-fort': [
    { key: 'jaffna-fort-cover', label: 'Historic Jaffna Fort ramparts', source: { uri: 'https://images.unsplash.com/photo-1591410448119-1b49cbb3b83e?w=800&q=80' } as any },
    { key: 'jaffna-fort-gallery-1', label: 'Nallur Kandaswamy Temple', source: { uri: 'https://images.unsplash.com/photo-1725773682183-f0c885081ce5?w=800&q=80' } as any },
    { key: 'jaffna-fort-gallery-2', label: 'Nallur Chariot festival procession', source: { uri: 'https://images.unsplash.com/photo-1731126658364-ac14223d311d?w=800&q=80' } as any },
  ],
  'nallur-temple': [
    { key: 'nallur-temple-cover', label: 'Nallur Kandaswamy Kovil', source: { uri: 'https://images.unsplash.com/photo-1725773682183-f0c885081ce5?w=800&q=80' } as any },
    { key: 'nallur-temple-gallery-1', label: 'Grand Nallur Ther festival', source: { uri: 'https://images.unsplash.com/photo-1731126658364-ac14223d311d?w=800&q=80' } as any },
    { key: 'nallur-temple-gallery-2', label: 'Cliffside Kovil view', source: { uri: 'https://images.unsplash.com/photo-1693112118583-7006a44ea44e?w=800&q=80' } as any },
  ],
  'delft-island': [
    { key: 'delft-island-cover', label: 'Wild horse on Delft plains', source: { uri: 'https://images.unsplash.com/photo-1553284965-5dd8352ff1bd?w=800&q=80' } as any },
    { key: 'delft-island-gallery-1', label: 'Feral horses on dry plains', source: { uri: 'https://images.unsplash.com/photo-1603989888581-3115416784fa?w=800&q=80' } as any },
    { key: 'delft-island-gallery-2', label: 'Remote northern coast palms', source: { uri: 'https://images.unsplash.com/photo-1649856092355-eee498b1d0f2?w=800&q=80' } as any },
  ],

  // --- North Western Province ---
  'kalpitiya': [
    { key: 'kalpitiya-cover', label: 'Kitesurfing in Kalpitiya', source: { uri: 'https://images.unsplash.com/photo-1545457901-c5b49875ca86?w=800&q=80' } as any },
    { key: 'kalpitiya-gallery-1', label: 'Kalpitiya lagoon boat', source: { uri: 'https://images.unsplash.com/photo-1689701692313-601c6e782f94?w=800&q=80' } as any },
    { key: 'kalpitiya-gallery-2', label: 'Kitesurfers on calm lagoon', source: { uri: 'https://images.unsplash.com/photo-1564499504739-bc4fc2ae8cba?w=800&q=80' } as any },
  ],
  'munneswaram': [
    { key: 'munneswaram-cover', label: 'Munneswaram Hindu Kovil', source: { uri: 'https://images.unsplash.com/photo-1602827446042-1a27727110ae?w=800&q=80' } as any },
    { key: 'munneswaram-gallery-1', label: 'Grand Nallur Gopuram Kovil', source: { uri: 'https://images.unsplash.com/photo-1725773682183-f0c885081ce5?w=800&q=80' } as any },
    { key: 'munneswaram-gallery-2', label: 'Sacred Koneswaram Kovil', source: { uri: 'https://images.unsplash.com/photo-1558446791-ac5fec3caddf?w=800&q=80' } as any },
  ],
  'mannar-island': [
    { key: 'mannar-island-cover', label: 'Historic Mannar Fort ruins', source: { uri: 'https://images.unsplash.com/photo-1609676002449-fcccf2e90f4f?w=800&q=80' } as any },
    { key: 'mannar-island-gallery-1', label: 'Mannar dry zone landscape', source: { uri: 'https://images.unsplash.com/photo-1635355781975-1d4e8eba8d96?w=800&q=80' } as any },
    { key: 'mannar-island-gallery-2', label: 'Talaimannar Adams Bridge pier', source: { uri: 'https://images.unsplash.com/photo-1743660236233-9ce45485dca7?w=800&q=80' } as any },
  ],
};
