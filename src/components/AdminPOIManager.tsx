import { useEffect, useState } from 'react';
import { POI } from '../data/poiData';
import { PublishStatus } from '../types';
import { draftItem, getPublishBadge, hideItem, publishItem, toggleFeatured } from '../services/adminPublish';
import { adminRepository } from '../services/adminRepository';
import { subscribeCmsRecords } from '../services/firestoreSync';
import AdminImageUpload from './AdminImageUpload';

type AdminPOI = POI & {
  status?: PublishStatus;
  featured?: boolean;
  updatedAt?: string;
};

const toCoord = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const coordText = (value?: number) => (typeof value === 'number' && Number.isFinite(value) ? String(value) : '');
const validLat = (value: string) => !value.trim() || (Number.isFinite(Number(value)) && Number(value) >= -90 && Number(value) <= 90);
const validLng = (value: string) => !value.trim() || (Number.isFinite(Number(value)) && Number(value) >= -180 && Number(value) <= 180);

export default function AdminPOIManager() {
  const [items, setItems] = useState<AdminPOI[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState<POI['category']>('Heritage');
  const [crowdLevel, setCrowdLevel] = useState<POI['crowdLevel']>('Medium');
  const [image, setImage] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [statusMessage, setStatusMessage] = useState('Loading POIs...');
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadPOIs = async () => {
    try {
      const data = await adminRepository.getPOIs();
      setItems(data as AdminPOI[]);
      setStatusMessage(`Loaded ${(data as AdminPOI[]).length} POIs.`);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to load POIs.');
    }
  };

  useEffect(() => {
    let isMounted = true;

    void loadPOIs();

    const unsubscribe = subscribeCmsRecords<AdminPOI>(
      'pois',
      ({ items: liveItems, status }) => {
        if (!isMounted) return;
        if (status === 'firebase') {
          setItems(liveItems);
          setStatusMessage(`Live Firebase sync · ${liveItems.length} POIs`);
          return;
        }

        adminRepository.getPOIs().then((data) => {
          if (!isMounted) return;
          setItems(data as AdminPOI[]);
          setStatusMessage(`Fallback local data · ${(data as AdminPOI[]).length} POIs`);
        });
      },
      (error) => {
        if (isMounted) setStatusMessage(error.message || 'POI sync failed. Using fallback.');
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
    setRegion('');
    setCategory('Heritage');
    setCrowdLevel('Medium');
    setImage('');
    setLatitude('');
    setLongitude('');
  };

  const saveItems = async (next: AdminPOI[], successText = 'POIs saved.') => {
    setItems(next);
    setIsSaving(true);
    setStatusMessage('Saving POIs...');
    try {
      await adminRepository.savePOIs(next as POI[]);
      setStatusMessage(successText);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to save POIs.');
    } finally {
      setIsSaving(false);
    }
  };

  const updatePOI = (id: string, updater: (item: AdminPOI) => AdminPOI, message = 'POI updated.') => {
    void saveItems(items.map((item) => (item.id === id ? updater(item) : item)), message);
  };

  const submitPOI = () => {
    if (!name.trim()) {
      setStatusMessage('POI name is required.');
      return;
    }
    if (!validLat(latitude) || !validLng(longitude)) {
      setStatusMessage('Latitude or longitude is invalid.');
      return;
    }

    const existing = editingId ? items.find((item) => item.id === editingId) : undefined;
    const lat = toCoord(latitude);
    const lng = toCoord(longitude);
    const poi: AdminPOI = {
      id: editingId || `poi-${Date.now()}`,
      name,
      region: region || 'Sri Lanka',
      category,
      rating: existing?.rating || 4.8,
      crowdLevel,
      bestTime: existing?.bestTime || 'Morning',
      image: image || 'https://source.unsplash.com/900x1200/?sri-lanka,travel',
      imageCredit: 'Admin uploaded / linked image',
      shortDescription: existing?.shortDescription || 'Admin-managed premium point of interest.',
      tags: existing?.tags || ['Premium', 'Admin', 'POI'],
      latitude: lat,
      longitude: lng,
      lat,
      lng,
      status: existing?.status || 'draft',
      featured: existing?.featured || false,
    };

    const next = editingId ? items.map((item) => (item.id === editingId ? { ...item, ...poi } : item)) : [poi, ...items];
    void saveItems(next, editingId ? 'POI updated and synced.' : 'POI added and synced.');
    resetForm();
  };

  const beginEdit = (poi: AdminPOI) => {
    setEditingId(poi.id);
    setName(poi.name);
    setRegion(poi.region);
    setCategory(poi.category);
    setCrowdLevel(poi.crowdLevel);
    setImage(poi.image);
    setLatitude(coordText(poi.latitude || poi.lat));
    setLongitude(coordText(poi.longitude || poi.lng));
    setStatusMessage(`Editing ${poi.name}`);
  };

  const deletePOI = (id: string) => {
    const poi = items.find((item) => item.id === id);
    if (!window.confirm(`Delete POI "${poi?.name || id}"? This also removes it from Firebase when sync is active.`)) return;
    void saveItems(items.filter((item) => item.id !== id), 'POI deleted and synced.');
    if (editingId === id) resetForm();
  };

  const fillSample = (sample: { name: string; region: string; category: POI['category']; latitude: string; longitude: string }) => {
    setName(sample.name);
    setRegion(sample.region);
    setCategory(sample.category);
    setLatitude(sample.latitude);
    setLongitude(sample.longitude);
    setStatusMessage(`Sample loaded: ${sample.name}`);
  };

  const filteredItems = items.filter(
    (poi) =>
      poi.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      poi.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif-heading text-2xl font-bold text-white">POI Manager</h2>
          <p className="mt-2 text-sm text-white/50">Manage premium places, exact images, crowd data, publish status, and exact map coordinates.</p>
        </div>
        {editingId && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Editing</span>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="POI name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <select value={category} onChange={(e) => setCategory(e.target.value as POI['category'])} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans">
          {['Heritage', 'Beach', 'Wildlife', 'Hill Country', 'City', 'Religious', 'Adventure', 'Nature', 'Shopping', 'Food'].map((item) => <option key={item} value={item} className="bg-bg-deep">{item}</option>)}
        </select>
        <select value={crowdLevel} onChange={(e) => setCrowdLevel(e.target.value as POI['crowdLevel'])} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans">
          {['Low', 'Medium', 'High'].map((item) => <option key={item} value={item} className="bg-bg-deep">{item}</option>)}
        </select>
        <input value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="Latitude e.g. 7.9570" inputMode="decimal" className={`rounded-2xl border ${validLat(latitude) ? 'border-white/10' : 'border-red-400/60'} bg-white/5 px-4 py-3 text-sm text-white font-sans`} />
        <input value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="Longitude e.g. 80.7603" inputMode="decimal" className={`rounded-2xl border ${validLng(longitude) ? 'border-white/10' : 'border-red-400/60'} bg-white/5 px-4 py-3 text-sm text-white font-sans`} />
      </div>

      <div className="mt-3 rounded-2xl border border-gold/15 bg-gold/5 p-3 text-xs text-white/55 font-sans">
        Exact map pin: {latitude && longitude ? <span className="text-gold">{latitude}, {longitude}</span> : 'Add latitude and longitude for perfect mobile map marker.'}
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={() => fillSample({ name: 'Sigiriya Rock Fortress', region: 'Matale', category: 'Heritage', latitude: '7.9570', longitude: '80.7603' })} className="rounded-full bg-white/5 px-3 py-1.5 text-gold">Sigiriya</button>
          <button onClick={() => fillSample({ name: 'Galle Fort', region: 'Galle', category: 'Heritage', latitude: '6.0269', longitude: '80.2170' })} className="rounded-full bg-white/5 px-3 py-1.5 text-gold">Galle</button>
          <button onClick={() => fillSample({ name: 'Yala National Park', region: 'Southern Province', category: 'Wildlife', latitude: '6.3725', longitude: '81.5207' })} className="rounded-full bg-white/5 px-3 py-1.5 text-gold">Yala</button>
        </div>
      </div>

      <div className="mt-4 font-sans">
        <AdminImageUpload label="POI image" value={image} onChange={setImage} folder="pois" />
      </div>

      {statusMessage && <p className="mt-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-xs text-gold font-sans">{statusMessage}</p>}

      <div className="mt-4 flex flex-wrap gap-3 font-sans">
        <button disabled={isSaving} onClick={submitPOI} className="gold-shimmer rounded-2xl px-5 py-3 font-bold text-black disabled:opacity-60">{isSaving ? 'Saving...' : editingId ? 'Update POI' : 'Add POI'}</button>
        {editingId && <button onClick={resetForm} className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/70">Cancel</button>}
        <button onClick={loadPOIs} className="rounded-2xl border border-gold/30 px-5 py-3 text-sm font-semibold text-gold">Reload</button>
      </div>

      <div className="mt-6 border-t border-white/10 pt-5 font-sans">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search POIs by name or region..."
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

      <div className="mt-4 space-y-3 font-sans">
        {filteredItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/40">No matching POIs found.</p>
        ) : (
          filteredItems.map((poi) => {
            const badge = getPublishBadge(poi.status);
            const poiLat = poi.latitude || poi.lat;
            const poiLng = poi.longitude || poi.lng;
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
                      <p className="mt-1 text-[10px] text-gold/80">Map: {poiLat && poiLng ? `${poiLat}, ${poiLng}` : 'No exact coordinates yet'}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => beginEdit(poi)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Edit</button>
                    <button onClick={() => deletePOI(poi.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <button onClick={() => updatePOI(poi.id, publishItem, 'POI published and synced.')} className="rounded-xl border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">Publish</button>
                  <button onClick={() => updatePOI(poi.id, draftItem, 'POI moved to draft and synced.')} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Draft</button>
                  <button onClick={() => updatePOI(poi.id, hideItem, 'POI hidden and synced.')} className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/60">Hide</button>
                  <button onClick={() => updatePOI(poi.id, toggleFeatured, 'POI featured status synced.')} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">{poi.featured ? 'Unfeature' : 'Feature'}</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
