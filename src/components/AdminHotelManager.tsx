import { useEffect, useState } from 'react';
import { Hotel } from '../types';
import { draftItem, getPublishBadge, hideItem, publishItem, toggleFeatured } from '../services/adminPublish';
import { adminRepository } from '../services/adminRepository';
import { subscribeCmsRecords } from '../services/firestoreSync';
import AdminImageUpload from './AdminImageUpload';

export default function AdminHotelManager() {
  const [items, setItems] = useState<Hotel[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [syncStatus, setSyncStatus] = useState('Loading hotels...');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;

    adminRepository.getHotels().then((data) => {
      if (isMounted) setItems(data);
    });

    const unsubscribe = subscribeCmsRecords<Hotel>(
      'hotels',
      ({ items: liveItems, status }) => {
        if (!isMounted) return;
        if (status === 'firebase') {
          setItems(liveItems);
          setSyncStatus(`Live Firebase sync · ${liveItems.length} hotels`);
          return;
        }

        adminRepository.getHotels().then((data) => {
          if (!isMounted) return;
          setItems(data);
          setSyncStatus(`Fallback local data · ${data.length} hotels`);
        });
      },
      (error) => {
        if (isMounted) setSyncStatus(error.message || 'Hotel sync failed. Using fallback.');
      },
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setLocation('');
    setPrice('');
    setImage('');
  };

  const saveItems = async (next: Hotel[]) => {
    setItems(next);
    await adminRepository.saveHotels(next);
  };

  const updateHotel = (id: string, updater: (hotel: Hotel) => Hotel) => {
    void saveItems(items.map((item) => (item.id === id ? updater(item) : item)));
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
      status: editingId ? items.find((item) => item.id === editingId)?.status || 'draft' : 'draft',
      featured: editingId ? items.find((item) => item.id === editingId)?.featured || false : false,
    };

    if (editingId) {
      void saveItems(items.map((item) => (item.id === editingId ? { ...item, ...hotel } : item)));
    } else {
      void saveItems([hotel, ...items]);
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
    const hotel = items.find((item) => item.id === id);
    if (!window.confirm(`Delete hotel "${hotel?.name || id}"? This also removes it from Firebase when sync is active.`)) return;
    void saveItems(items.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  const filteredItems = items.filter(
    (hotel) =>
      hotel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hotel.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif-heading text-2xl font-bold text-white">Hotel Manager</h2>
          <p className="mt-2 text-sm text-white/50">Add, edit, publish, feature, or remove hotels with Firebase sync and local fallback.</p>
          <p className="mt-2 text-xs text-gold">{syncStatus}</p>
        </div>
        {editingId && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Editing</span>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Hotel name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price per night" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
      </div>

      <div className="mt-4">
        <AdminImageUpload label="Hotel image" value={image} onChange={setImage} folder="hotels" />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={submitHotel} className="gold-shimmer rounded-2xl px-5 py-3 font-bold text-black font-sans">{editingId ? 'Update Hotel' : 'Add Hotel'}</button>
        {editingId && <button onClick={resetForm} className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/70 font-sans">Cancel</button>}
      </div>

      <div className="mt-6 border-t border-white/10 pt-5">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hotels by name or location..."
            className="w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 py-3 text-sm text-white font-sans placeholder-white/30 focus:border-gold focus:outline-none"
          />
          <div className="absolute left-4 top-3.5 text-white/40">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-3 text-xs text-gold hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {filteredItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/40 font-sans">No matching hotels found.</p>
        ) : (
          filteredItems.map((hotel) => {
            const badge = getPublishBadge(hotel.status);
            return (
              <div key={hotel.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={hotel.image} alt={hotel.name} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-white">{hotel.name}</p>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}>{badge.label}</span>
                        {hotel.featured && <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">Featured</span>}
                      </div>
                      <p className="text-xs text-white/50">{hotel.location} · ${hotel.price}/night</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 font-sans">
                    <button onClick={() => beginEdit(hotel)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Edit</button>
                    <button onClick={() => deleteHotel(hotel.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3 font-sans">
                  <button onClick={() => updateHotel(hotel.id, publishItem)} className="rounded-xl border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">Publish</button>
                  <button onClick={() => updateHotel(hotel.id, draftItem)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Draft</button>
                  <button onClick={() => updateHotel(hotel.id, hideItem)} className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/60">Hide</button>
                  <button onClick={() => updateHotel(hotel.id, toggleFeatured)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">{hotel.featured ? 'Unfeature' : 'Feature'}</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
