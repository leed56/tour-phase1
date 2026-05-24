export const fallbackTravelImage = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop';
export const fallbackBeachImage = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop';
export const fallbackHotelImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop';
export const fallbackVehicleImage = 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop';

export function getSafeImageUri(uri?: string | null, fallback = fallbackTravelImage): string {
  if (!uri || typeof uri !== 'string') return fallback;
  const value = uri.trim();
  if (!value) return fallback;
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('file://') || value.startsWith('data:image')) return value;
  return fallback;
}

export function getFallbackImageForType(type?: string): string {
  if (type === 'hotel') return fallbackHotelImage;
  if (type === 'vehicle') return fallbackVehicleImage;
  if (type === 'beach') return fallbackBeachImage;
  return fallbackTravelImage;
}
