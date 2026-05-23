import { useState } from 'react';
import { VehicleRental, vehicleRentals } from '../data/travelBusinessData';
import { adminStoreKeys, readAdminData, writeAdminData } from '../services/adminStore';

export default function AdminVehicleManager() {
  const [items, setItems] = useState<VehicleRental[]>(() => readAdminData(adminStoreKeys.vehicles, vehicleRentals));
  const [name, setName] = useState('');
  const [type, setType] = useState('SUV');
  const [price, setPrice] = useState('');
  const [seats, setSeats] = useState('4');
  const [image, setImage] = useState('');

  const saveItems = (next: VehicleRental[]) => {
    setItems(next);
    writeAdminData(adminStoreKeys.vehicles, next);
  };

  const addVehicle = () => {
    if (!name.trim()) return;
    const vehicle: VehicleRental = {
      id: `vehicle-${Date.now()}`,
      name,
      type,
      seats: Number(seats) || 4,
      image: image || 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=900&auto=format&fit=crop',
      pricePerDay: Number(price) || 120,
      features: ['Private chauffeur', 'Air conditioning', 'Airport pickup'],
      bestFor: 'Premium Sri Lanka tours',
    };
    saveItems([vehicle, ...items]);
    setName('');
    setType('SUV');
    setPrice('');
    setSeats('4');
    setImage('');
  };

  const deleteVehicle = (id: string) => saveItems(items.filter((item) => item.id !== id));

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <h2 className="serif-heading text-2xl font-bold text-white">Vehicle Manager</h2>
      <p className="mt-2 text-sm text-white/50">Manage rental vehicles, pricing, exact images, seats, and chauffeur packages.</p>

      <div className="mt-5 grid gap-3 md:grid-cols-5">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Vehicle name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={type} onChange={(e) => setType(e.target.value)} placeholder="Type" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={seats} onChange={(e) => setSeats(e.target.value)} placeholder="Seats" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price/day" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Image URL" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
      </div>

      <button onClick={addVehicle} className="gold-shimmer mt-4 rounded-2xl px-5 py-3 font-bold text-black">Add Vehicle</button>

      <div className="mt-5 space-y-3">
        {items.map((vehicle) => (
          <div key={vehicle.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <p className="font-semibold text-white">{vehicle.name}</p>
              <p className="text-xs text-white/50">{vehicle.type} · {vehicle.seats} seats · ${vehicle.pricePerDay}/day</p>
            </div>
            <button onClick={() => deleteVehicle(vehicle.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
