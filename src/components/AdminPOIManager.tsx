import { useState } from 'react';
import { premiumPOIs, POI } from '../data/poiData';
import { adminStoreKeys, readAdminData, writeAdminData } from '../services/adminStore';

export default function AdminPOIManager() {
  const [items, setItems] = useState<POI[]>(() => readAdminData(adminStoreKeys.pois, premiumPOIs));
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [image, setImage] = useState('');

  const saveItems = (next: POI[]) => {
    setItems(next);
    writeAdminData(adminStoreKeys.pois, next);
  };

  const addPOI = () => {
    if (!name.trim()) return;
    const poi: POI = {
      id: `poi-${Date.now()}`,
      name,
      region: region || 'Sri Lanka',
      category: 'Heritage',
      rating: 4.8,
      crowdLevel: 'Medium',
      bestTime: 'Morning',
      image: image || 'https://source.unsplash.com/900x1200/?sri-lanka,travel',
      imageCredit: 'Admin uploaded / linked image',
      shortDescription: 'Admin-added premium point of interest.',
      tags: ['Premium', 'Admin', 'POI'],
    };
    saveItems([poi, ...items]);
    setName('');
    setRegion('');
    setImage('');
  };

  const deletePOI = (id: string) => saveItems(items.filter((item) => item.id !== id));

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <h2 className="serif-heading text-2xl font-bold text-white">POI Manager</h2>
      <p className="mt-2 text-sm text-white/50">Manage premium places, exact images, crowd data, and map locations.</p>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="POI name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Exact image URL" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
      </div>

      <button onClick={addPOI} className="gold-shimmer mt-4 rounded-2xl px-5 py-3 font-bold text-black">Add POI</button>

      <div className="mt-5 space-y-3">
        {items.slice(0, 12).map((poi) => (
          <div key={poi.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <p className="font-semibold text-white">{poi.name}</p>
              <p className="text-xs text-white/50">{poi.region} · {poi.category} · Crowd {poi.crowdLevel}</p>
            </div>
            <button onClick={() => deletePOI(poi.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
