import { useEffect, useState } from 'react';
import { POI } from '../data/poiData';
import { PublishStatus } from '../types';
import { draftItem, getPublishBadge, hideItem, publishItem, toggleFeatured } from '../services/adminPublish';
import { adminRepository } from '../services/adminRepository';
import AdminImageUpload from './AdminImageUpload';

type AdminPOI = POI & {
  status?: PublishStatus;
  featured?: boolean;
  updatedAt?: string;
};

export default function AdminPOIManager() {
  const [items, setItems] = useState<AdminPOI[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState<POI['category']>('Heritage');
  const [crowdLevel, setCrowdLevel] = useState<POI['crowdLevel']>('Medium');
  const [image, setImage] = useState('');

  useEffect(() => {
    adminRepository.getPOIs().then((data) => setItems(data as AdminPOI[]));
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setRegion('');
    setCategory('Heritage');
    setCrowdLevel('Medium');
    setImage('');
  };

  const saveItems = async (next: AdminPOI[]) => {
    setItems(next);
    await adminRepository.savePOIs(next as POI[]);
  };

  const updatePOI = (id: string, updater: (item: AdminPOI) => AdminPOI) => {
    void saveItems(items.map((item) => (item.id === id ? updater(item) : item)));
  };

  const submitPOI = () => {
    if (!name.trim()) return;
    const existing = editingId ? items.find((item) => item.id === editingId) : undefined;

    const poi: AdminPOI = {
      id: editingId || `poi-${Date.now()}`,
      name,
      region: region || 'Sri Lanka',
      category,
      rating: 4.8,
      crowdLevel,
      bestTime: 'Morning',
      image: image || 'https://source.unsplash.com/900x1200/?sri-lanka,travel',
      imageCredit: 'Admin uploaded / linked image',
      shortDescription: 'Admin-managed premium point of interest.',
      tags: ['Premium', 'Admin', 'POI'],
      status: existing?.status || 'draft',
      featured: existing?.featured || false,
    };

    if (editingId) {
      void saveItems(items.map((item) => (item.id === editingId ? { ...item, ...poi } : item)));
    } else {
      void saveItems([poi, ...items]);
    }
    resetForm();
  };

  const beginEdit = (poi: AdminPOI) => {
    setEditingId(poi.id);
    setName(poi.name);
    setRegion(poi.region);
    setCategory(poi.category);
    setCrowdLevel(poi.crowdLevel);
    setImage(poi.image);
  };

  const deletePOI = (id: string) => {
    void saveItems(items.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif-heading text-2xl font-bold text-white">POI Manager</h2>
          <p className="mt-2 text-sm text-white/50">Manage premium places, exact images, crowd data, publish status, and map locations.</p>
        </div>
        {editingId && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Editing</span>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="POI name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <select value={category} onChange={(e) => setCategory(e.target.value as POI['category'])} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white">
          {['Heritage', 'Beach', 'Wildlife', 'Hill Country', 'City', 'Religious', 'Adventure', 'Nature', 'Shopping', 'Food'].map((item) => <option key={item} value={item} className="bg-bg-deep">{item}</option>)}
        </select>
        <select value={crowdLevel} onChange={(e) => setCrowdLevel(e.target.value as POI['crowdLevel'])} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white">
          {['Low', 'Medium', 'High'].map((item) => <option key={item} value={item} className="bg-bg-deep">{item}</option>)}
        </select>
      </div>

      <div className="mt-4">
        <AdminImageUpload label="POI image" value={image} onChange={setImage} folder="pois" />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={submitPOI} className="gold-shimmer rounded-2xl px-5 py-3 font-bold text-black">{editingId ? 'Update POI' : 'Add POI'}</button>
        {editingId && <button onClick={resetForm} className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/70">Cancel</button>}
      </div>

      <div className="mt-5 space-y-3">
        {items.map((poi) => {
          const badge = getPublishBadge(poi.status);
          return (
            <div key={poi.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <img src={poi.image} alt={poi.name} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-white">{poi.name}</p>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}>{badge.label}</span>
                      {poi.featured && <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">Featured</span>}
                    </div>
                    <p className="text-xs text-white/50">{poi.region} · {poi.category} · Crowd {poi.crowdLevel}</p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => beginEdit(poi)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Edit</button>
                  <button onClick={() => deletePOI(poi.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                <button onClick={() => updatePOI(poi.id, publishItem)} className="rounded-xl border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">Publish</button>
                <button onClick={() => updatePOI(poi.id, draftItem)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Draft</button>
                <button onClick={() => updatePOI(poi.id, hideItem)} className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/60">Hide</button>
                <button onClick={() => updatePOI(poi.id, toggleFeatured)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">{poi.featured ? 'Unfeature' : 'Feature'}</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
