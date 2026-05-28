export type VehicleImageAsset = {
  key: string;
  label: string;
  source: string;
};

export const vehicleImageRegistry: Record<string, VehicleImageAsset[]> = Object.fromEntries(
  Array.from({ length: 20 }, (_, index) => {
    const id = `vehicle-${String(index + 1).padStart(2, '0')}`;
    return [
      id,
      [
        { key: `${id}-exterior`, label: 'Premium exterior view', source: `assets/vehicles/${id}/exterior.png` },
        { key: `${id}-interior`, label: 'Comfort interior and seating', source: `assets/vehicles/${id}/interior.png` },
        { key: `${id}-luggage`, label: 'Luggage and travel space', source: `assets/vehicles/${id}/luggage.png` },
      ],
    ];
  }),
);

export function getVehicleImages(vehicleId: string) {
  return vehicleImageRegistry[vehicleId] || [];
}

export function getVehicleCoverImage(vehicleId: string) {
  return getVehicleImages(vehicleId)[0];
}

export function getVehicleImageCount() {
  return Object.values(vehicleImageRegistry).reduce((total, images) => total + images.length, 0);
}
