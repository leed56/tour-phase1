import { useState } from 'react';
import { tourPackages } from '../data/premiumContent';
import { TourPackage } from '../types';
import { adminStoreKeys, readAdminData, writeAdminData } from '../services/adminStore';

export default function AdminPackageManager() {
  const [items, setItems] = useState<TourPackage[]>(() => readAdminData(adminStoreKeys.packages, tourPackages));
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Luxury');
  const [days, setDays] = useState('5 Days / 4 Nights');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');

  const saveItems = (next: TourPackage[]) => {
    setItems(next);
    writeAdminData(adminStoreKeys.packages, next);
  };

  const addPackage = () => {
    if (!title.trim()) return;
    const item: TourPackage = {
      id: `package-${Date.now()}`,
      title,
      category,
      image: image || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=900&auto=format&fit=crop',
      days,
      priceFrom: Number(price) || 790,
      rating: 4.9,
      tag: 'Admin Featured',
      itinerary: ['Day 1: Arrival and welcome', 'Day 2: Private guided tour', 'Day 3: Luxury hotel and local experience'],
      inclusions: ['Private chauffeur', 'Hotel stay', 'Breakfast', 'Travel support'],
      exclusions: ['Flights', 'Entrance tickets', 'Personal expenses'],
      hotelClass: '4-star / 5-star',
      vehicleType: 'Private chauffeur vehicle',
      mealPlan: 'Breakfast included',
    };
    saveItems([item, ...items]);
    setTitle('');
    setCategory('Luxury');
    setDays('5 Days / 4 Nights');
    setPrice('');
    setImage('');
  };

  const deletePackage = (id: string) => saveItems(items.filter((item) => item.id !== id));

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <h2 className="serif-heading text-2xl font-bold text-white">Package Manager</h2>
      <p className="mt-2 text-sm text-white/50">Manage tour packages, prices, images, durations, and itinerary presets.</p>

      <div className="mt-5 grid gap-3 md:grid-cols-5">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Package title" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={days} onChange={(e) => setDays(e.target.value)} placeholder="Days / Nights" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price from" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Image URL" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
      </div>

      <button onClick={addPackage} className="gold-shimmer mt-4 rounded-2xl px-5 py-3 font-bold text-black">Add Package</button>

      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <p className="font-semibold text-white">{item.title}</p>
              <p className="text-xs text-white/50">{item.category} · {item.days} · From ${item.priceFrom}</p>
            </div>
            <button onClick={() => deletePackage(item.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
