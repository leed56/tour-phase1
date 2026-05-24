import { useState } from 'react';
import { hotels as defaultHotels } from '../data/premiumContent';
import { Hotel } from '../types';
import { adminStoreKeys, readAdminData, writeAdminData } from '../services/adminStore';
import AdminImageUpload from './AdminImageUpload';

export default function AdminHotelManager() {
  const [items, setItems] = useState<Hotel[]>(() => readAdminData(adminStoreKeys.hotels, defaultHotels));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setLocation('');
    setPrice('');
    setImage('');
  };

  const saveItems = (next: Hotel[]) => {
    setItems(next);
    writeAdminData(adminStoreKeys.hotels, next);
  };

  const submitHotel = () => {
    if (!name.trim()) return;

    const hotel: Hotel = {
      id: editingId || `hotel-${Date.now()}`,
      name,
      location: location || 'Sri Lanka',
      price: Number(price) || 150,
      rating: 4.8,
      image: image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=900&auto=format&fit=crop',
      category: 'Luxury Stay',
      amenities: ['WiFi', 'Breakfast', 'Concierge'],
      roomTypes: ['Deluxe Room'],
      gallery: [],
      special: 'Admin-managed premium hotel listing.',
    };

    if (editingId) {
      saveItems(items.map((item) => (item.id === editingId ? { ...item, ...hotel } : item)));
    } else {
      saveItems([hotel, ...items]);
    }
    resetForm();
  };

  const beginEdit = (hotel: Hotel) => {
    setEditingId(hotel.id);
    setName(hotel.name);
    setLocation(hotel.location);
    setPrice(String(hotel.price));
    setImage(hotel.image);
  };

  const deleteHotel = (id: string) => {
    saveItems(items.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif-heading text-2xl font-bold text-white">Hotel Manager</h2>
          <p className="mt-2 text-sm text-white/50">Add, edit, or remove hotels locally. Later this connects to Firebase/Supabase.</p>
        </div>
        {editingId && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Editing</span>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Hotel name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price per night" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
      </div>

      <div className="mt-4">
        <AdminImageUpload label="Hotel image" value={image} onChange={setImage} />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={submitHotel} className="gold-shimmer rounded-2xl px-5 py-3 font-bold text-black">{editingId ? 'Update Hotel' : 'Add Hotel'}</button>
        {editingId && <button onClick={resetForm} className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/70">Cancel</button>}
      </div>

      <div className="mt-5 space-y-3">
        {items.map((hotel) => (
          <div key={hotel.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <img src={hotel.image} alt={hotel.name} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{hotel.name}</p>
                <p className="text-xs text-white/50">{hotel.location} · ${hotel.price}/night</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => beginEdit(hotel)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Edit</button>
              <button onClick={() => deleteHotel(hotel.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
