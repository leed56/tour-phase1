import { useState } from 'react';
import { tourPackages } from '../data/premiumContent';
import { TourPackage } from '../types';
import { adminStoreKeys, readAdminData, writeAdminData } from '../services/adminStore';
import AdminImageUpload from './AdminImageUpload';

export default function AdminPackageManager() {
  const [items, setItems] = useState<TourPackage[]>(() => readAdminData(adminStoreKeys.packages, tourPackages));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Luxury');
  const [days, setDays] = useState('5 Days / 4 Nights');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Luxury');
    setDays('5 Days / 4 Nights');
    setPrice('');
    setImage('');
  };

  const saveItems = (next: TourPackage[]) => {
    setItems(next);
    writeAdminData(adminStoreKeys.packages, next);
  };

  const submitPackage = () => {
    if (!title.trim()) return;

    const item: TourPackage = {
      id: editingId || `package-${Date.now()}`,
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

    if (editingId) {
      saveItems(items.map((existing) => (existing.id === editingId ? { ...existing, ...item } : existing)));
    } else {
      saveItems([item, ...items]);
    }
    resetForm();
  };

  const beginEdit = (item: TourPackage) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDays(item.days);
    setPrice(String(item.priceFrom));
    setImage(item.image);
  };

  const deletePackage = (id: string) => {
    saveItems(items.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif-heading text-2xl font-bold text-white">Package Manager</h2>
          <p className="mt-2 text-sm text-white/50">Manage tour packages, prices, images, durations, and itinerary presets.</p>
        </div>
        {editingId && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Editing</span>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Package title" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={days} onChange={(e) => setDays(e.target.value)} placeholder="Days / Nights" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price from" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
      </div>

      <div className="mt-4">
        <AdminImageUpload label="Package image" value={image} onChange={setImage} />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={submitPackage} className="gold-shimmer rounded-2xl px-5 py-3 font-bold text-black">{editingId ? 'Update Package' : 'Add Package'}</button>
        {editingId && <button onClick={resetForm} className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/70">Cancel</button>}
      </div>

      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <img src={item.image} alt={item.title} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{item.title}</p>
                <p className="text-xs text-white/50">{item.category} · {item.days} · From ${item.priceFrom}</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => beginEdit(item)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Edit</button>
              <button onClick={() => deletePackage(item.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
