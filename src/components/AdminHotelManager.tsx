import { useState } from 'react';
import { hotels as defaultHotels } from '../data/premiumContent';
import { Hotel } from '../types';
import { adminStoreKeys, readAdminData, writeAdminData } from '../services/adminStore';
import AdminImageUpload from './AdminImageUpload';

export default function AdminHotelManager() {
  const [items, setItems] = useState<Hotel[]>(() => readAdminData(adminStoreKeys.hotels, defaultHotels));
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');

  const saveItems = (next: Hotel[]) => {
    setItems(next);
    writeAdminData(adminStoreKeys.hotels, next);
  };

  const addHotel = () => {
    if (!name.trim()) return;
    const hotel: Hotel = {
      id: `hotel-${Date.now()}`,
      name,
      location: location || 'Sri Lanka',
      price: Number(price) || 150,
      rating: 4.8,
      image: image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=900&auto=format&fit=crop',
      category: 'Luxury Stay',
      amenities: ['WiFi', 'Breakfast', 'Concierge'],
      roomTypes: ['Deluxe Room'],
      gallery: [],
      special: 'Admin-added premium hotel listing.',
    };
    saveItems([hotel, ...items]);
    setName('');
    setLocation('');
    setPrice('');
    setImage('');
  };

  const deleteHotel = (id: string) => saveItems(items.filter((item) => item.id !== id));

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <h2 className="serif-heading text-2xl font-bold text-white">Hotel Manager</h2>
      <p className="mt-2 text-sm text-white/50">Add or remove hotels locally. Later this connects to Firebase/Supabase.</p>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Hotel name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price per night" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
      </div>

      <div className="mt-4">
        <AdminImageUpload label="Hotel image" value={image} onChange={setImage} />
      </div>

      <button onClick={addHotel} className="gold-shimmer mt-4 rounded-2xl px-5 py-3 font-bold text-black">Add Hotel</button>

      <div className="mt-5 space-y-3">
        {items.map((hotel) => (
          <div key={hotel.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <img src={hotel.image} alt={hotel.name} className="h-14 w-14 rounded-xl object-cover" />
              <div>
                <p className="font-semibold text-white">{hotel.name}</p>
                <p className="text-xs text-white/50">{hotel.location} · ${hotel.price}/night</p>
              </div>
            </div>
            <button onClick={() => deleteHotel(hotel.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
