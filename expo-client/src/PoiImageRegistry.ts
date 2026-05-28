import { poiImageRegistryBatch37 } from './PoiImageRegistryBatch37';
import { poiImageRegistryBatch40 } from './PoiImageRegistryBatch40';
import { poiImageRegistryBatch43 } from './PoiImageRegistryBatch43';
import { poiImageRegistryBatch46 } from './PoiImageRegistryBatch46';
import { poiImageRegistryBatch49 } from './PoiImageRegistryBatch49';

export type PoiImageAsset = {
  key: string;
  label: string;
  source: string;
};

export const basePoiImageRegistry: Record<string, PoiImageAsset[]> = {
  'sigiriya-rock': [
    { key: 'sigiriya-rock-hero', label: 'Sigiriya Lion Rock golden hour hero', source: 'assets/pois/sigiriya-rock/hero.png' },
    { key: 'sigiriya-rock-gardens', label: 'Sigiriya royal gardens and forest view', source: 'assets/pois/sigiriya-rock/gardens.png' },
    { key: 'sigiriya-rock-summit', label: 'Sigiriya summit panorama', source: 'assets/pois/sigiriya-rock/summit.png' },
  ],
  'pidurangala-rock': [
    { key: 'pidurangala-rock-sunrise', label: 'Pidurangala sunrise viewpoint', source: 'assets/pois/pidurangala-rock/sunrise.png' },
    { key: 'pidurangala-rock-trail', label: 'Pidurangala forest trail', source: 'assets/pois/pidurangala-rock/trail.png' },
    { key: 'pidurangala-rock-sigiriya-view', label: 'Sigiriya view from Pidurangala', source: 'assets/pois/pidurangala-rock/sigiriya-view.png' },
  ],
  'dambulla-cave-temple': [
    { key: 'dambulla-cave-temple-exterior', label: 'Dambulla Cave Temple exterior', source: 'assets/pois/dambulla-cave-temple/exterior.png' },
    { key: 'dambulla-cave-temple-cave', label: 'Dambulla painted cave interior', source: 'assets/pois/dambulla-cave-temple/cave.png' },
    { key: 'dambulla-cave-temple-statues', label: 'Dambulla Buddha statues', source: 'assets/pois/dambulla-cave-temple/statues.png' },
  ],
  'temple-tooth': [
    { key: 'temple-tooth-lake-view', label: 'Temple of the Tooth beside Kandy Lake', source: 'assets/pois/temple-tooth/lake-view.png' },
    { key: 'temple-tooth-entrance', label: 'Temple of the Tooth royal entrance', source: 'assets/pois/temple-tooth/entrance.png' },
    { key: 'temple-tooth-evening', label: 'Temple of the Tooth evening lights', source: 'assets/pois/temple-tooth/evening.png' },
  ],
  'peradeniya-gardens': [
    { key: 'peradeniya-gardens-palms', label: 'Peradeniya royal palm avenue', source: 'assets/pois/peradeniya-gardens/palms.png' },
    { key: 'peradeniya-gardens-orchids', label: 'Peradeniya orchid garden', source: 'assets/pois/peradeniya-gardens/orchids.png' },
    { key: 'peradeniya-gardens-river', label: 'Peradeniya garden river landscape', source: 'assets/pois/peradeniya-gardens/river.png' },
  ],
  'galle-fort': [
    { key: 'galle-fort-lighthouse', label: 'Galle Fort lighthouse ocean view', source: 'assets/pois/galle-fort/lighthouse.png' },
    { key: 'galle-fort-streets', label: 'Galle Fort colonial streets', source: 'assets/pois/galle-fort/streets.png' },
    { key: 'galle-fort-sunset', label: 'Galle Fort wall sunset', source: 'assets/pois/galle-fort/sunset.png' },
  ],
  'mirissa-beach': [
    { key: 'mirissa-beach-coconut-hill', label: 'Mirissa Coconut Tree Hill viewpoint', source: 'assets/pois/mirissa-beach/coconut-hill.png' },
    { key: 'mirissa-beach-bay', label: 'Mirissa turquoise beach bay', source: 'assets/pois/mirissa-beach/bay.png' },
    { key: 'mirissa-beach-sunset', label: 'Mirissa beach sunset', source: 'assets/pois/mirissa-beach/sunset.png' },
  ],
  'unawatuna-beach': [
    { key: 'unawatuna-beach-golden-sand', label: 'Unawatuna golden sand beach', source: 'assets/pois/unawatuna-beach/golden-sand.png' },
    { key: 'unawatuna-beach-jungle-beach', label: 'Unawatuna Jungle Beach cove', source: 'assets/pois/unawatuna-beach/jungle-beach.png' },
    { key: 'unawatuna-beach-palm-shore', label: 'Unawatuna palm shore', source: 'assets/pois/unawatuna-beach/palm-shore.png' },
  ],
  'hikkaduwa-beach': [
    { key: 'hikkaduwa-beach-coral', label: 'Hikkaduwa coral reef water', source: 'assets/pois/hikkaduwa-beach/coral.png' },
    { key: 'hikkaduwa-beach-surf', label: 'Hikkaduwa surf beach', source: 'assets/pois/hikkaduwa-beach/surf.png' },
    { key: 'hikkaduwa-beach-turtle', label: 'Hikkaduwa turtle beach', source: 'assets/pois/hikkaduwa-beach/turtle.png' },
  ],
  'yala-national-park': [
    { key: 'yala-national-park-leopard', label: 'Yala leopard safari scene', source: 'assets/pois/yala-national-park/leopard.png' },
    { key: 'yala-national-park-elephants', label: 'Yala elephants near waterhole', source: 'assets/pois/yala-national-park/elephants.png' },
    { key: 'yala-national-park-safari', label: 'Yala luxury jeep safari trail', source: 'assets/pois/yala-national-park/safari.png' },
  ],
  'ella-nine-arch': [
    { key: 'ella-nine-arch-train', label: 'Nine Arch Bridge with blue train', source: 'assets/pois/ella-nine-arch/train.png' },
    { key: 'ella-nine-arch-forest', label: 'Nine Arch Bridge forest view', source: 'assets/pois/ella-nine-arch/forest.png' },
    { key: 'ella-nine-arch-walkway', label: 'Nine Arch Bridge stone arches walkway', source: 'assets/pois/ella-nine-arch/walkway.png' },
  ],
  'little-adams-peak': [
    { key: 'little-adams-peak-sunrise', label: 'Little Adams Peak sunrise ridge', source: 'assets/pois/little-adams-peak/sunrise.png' },
    { key: 'little-adams-peak-trail', label: 'Little Adams Peak tea estate trail', source: 'assets/pois/little-adams-peak/trail.png' },
    { key: 'little-adams-peak-view', label: 'Little Adams Peak mountain panorama', source: 'assets/pois/little-adams-peak/view.png' },
  ],
  'ravana-falls': [
    { key: 'ravana-falls-cascade', label: 'Ravana Falls main cascade', source: 'assets/pois/ravana-falls/cascade.png' },
    { key: 'ravana-falls-forest', label: 'Ravana Falls tropical forest view', source: 'assets/pois/ravana-falls/forest.png' },
    { key: 'ravana-falls-pool', label: 'Ravana Falls lower rock pool', source: 'assets/pois/ravana-falls/pool.png' },
  ],
  'nuwara-eliya-lake': [
    { key: 'nuwara-eliya-lake-gregory', label: 'Gregory Lake scenic waterfront', source: 'assets/pois/nuwara-eliya-lake/gregory.png' },
    { key: 'nuwara-eliya-lake-boats', label: 'Gregory Lake boat rides', source: 'assets/pois/nuwara-eliya-lake/boats.png' },
    { key: 'nuwara-eliya-lake-hills', label: 'Gregory Lake misty hill view', source: 'assets/pois/nuwara-eliya-lake/hills.png' },
  ],
  'horton-plains': [
    { key: 'horton-plains-worlds-end', label: 'Horton Plains Worlds End viewpoint', source: 'assets/pois/horton-plains/worlds-end.png' },
    { key: 'horton-plains-grassland', label: 'Horton Plains highland grassland', source: 'assets/pois/horton-plains/grassland.png' },
    { key: 'horton-plains-bakers-falls', label: 'Horton Plains Bakers Falls', source: 'assets/pois/horton-plains/bakers-falls.png' },
  ],
  'adams-peak': [
    { key: 'adams-peak-stairway', label: 'Adams Peak sacred stairway lights', source: 'assets/pois/adams-peak/stairway.png' },
    { key: 'adams-peak-sunrise', label: 'Adams Peak summit sunrise', source: 'assets/pois/adams-peak/sunrise.png' },
    { key: 'adams-peak-pilgrimage', label: 'Adams Peak pilgrimage trail', source: 'assets/pois/adams-peak/pilgrimage.png' },
  ],
  'colombo-galle-face': [
    { key: 'colombo-galle-face-ocean', label: 'Galle Face Green ocean promenade', source: 'assets/pois/colombo-galle-face/ocean.png' },
    { key: 'colombo-galle-face-sunset', label: 'Galle Face Green sunset skyline', source: 'assets/pois/colombo-galle-face/sunset.png' },
    { key: 'colombo-galle-face-street-food', label: 'Galle Face Green street food evening', source: 'assets/pois/colombo-galle-face/street-food.png' },
  ],
  'colombo-lotus-tower': [
    { key: 'colombo-lotus-tower-skyline', label: 'Lotus Tower Colombo skyline', source: 'assets/pois/colombo-lotus-tower/skyline.png' },
    { key: 'colombo-lotus-tower-night', label: 'Lotus Tower night lights', source: 'assets/pois/colombo-lotus-tower/night.png' },
    { key: 'colombo-lotus-tower-viewdeck', label: 'Lotus Tower observation deck view', source: 'assets/pois/colombo-lotus-tower/viewdeck.png' },
  ],
  'pettah-market': [
    { key: 'pettah-market-streets', label: 'Pettah Market colorful street scene', source: 'assets/pois/pettah-market/streets.png' },
    { key: 'pettah-market-spices', label: 'Pettah Market spices and textiles', source: 'assets/pois/pettah-market/spices.png' },
    { key: 'pettah-market-evening', label: 'Pettah Market evening shopping', source: 'assets/pois/pettah-market/evening.png' },
  ],
  'negombo-beach': [
    { key: 'negombo-beach-lagoon', label: 'Negombo beach and lagoon', source: 'assets/pois/negombo-beach/lagoon.png' },
    { key: 'negombo-beach-fishing-boats', label: 'Negombo fishing boats on shore', source: 'assets/pois/negombo-beach/fishing-boats.png' },
    { key: 'negombo-beach-sunset', label: 'Negombo beach sunset', source: 'assets/pois/negombo-beach/sunset.png' },
  ],
  'wilpattu-park': [
    { key: 'wilpattu-park-lakes', label: 'Wilpattu villu lakes landscape', source: 'assets/pois/wilpattu-park/lakes.png' },
    { key: 'wilpattu-park-leopard', label: 'Wilpattu leopard safari', source: 'assets/pois/wilpattu-park/leopard.png' },
    { key: 'wilpattu-park-jeep', label: 'Wilpattu national park jeep trail', source: 'assets/pois/wilpattu-park/jeep.png' },
  ],
  'anuradhapura-sacred-city': [
    { key: 'anuradhapura-sacred-city-ruwanwelisaya', label: 'Anuradhapura Ruwanwelisaya stupa', source: 'assets/pois/anuradhapura-sacred-city/ruwanwelisaya.png' },
    { key: 'anuradhapura-sacred-city-bo-tree', label: 'Anuradhapura sacred Bodhi tree', source: 'assets/pois/anuradhapura-sacred-city/bo-tree.png' },
    { key: 'anuradhapura-sacred-city-moonstone', label: 'Anuradhapura ancient moonstone detail', source: 'assets/pois/anuradhapura-sacred-city/moonstone.png' },
  ],
  'mihintale': [
    { key: 'mihintale-stairs', label: 'Mihintale ancient stone stairway', source: 'assets/pois/mihintale/stairs.png' },
    { key: 'mihintale-stupa', label: 'Mihintale white stupa viewpoint', source: 'assets/pois/mihintale/stupa.png' },
    { key: 'mihintale-sunset', label: 'Mihintale sunset panorama', source: 'assets/pois/mihintale/sunset.png' },
  ],
  'polonnaruwa-ruins': [
    { key: 'polonnaruwa-ruins-gal-vihara', label: 'Polonnaruwa Gal Vihara Buddha statues', source: 'assets/pois/polonnaruwa-ruins/gal-vihara.png' },
    { key: 'polonnaruwa-ruins-royal-palace', label: 'Polonnaruwa royal palace ruins', source: 'assets/pois/polonnaruwa-ruins/royal-palace.png' },
    { key: 'polonnaruwa-ruins-vatadage', label: 'Polonnaruwa Vatadage circular relic house', source: 'assets/pois/polonnaruwa-ruins/vatadage.png' },
  ],
  'minneriya-park': [
    { key: 'minneriya-park-elephant-gathering', label: 'Minneriya elephant gathering', source: 'assets/pois/minneriya-park/elephant-gathering.png' },
    { key: 'minneriya-park-lake', label: 'Minneriya lake and grassland', source: 'assets/pois/minneriya-park/lake.png' },
    { key: 'minneriya-park-safari', label: 'Minneriya jeep safari trail', source: 'assets/pois/minneriya-park/safari.png' },
  ],
  'trincomalee-beach': [
    { key: 'trincomalee-beach-ocean', label: 'Trincomalee turquoise ocean beach', source: 'assets/pois/trincomalee-beach/ocean.png' },
    { key: 'trincomalee-beach-koneswaram', label: 'Trincomalee coast near Koneswaram', source: 'assets/pois/trincomalee-beach/koneswaram.png' },
    { key: 'trincomalee-beach-harbour', label: 'Trincomalee harbour coastline', source: 'assets/pois/trincomalee-beach/harbour.png' },
  ],
  'nilaveli-beach': [
    { key: 'nilaveli-beach-white-sand', label: 'Nilaveli white sand beach', source: 'assets/pois/nilaveli-beach/white-sand.png' },
    { key: 'nilaveli-beach-clear-water', label: 'Nilaveli clear blue water', source: 'assets/pois/nilaveli-beach/clear-water.png' },
    { key: 'nilaveli-beach-sunrise', label: 'Nilaveli beach sunrise', source: 'assets/pois/nilaveli-beach/sunrise.png' },
  ],
  'pigeon-island': [
    { key: 'pigeon-island-coral-reef', label: 'Pigeon Island coral reef snorkeling', source: 'assets/pois/pigeon-island/coral-reef.png' },
    { key: 'pigeon-island-tropical-beach', label: 'Pigeon Island tropical beach', source: 'assets/pois/pigeon-island/tropical-beach.png' },
    { key: 'pigeon-island-clear-water', label: 'Pigeon Island clear blue water', source: 'assets/pois/pigeon-island/clear-water.png' },
  ],
  'arugam-bay': [
    { key: 'arugam-bay-surf', label: 'Arugam Bay surf point', source: 'assets/pois/arugam-bay/surf.png' },
    { key: 'arugam-bay-beach', label: 'Arugam Bay golden beach', source: 'assets/pois/arugam-bay/beach.png' },
    { key: 'arugam-bay-sunset', label: 'Arugam Bay sunset coast', source: 'assets/pois/arugam-bay/sunset.png' },
  ],
  'pasikuda-beach': [
    { key: 'pasikuda-beach-shallow-bay', label: 'Pasikuda shallow turquoise bay', source: 'assets/pois/pasikuda-beach/shallow-bay.png' },
    { key: 'pasikuda-beach-resort-coast', label: 'Pasikuda resort coastline', source: 'assets/pois/pasikuda-beach/resort-coast.png' },
    { key: 'pasikuda-beach-sunrise', label: 'Pasikuda sunrise beach', source: 'assets/pois/pasikuda-beach/sunrise.png' },
  ],
  'jaffna-fort': [
    { key: 'jaffna-fort-ramparts', label: 'Jaffna Fort historic ramparts', source: 'assets/pois/jaffna-fort/ramparts.png' },
    { key: 'jaffna-fort-gateway', label: 'Jaffna Fort stone gateway', source: 'assets/pois/jaffna-fort/gateway.png' },
    { key: 'jaffna-fort-sunset', label: 'Jaffna Fort sunset view', source: 'assets/pois/jaffna-fort/sunset.png' },
  ],
  'nallur-temple': [
    { key: 'nallur-temple-gopuram', label: 'Nallur Kandaswamy Temple golden gopuram', source: 'assets/pois/nallur-temple/gopuram.png' },
    { key: 'nallur-temple-courtyard', label: 'Nallur temple courtyard', source: 'assets/pois/nallur-temple/courtyard.png' },
    { key: 'nallur-temple-festival', label: 'Nallur temple festival atmosphere', source: 'assets/pois/nallur-temple/festival.png' },
  ],
  'delft-island': [
    { key: 'delft-island-baobab', label: 'Delft Island ancient baobab tree', source: 'assets/pois/delft-island/baobab.png' },
    { key: 'delft-island-wild-horses', label: 'Delft Island wild horses', source: 'assets/pois/delft-island/wild-horses.png' },
    { key: 'delft-island-coral-walls', label: 'Delft Island coral stone walls', source: 'assets/pois/delft-island/coral-walls.png' },
  ],
  'mannar-island': [
    { key: 'mannar-island-baobab-tree', label: 'Mannar ancient baobab tree', source: 'assets/pois/mannar-island/baobab-tree.png' },
    { key: 'mannar-island-adams-bridge', label: 'Mannar Adam Bridge sandbanks', source: 'assets/pois/mannar-island/adams-bridge.png' },
    { key: 'mannar-island-coastal-road', label: 'Mannar coastal road and lagoons', source: 'assets/pois/mannar-island/coastal-road.png' },
  ],
  'kalpitiya': [
    { key: 'kalpitiya-lagoon-kitesurfing', label: 'Kalpitiya Lagoon kitesurfing', source: 'assets/pois/kalpitiya/kitesurfing.png' },
    { key: 'kalpitiya-lagoon-dolphins', label: 'Kalpitiya dolphin watching', source: 'assets/pois/kalpitiya/dolphins.png' },
    { key: 'kalpitiya-lagoon-sandbar', label: 'Kalpitiya lagoon sandbar', source: 'assets/pois/kalpitiya/sandbar.png' },
  ],
  'knuckles-range': [
    { key: 'knuckles-range-mountain-ridges', label: 'Knuckles mountain ridges', source: 'assets/pois/knuckles-range/mountain-ridges.png' },
    { key: 'knuckles-range-hiking-trail', label: 'Knuckles hiking trail', source: 'assets/pois/knuckles-range/hiking-trail.png' },
    { key: 'knuckles-range-mist-forest', label: 'Knuckles mist forest', source: 'assets/pois/knuckles-range/mist-forest.png' },
  ],
};

export const poiImageRegistry: Record<string, PoiImageAsset[]> = {
  ...basePoiImageRegistry,
  ...poiImageRegistryBatch37,
  ...poiImageRegistryBatch40,
  ...poiImageRegistryBatch43,
  ...poiImageRegistryBatch46,
  ...poiImageRegistryBatch49,
};

export function getPoiImages(poiId: string) {
  return poiImageRegistry[poiId] || [];
}

export function getPoiCoverImage(poiId: string) {
  return getPoiImages(poiId)[0];
}

export function getPoiImageCount() {
  return Object.values(poiImageRegistry).reduce((total, images) => total + images.length, 0);
}

export function getPoiRegistryCount() {
  return Object.keys(poiImageRegistry).length;
}
