type CatalogueScreen = 'destinations' | 'hotels' | 'packages' | 'vehicles';

const hotelHints = ['hotel', 'resort', 'kandalama', 'shangri', 'weligama', 'boutique', 'villa'];
const packageHints = ['package', 'days', 'night', 'tour', 'escape', 'itinerary'];
const vehicleHints = ['vehicle', 'car', 'suv', 'van', 'chauffeur', 'rental', 'driver'];

export function pickCatalogueScreenForSearch(query: string): CatalogueScreen {
  const q = query.trim().toLowerCase();
  if (!q) return 'destinations';

  const score = (hints: string[]) => hints.reduce((total, hint) => (q.includes(hint) ? total + 1 : total), 0);
  const scores: Record<CatalogueScreen, number> = {
    destinations: 0,
    hotels: score(hotelHints),
    packages: score(packageHints),
    vehicles: score(vehicleHints),
  };

  const best = (Object.entries(scores) as [CatalogueScreen, number][]).sort((a, b) => b[1] - a[1])[0];
  if (best[1] > 0) return best[0];
  return 'destinations';
}
