export type RentalVehicle = {
  id: string;
  name: string;
  category: 'car' | 'suv' | 'van' | 'luxury';
  seats: number;
  pricePerDay: string;
  transmission: 'Automatic' | 'Manual';
  fuel: 'Petrol' | 'Diesel' | 'Hybrid' | 'EV';
  includesDriver: boolean;
  available: boolean;
  features: string[];
};

export const rentalVehicles: RentalVehicle[] = [
  { id: 'land-cruiser', name: 'Toyota Land Cruiser', category: 'luxury', seats: 7, pricePerDay: 'LKR 40,000', transmission: 'Automatic', fuel: 'Diesel', includesDriver: true, available: true, features: ['AC', 'Insurance', 'Chauffeur', 'Hill country ready'] },
  { id: 'hiace', name: 'Toyota Hiace', category: 'van', seats: 12, pricePerDay: 'LKR 25,000', transmission: 'Manual', fuel: 'Diesel', includesDriver: true, available: true, features: ['Large luggage', 'Family friendly', 'AC', 'Airport pickup'] },
  { id: 'vezel', name: 'Honda Vezel', category: 'suv', seats: 5, pricePerDay: 'LKR 18,000', transmission: 'Automatic', fuel: 'Hybrid', includesDriver: false, available: true, features: ['Hybrid', 'City comfort', 'AC', 'Compact SUV'] },
  { id: 'prius', name: 'Toyota Prius', category: 'car', seats: 4, pricePerDay: 'LKR 14,000', transmission: 'Automatic', fuel: 'Hybrid', includesDriver: false, available: true, features: ['Fuel efficient', 'City travel', 'AC', 'Budget friendly'] },
];

export function getAvailableVehicles() {
  return rentalVehicles.filter((vehicle) => vehicle.available);
}

export function getVehicleById(id: string) {
  return rentalVehicles.find((vehicle) => vehicle.id === id);
}
