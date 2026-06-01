import { useEffect, useState } from 'react';
import { VehicleRental } from '../data/travelBusinessData';
import { PublishStatus } from '../types';
import { draftItem, getPublishBadge, hideItem, publishItem, toggleFeatured } from '../services/adminPublish';
import { adminRepository } from '../services/adminRepository';
import { subscribeCmsRecords } from '../services/firestoreSync';
import AdminImageUpload from './AdminImageUpload';

type AdminVehicleRental = VehicleRental & {
  status?: PublishStatus;
  featured?: boolean;
  updatedAt?: string;
};

export default function AdminVehicleManager() {
  const [items, setItems] = useState<AdminVehicleRental[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('SUV');
  const [price, setPrice] = useState('');
  const [seats, setSeats] = useState('4');
  const [image, setImage] = useState('');
  const [syncStatus, setSyncStatus] = useState('Loading vehicles...');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;

    adminRepository.getVehicles().then((data) => {
      if (isMounted) setItems(data as AdminVehicleRental[]);
    });

    const unsubscribe = subscribeCmsRecords<AdminVehicleRental>(
      'vehicles',
      ({ items: liveItems, status }) => {
        if (!isMounted) return;
        if (status === 'firebase') {
          setItems(liveItems);
          setSyncStatus(`Live Firebase sync · ${liveItems.length} vehicles`);
          return;
        }

        adminRepository.getVehicles().then((data) => {
          if (!isMounted) return;
          setItems(data as AdminVehicleRental[]);
          setSyncStatus(`Fallback local data · ${(data as AdminVehicleRental[]).length} vehicles`);
        });
      },
      (error) => {
        if (isMounted) setSyncStatus(error.message || 'Vehicle sync failed. Using fallback.');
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
    setType('SUV');
    setPrice('');
    setSeats('4');
    setImage('');
  };

  const saveItems = async (next: AdminVehicleRental[]) => {
    setItems(next);
    await adminRepository.saveVehicles(next as VehicleRental[]);
  };

  const updateVehicle = (id: string, updater: (item: AdminVehicleRental) => AdminVehicleRental) => {
    void saveItems(items.map((item) => (item.id === id ? updater(item) : item)));
  };

  const submitVehicle = () => {
    if (!name.trim()) return;
    const existing = editingId ? items.find((item) => item.id === editingId) : undefined;

    const vehicle: AdminVehicleRental = {
      id: editingId || `vehicle-${Date.now()}`,
      name,
      type,
      seats: Number(seats) || 4,
      image: image || 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=900&auto=format&fit=crop',
      pricePerDay: Number(price) || 120,
      features: ['Private chauffeur', 'Air conditioning', 'Airport pickup'],
      bestFor: 'Premium Sri Lanka tours',
      status: existing?.status || 'draft',
      featured: existing?.featured || false,
    };

    if (editingId) {
      void saveItems(items.map((item) => (item.id === editingId ? { ...item, ...vehicle } : item)));
    } else {
      void saveItems([vehicle, ...items]);
    }
    resetForm();
  };

  const beginEdit = (vehicle: AdminVehicleRental) => {
    setEditingId(vehicle.id);
    setName(vehicle.name);
    setType(vehicle.type);
    setSeats(String(vehicle.seats));
    setPrice(String(vehicle.pricePerDay));
    setImage(vehicle.image);
  };

  const deleteVehicle = (id: string) => {
    const vehicle = items.find((item) => item.id === id);
    if (!window.confirm(`Delete vehicle "${vehicle?.name || id}"? This also removes it from Firebase when sync is active.`)) return;
    void saveItems(items.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  const filteredItems = items.filter(
    (vehicle) =>
      vehicle.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="serif-heading text-2xl font-bold text-white">Vehicle Manager</h2>
          <p className="mt-2 text-sm text-white/50">Manage rental vehicles, pricing, images, seats, publish status, and chauffeur packages.</p>
          <p className="mt-2 text-xs text-gold">{syncStatus}</p>
        </div>
        {editingId && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Editing</span>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Vehicle name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={type} onChange={(e) => setType(e.target.value)} placeholder="Type" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={seats} onChange={(e) => setSeats(e.target.value)} placeholder="Seats" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price/day" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white font-sans" />
      </div>

      <div className="mt-4">
        <AdminImageUpload label="Vehicle image" value={image} onChange={setImage} folder="vehicles" />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={submitVehicle} className="gold-shimmer rounded-2xl px-5 py-3 font-bold text-black font-sans">{editingId ? 'Update Vehicle' : 'Add Vehicle'}</button>
        {editingId && <button onClick={resetForm} className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/70 font-sans">Cancel</button>}
      </div>

      <div className="mt-6 border-t border-white/10 pt-5 font-sans">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vehicles by name or type..."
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
          <p className="py-8 text-center text-sm text-white/40">No matching vehicles found.</p>
        ) : (
          filteredItems.map((vehicle) => {
            const badge = getPublishBadge(vehicle.status);
            return (
              <div key={vehicle.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={vehicle.image} alt={vehicle.name} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-white">{vehicle.name}</p>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}>{badge.label}</span>
                        {vehicle.featured && <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">Featured</span>}
                      </div>
                      <p className="text-xs text-white/50">{vehicle.type} · {vehicle.seats} seats · ${vehicle.pricePerDay}/day</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => beginEdit(vehicle)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Edit</button>
                    <button onClick={() => deleteVehicle(vehicle.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300">Delete</button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <button onClick={() => updateVehicle(vehicle.id, publishItem)} className="rounded-xl border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">Publish</button>
                  <button onClick={() => updateVehicle(vehicle.id, draftItem)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">Draft</button>
                  <button onClick={() => updateVehicle(vehicle.id, hideItem)} className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/60">Hide</button>
                  <button onClick={() => updateVehicle(vehicle.id, toggleFeatured)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold">{vehicle.featured ? 'Unfeature' : 'Feature'}</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
