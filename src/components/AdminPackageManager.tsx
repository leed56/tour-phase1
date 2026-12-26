import { useEffect, useState } from 'react';
import { TourPackage } from '../types';
import { draftItem, getPublishBadge, hideItem, publishItem, toggleFeatured } from '../services/adminPublish';
import { adminRepository } from '../services/adminRepository';
import { subscribeCmsRecords } from '../services/firestoreSync';
import AdminImageUpload from './AdminImageUpload';

export default function AdminPackageManager() {
  const [items, setItems] = useState<TourPackage[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Luxury');
  const [region, setRegion] = useState<NonNullable<TourPackage['region']>>('southern');
  const [days, setDays] = useState('5 Days / 4 Nights');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [syncStatus, setSyncStatus] = useState('Loading packages...');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;

    adminRepository.getPackages().then((data) => {
      if (isMounted) setItems(data);
    });

    const unsubscribe = subscribeCmsRecords<TourPackage>(
      'packages',
      ({ items: liveItems, status }) => {
        if (!isMounted) return;
        if (status === 'firebase') {
          setItems(liveItems);
          setSyncStatus(`Live Firebase sync · ${liveItems.length} packages`);
          return;
        }

        adminRepository.getPackages().then((data) => {
          if (!isMounted) return;
          setItems(data);
          setSyncStatus(`Fallback local data · ${data.length} packages`);
        });
      },
      (error) => {
        if (isMounted) setSyncStatus(error.message || 'Package sync failed. Using fallback.');
      },
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Luxury');
    setRegion('southern');
    setDays('5 Days / 4 Nights');
    setPrice('');
    setImage('');
  };

  const saveItems = async (next: TourPackage[]) => {
    setItems(next);
    await adminRepository.savePackages(next);
  };

  const updatePackage = (id: string, updater: (item: TourPackage) => TourPackage) => {
    void saveItems(items.map((item) => (item.id === id ? updater(item) : item)));
  };

  const submitPackage = () => {
    if (!title.trim()) return;

    const existing = editingId ? items.find((item) => item.id === editingId) : undefined;
    const item: TourPackage = {
      id: editingId || `package-${Date.now()}`,
      title,
      category,
      region,
      image: image || existing?.image || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=900&auto=format&fit=crop',
      days,
      priceFrom: Number(price) || existing?.priceFrom || 790,
      rating: existing?.rating ?? 4.9,
      tag: existing?.tag || 'Admin Featured',
      itinerary: existing?.itinerary?.length ? existing.itinerary : ['Day 1: Arrival and welcome', 'Day 2: Private guided tour', 'Day 3: Luxury hotel and local experience'],
      inclusions: existing?.inclusions?.length ? existing.inclusions : ['Private chauffeur', 'Hotel stay', 'Breakfast', 'Travel support'],
      exclusions: existing?.exclusions?.length ? existing.exclusions : ['Flights', 'Entrance tickets', 'Personal expenses'],
      hotelClass: existing?.hotelClass || '4-star / 5-star',
      vehicleType: existing?.vehicleType || 'Private chauffeur vehicle',
      mealPlan: existing?.mealPlan || 'Breakfast included',
      status: existing?.status || 'draft',
      featured: existing?.featured || false,
    };

    if (editingId) {
      void saveItems(items.map((existing) => (existing.id === editingId ? { ...existing, ...item } : existing)));
    } else {
      void saveItems([item, ...items]);
    }
    resetForm();
  };

  const beginEdit = (item: TourPackage) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setRegion(item.region || 'island-wide');
    setDays(item.days);
    setPrice(String(item.priceFrom));
    setImage(item.image);
  };

  const deletePackage = (id: string) => {
    const item = items.find((candidate) => candidate.id === id);
    if (!window.confirm(`Delete package "${item?.title || id}"? This also removes it from Firebase when sync is active.`)) return;
    void saveItems(items.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  const filteredItems = items.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif-heading text-2xl font-bold text-white">Package Manager</h2>
          <p className="mt-2 text-sm text-white/50">Manage tour packages, prices, images, durations, publish status, and featured routes.</p>
          <p className="mt-2 text-xs text-gold">{syncStatus}</p>
        </div>
        {editingId && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Editing</span>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Package title" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value as NonNullable<TourPackage['region']>)}
          className="rounded-2xl border border-white/10 bg-[#071512] px-4 py-3 text-sm text-white font-sans"
        >
          <option value="southern">Southern Coast & Heritage</option>
          <option value="eastern">Eastern Coast & Bays</option>
          <option value="northern">Northern Heritage & Islands</option>
          <option value="cultural">Cultural Triangle</option>
          <option value="hill-country">Hill Country & Tea Trails</option>
          <option value="wildlife">Wildlife Safari & Rainforest</option>
          <option value="island-wide">Island-wide</option>
        </select>
        <input value={days} onChange={(e) => setDays(e.target.value)} placeholder="Days / Nights" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price from" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
      </div>

      <div className="mt-4">
        <AdminImageUpload label="Package image" value={image} onChange={setImage} folder="packages" />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={submitPackage} className="gold-shimmer rounded-2xl px-5 py-3 font-bold text-black font-sans">{editingId ? 'Update Package' : 'Add Package'}</button>
        {editingId && <button onClick={resetForm} className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/70 font-sans">Cancel</button>}
      </div>

      <div className="mt-6 border-t border-white/10 pt-5 font-sans">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search packages by title or category..."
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
          <p className="py-8 text-center text-sm text-white/40 font-sans">No matching packages found.</p>
        ) : (
          filteredItems.map((item) => {
            const badge = getPublishBadge(item.status);
            return (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 font-sans">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={item.image} alt={item.title} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-white">{item.title}</p>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}>{badge.label}</span>
                        {item.featured && <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">Featured</span>}
                      </div>
                      <p className="text-xs text-white/50">{item.category} · {item.days} · From ${item.priceFrom}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => beginEdit(item)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Edit</button>
                    <button onClick={() => deletePackage(item.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <button onClick={() => updatePackage(item.id, publishItem)} className="rounded-xl border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">Publish</button>
                  <button onClick={() => updatePackage(item.id, draftItem)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Draft</button>
                  <button onClick={() => updatePackage(item.id, hideItem)} className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/60">Hide</button>
                  <button onClick={() => updatePackage(item.id, toggleFeatured)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">{item.featured ? 'Unfeature' : 'Feature'}</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
