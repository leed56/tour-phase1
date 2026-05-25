import { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, getDocs, orderBy, query, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { MapPin, Plus, Save, Star, Eye, EyeOff } from 'lucide-react';
import { getFirebaseDb, hasFirebaseConfig } from './services/firebase';
import type { POICategory, PublishStatus, TourismPOI } from './types';

const poiCategories: POICategory[] = ['Heritage', 'Beach', 'Hill Country', 'Wildlife', 'Adventure', 'Religious', 'Food', 'Shopping'];
const publishStatuses: PublishStatus[] = ['published', 'draft', 'hidden'];

const starterForm = {
  title: '',
  category: 'Heritage' as POICategory,
  location: '',
  district: '',
  province: '',
  subtitle: '',
  description: '',
  bestTime: 'Morning',
  duration: '1-2 hrs',
  luxuryTag: 'Private guide',
  familyFriendly: true,
  halalFriendly: true,
  rating: '4.8',
  imageUrl: '',
  latitude: '',
  longitude: '',
  status: 'published' as PublishStatus,
  featured: false,
};

type POIFormState = typeof starterForm;

function toNumberOrUndefined(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function isValidLatitude(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= -90 && parsed <= 90;
}

function isValidLongitude(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= -180 && parsed <= 180;
}

function normalizePOI(form: POIFormState) {
  const latitude = toNumberOrUndefined(form.latitude);
  const longitude = toNumberOrUndefined(form.longitude);

  return {
    title: form.title.trim(),
    name: form.title.trim(),
    category: form.category,
    location: form.location.trim(),
    district: form.district.trim(),
    province: form.province.trim(),
    subtitle: form.subtitle.trim(),
    description: form.description.trim(),
    bestTime: form.bestTime.trim(),
    duration: form.duration.trim(),
    luxuryTag: form.luxuryTag.trim(),
    familyFriendly: form.familyFriendly,
    halalFriendly: form.halalFriendly,
    rating: form.rating.trim(),
    imageUrl: form.imageUrl.trim(),
    image: form.imageUrl.trim(),
    latitude,
    longitude,
    lat: latitude,
    lng: longitude,
    status: form.status,
    featured: form.featured,
    updatedAt: serverTimestamp(),
  };
}

function inputClass(hasError = false) {
  return `w-full bg-white/5 border ${hasError ? 'border-red-400/60' : 'border-white/10'} rounded-2xl px-4 py-3 text-white placeholder:text-white/25 outline-none focus:border-gold transition-colors`;
}

function labelClass() {
  return 'text-gold text-[10px] uppercase tracking-[0.18em] font-bold mb-2 block';
}

export default function AdminPOIManager() {
  const [form, setForm] = useState<POIFormState>(starterForm);
  const [items, setItems] = useState<TourismPOI[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const firebaseReady = hasFirebaseConfig();

  const coordinatePreview = useMemo(() => {
    if (!form.latitude || !form.longitude) return 'Add latitude and longitude to show exact pin on mobile map.';
    if (!isValidLatitude(form.latitude) || !isValidLongitude(form.longitude)) return 'Latitude or longitude is invalid.';
    return `Exact map pin: ${form.latitude}, ${form.longitude}`;
  }, [form.latitude, form.longitude]);

  const loadItems = async () => {
    const db = getFirebaseDb();
    if (!db) return;
    const snapshot = await getDocs(query(collection(db, 'pois'), orderBy('updatedAt', 'desc')));
    setItems(snapshot.docs.map((snap) => ({ id: snap.id, ...(snap.data() as Omit<TourismPOI, 'id'>) })));
  };

  useEffect(() => {
    loadItems().catch((error) => console.warn('Failed to load POIs', error));
  }, []);

  const update = <K extends keyof POIFormState>(key: K, value: POIFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const savePOI = async () => {
    setMessage('');
    if (!firebaseReady) {
      setMessage('Firebase config is missing. Add VITE_FIREBASE_* env values first.');
      return;
    }
    if (!form.title.trim() || !form.location.trim()) {
      setMessage('Title and location are required.');
      return;
    }
    if (!isValidLatitude(form.latitude) || !isValidLongitude(form.longitude)) {
      setMessage('Valid latitude and longitude are required for exact mobile map pin.');
      return;
    }

    const db = getFirebaseDb();
    if (!db) return;

    setSaving(true);
    try {
      await addDoc(collection(db, 'pois'), {
        ...normalizePOI(form),
        createdAt: serverTimestamp(),
      });
      setMessage('POI saved. Mobile map will use this exact latitude/longitude.');
      setForm(starterForm);
      await loadItems();
    } catch (error) {
      console.error(error);
      setMessage(error instanceof Error ? error.message : 'Failed to save POI.');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: TourismPOI) => {
    const db = getFirebaseDb();
    if (!db) return;
    const nextStatus: PublishStatus = item.status === 'published' ? 'hidden' : 'published';
    await updateDoc(doc(db, 'pois', item.id), { status: nextStatus, updatedAt: serverTimestamp() });
    await loadItems();
  };

  const fillSample = (sample: Partial<POIFormState>) => {
    setForm((current) => ({ ...current, ...sample }));
  };

  return (
    <div className="h-full overflow-y-auto bg-bg-deep px-5 pb-24 pt-6 text-white">
      <div className="mb-6 flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center shrink-0">
          <MapPin className="text-gold" size={26} />
        </div>
        <div>
          <p className="cinzel text-gold text-[10px] tracking-[0.3em] uppercase mb-2">Admin Panel</p>
          <h1 className="serif-heading text-4xl font-bold leading-tight">POI Coordinates</h1>
          <p className="text-white/45 text-sm leading-6 mt-2">Create or publish Sri Lanka POIs with exact latitude and longitude for the mobile map.</p>
        </div>
      </div>

      <div className="dark-glass rounded-[28px] p-5 mb-5">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold">Create POI</h2>
            <p className="text-white/35 text-xs mt-1">Saved to Firestore collection: <span className="text-gold">pois</span></p>
          </div>
          <button onClick={() => setForm(starterForm)} className="text-xs text-white/45 hover:text-gold">Reset</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass()}>POI Name</label>
            <input className={inputClass()} value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="Sigiriya Rock Fortress" />
          </div>
          <div>
            <label className={labelClass()}>Category</label>
            <select className={inputClass()} value={form.category} onChange={(e) => update('category', e.target.value as POICategory)}>
              {poiCategories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass()}>Location / City</label>
            <input className={inputClass()} value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Sigiriya" />
          </div>
          <div>
            <label className={labelClass()}>District</label>
            <input className={inputClass()} value={form.district} onChange={(e) => update('district', e.target.value)} placeholder="Matale" />
          </div>
          <div>
            <label className={labelClass()}>Province</label>
            <input className={inputClass()} value={form.province} onChange={(e) => update('province', e.target.value)} placeholder="Central Province" />
          </div>
          <div>
            <label className={labelClass()}>Rating</label>
            <input className={inputClass()} value={form.rating} onChange={(e) => update('rating', e.target.value)} placeholder="4.9" />
          </div>
          <div>
            <label className={labelClass()}>Latitude</label>
            <input className={inputClass(Boolean(form.latitude) && !isValidLatitude(form.latitude))} value={form.latitude} onChange={(e) => update('latitude', e.target.value)} placeholder="7.9570" inputMode="decimal" />
          </div>
          <div>
            <label className={labelClass()}>Longitude</label>
            <input className={inputClass(Boolean(form.longitude) && !isValidLongitude(form.longitude))} value={form.longitude} onChange={(e) => update('longitude', e.target.value)} placeholder="80.7603" inputMode="decimal" />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass()}>Subtitle</label>
            <input className={inputClass()} value={form.subtitle} onChange={(e) => update('subtitle', e.target.value)} placeholder="UNESCO fortress, frescoes and royal gardens" />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass()}>Description</label>
            <textarea className={`${inputClass()} min-h-[100px]`} value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Short premium description for mobile detail page" />
          </div>
          <div>
            <label className={labelClass()}>Best Time</label>
            <input className={inputClass()} value={form.bestTime} onChange={(e) => update('bestTime', e.target.value)} placeholder="Sunrise" />
          </div>
          <div>
            <label className={labelClass()}>Duration</label>
            <input className={inputClass()} value={form.duration} onChange={(e) => update('duration', e.target.value)} placeholder="3-4 hrs" />
          </div>
          <div>
            <label className={labelClass()}>Luxury Tag</label>
            <input className={inputClass()} value={form.luxuryTag} onChange={(e) => update('luxuryTag', e.target.value)} placeholder="Private heritage guide" />
          </div>
          <div>
            <label className={labelClass()}>Status</label>
            <select className={inputClass()} value={form.status} onChange={(e) => update('status', e.target.value as PublishStatus)}>
              {publishStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className={labelClass()}>Image URL</label>
            <input className={inputClass()} value={form.imageUrl} onChange={(e) => update('imageUrl', e.target.value)} placeholder="https://..." />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
          <button onClick={() => update('featured', !form.featured)} className={`rounded-2xl px-4 py-3 border flex items-center justify-center gap-2 ${form.featured ? 'bg-gold text-bg-deep border-gold' : 'bg-white/5 text-white/70 border-white/10'}`}>
            <Star size={16} /> Featured
          </button>
          <button onClick={() => update('familyFriendly', !form.familyFriendly)} className={`rounded-2xl px-4 py-3 border ${form.familyFriendly ? 'bg-gold text-bg-deep border-gold' : 'bg-white/5 text-white/70 border-white/10'}`}>Family Friendly</button>
          <button onClick={() => update('halalFriendly', !form.halalFriendly)} className={`rounded-2xl px-4 py-3 border ${form.halalFriendly ? 'bg-gold text-bg-deep border-gold' : 'bg-white/5 text-white/70 border-white/10'}`}>Halal Friendly</button>
        </div>

        <div className="mt-5 rounded-2xl bg-black/20 border border-white/10 p-4">
          <p className={`text-sm ${coordinatePreview.includes('invalid') ? 'text-red-300' : 'text-white/55'}`}>{coordinatePreview}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="text-xs rounded-full bg-white/5 px-3 py-2 text-white/60 hover:text-gold" onClick={() => fillSample({ title: 'Sigiriya Rock Fortress', category: 'Heritage', location: 'Sigiriya', district: 'Matale', province: 'Central Province', latitude: '7.9570', longitude: '80.7603', rating: '4.9', subtitle: 'UNESCO fortress, frescoes and royal gardens' })}>Sigiriya sample</button>
            <button className="text-xs rounded-full bg-white/5 px-3 py-2 text-white/60 hover:text-gold" onClick={() => fillSample({ title: 'Yala National Park', category: 'Wildlife', location: 'Yala', district: 'Hambantota', province: 'Southern Province', latitude: '6.3725', longitude: '81.5207', rating: '4.9', subtitle: 'Leopard safari and luxury camps' })}>Yala sample</button>
            <button className="text-xs rounded-full bg-white/5 px-3 py-2 text-white/60 hover:text-gold" onClick={() => fillSample({ title: 'Galle Fort', category: 'Heritage', location: 'Galle', district: 'Galle', province: 'Southern Province', latitude: '6.0269', longitude: '80.2170', rating: '4.9', subtitle: 'Colonial fort, boutique lanes and ocean walls' })}>Galle sample</button>
          </div>
        </div>

        {message && <p className="mt-4 text-sm text-gold">{message}</p>}

        <button onClick={savePOI} disabled={saving} className="mt-5 w-full bg-gradient-to-r from-gold-dark to-gold rounded-2xl py-4 text-bg-deep font-bold flex items-center justify-center gap-2 disabled:opacity-60">
          {saving ? <Save size={18} className="animate-pulse" /> : <Plus size={18} />} {saving ? 'Saving POI...' : 'Save POI with exact map pin'}
        </button>
      </div>

      <div className="dark-glass rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Published POIs</h2>
            <p className="text-white/35 text-xs mt-1">Only published POIs appear in mobile app.</p>
          </div>
          <button onClick={loadItems} className="text-xs text-gold">Refresh</button>
        </div>
        <div className="space-y-3">
          {items.length === 0 && <p className="text-white/35 text-sm">No Firebase POIs loaded yet.</p>}
          {items.slice(0, 20).map((item) => (
            <div key={item.id} className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-white">{item.title || (item as any).name}</h3>
                <p className="text-white/40 text-xs mt-1">{item.category} · {item.location} · {item.latitude}, {item.longitude}</p>
                <p className="text-gold text-[10px] uppercase tracking-widest mt-2">{item.status || 'published'}</p>
              </div>
              <button onClick={() => toggleStatus(item)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold shrink-0">
                {item.status === 'published' ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
