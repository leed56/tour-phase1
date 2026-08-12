import type { VehicleRecord } from './PoiHotelVehicleData';

export type VehicleCategoryType = VehicleRecord['type'];

export type VehicleImageAsset = {
  key: string;
  label: string;
  source: number;
};

// Only one real, category-accurate exterior photo exists per vehicle type —
// there's no licensed photography for 20 individual models, so the Vehicles
// section is organized by class (car/suv/van/luxury) rather than pretending
// to list distinct named vehicles it doesn't have real photos or live
// inventory for.
const categoryExterior: Record<VehicleCategoryType, number> = {
  car: require('../assets/vehicles/car-category.png'),
  suv: require('../assets/vehicles/suv-category.png'),
  van: require('../assets/vehicles/van-category.png'),
  luxury: require('../assets/vehicles/luxury-category.png'),
};

export function getCategoryCoverImage(type: VehicleCategoryType) {
  return categoryExterior[type] || categoryExterior.car;
}

export function getCategoryGalleryImages(type: VehicleCategoryType): VehicleImageAsset[] {
  return [
    { key: `${type}-exterior`, label: `${type.toUpperCase()} class · exterior`, source: getCategoryCoverImage(type) },
  ];
}
