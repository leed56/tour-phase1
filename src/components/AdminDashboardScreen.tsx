import { useEffect, useState, type ReactNode } from 'react';
import { CloudUpload, Hotel, Languages, Link, LogOut, MapPin, MessageCircle, Package, Settings, Shield, Sparkles, Users } from 'lucide-react';
import { affiliateLinks, vehicleRentals } from '../data/travelBusinessData';
import { hotels, tourPackages } from '../data/premiumContent';
import { premiumPOIs } from '../data/poiData';
import { getDashboardHealthLabel, getAdminDashboardSummary, type AdminDashboardSummary } from '../services/adminDashboardStats';
import { ADMIN_STORE_CHANGED_EVENT, adminStoreKeys, readAdminData } from '../services/adminStore';
import { adminRepository } from '../services/adminRepository';
import { getBookingInquiryStats } from '../services/bookingInquiryService';
import { syncInventoryToFirebase } from '../services/firebaseAdminSync';
import { hasFirebaseConfig, getFirebaseAuth } from '../services/firebase';
import AdminHotelManager from './AdminHotelManager';
import AdminPackageManager from './AdminPackageManager';
import AdminPOIManager from './AdminPOIManager';
import AdminVehicleManager from './AdminVehicleManager';
import AdminInquiryInbox from './AdminInquiryInbox';
import AdminAffiliateManager from './AdminAffiliateManager';
import AdminBookingSettings from './AdminBookingSettings';
import AdminModerationQueue from './AdminModerationQueue';

interface Props {
  onBack: () => void;
}

async function loadInventoryCollections() {
  const [adminHotels, adminPackages, adminPois, adminVehicles] = await Promise.all([
    adminRepository.getHotels(),
    adminRepository.getPackages(),
    adminRepository.getPOIs(),
    adminRepository.getVehicles(),
  ]);

  return {
    Hotels: adminHotels,
    Packages: adminPackages,
    POIs: adminPois,
    Vehicles: adminVehicles,
  };
}

function getInventoryCollections() {
  const adminHotels = readAdminData(adminStoreKeys.hotels, hotels);
  const adminPackages = readAdminData(adminStoreKeys.packages, tourPackages);
  const adminPois = readAdminData(adminStoreKeys.pois, premiumPOIs);
  const adminVehicles = readAdminData(adminStoreKeys.vehicles, vehicleRentals);

  return {
    Hotels: adminHotels,
    Packages: adminPackages,
    POIs: adminPois,
    Vehicles: adminVehicles,
  };
}

function getInventoryStats() {
  const collections = getInventoryCollections();
  return {
    hotels: collections.Hotels.length,
    packages: collections.Packages.length,
    pois: collections.POIs.length,
    vehicles: collections.Vehicles.length,
    affiliates: readAdminData(adminStoreKeys.affiliates, affiliateLinks).length,
    whatsapp: 1,
    cms: getAdminDashboardSummary(collections),
  };
}

async function getAdminStats() {
  const [collections, inquiries] = await Promise.all([loadInventoryCollections(), getBookingInquiryStats()]);
  return {
    hotels: collections.Hotels.length,
    packages: collections.Packages.length,
    pois: collections.POIs.length,
    vehicles: collections.Vehicles.length,
    affiliates: readAdminData(adminStoreKeys.affiliates, affiliateLinks).length,
    whatsapp: 1,
    cms: getAdminDashboardSummary(collections),
    inquiries: inquiries.total,
    newInquiries: inquiries.new,
    confirmedInquiries: inquiries.confirmed,
  };
}

const emptyCmsSummary: AdminDashboardSummary = {
  totalItems: 0,
  totalPublished: 0,
  totalDraft: 0,
  totalHidden: 0,
  totalFeatured: 0,
  averageTranslationPercent: 0,
  collections: [],
};

export default function AdminDashboardScreen({ onBack }: Props) {
  const [syncMessage, setSyncMessage] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [stats, setStats] = useState({
    ...getInventoryStats(),
    cms: getInventoryStats().cms || emptyCmsSummary,
    inquiries: 0,
    newInquiries: 0,
    confirmedInquiries: 0,
  });

  useEffect(() => {
    const refreshStats = () => { void getAdminStats().then(setStats); };
    refreshStats();
    window.addEventListener(ADMIN_STORE_CHANGED_EVENT, refreshStats);
    return () => window.removeEventListener(ADMIN_STORE_CHANGED_EVENT, refreshStats);
  }, []);

  const logout = async () => {
    try {
      await getFirebaseAuth()?.signOut();
    } catch (e) {
      setSyncMessage('Could not sign out. Please try again.');
      return;
    }
    sessionStorage.removeItem('crt_admin_logged_in');
    sessionStorage.removeItem('crt_firebase_admin_logged_in_v2');
  };

  const syncToFirebase = async () => {
    if (!hasFirebaseConfig()) {
      setSyncMessage('Firebase config is missing. Add VITE_FIREBASE_* values before syncing.');
      return;
    }

    setIsSyncing(true);
    setSyncMessage('Syncing inventory to Firebase...');
    try {
      const collections = await loadInventoryCollections();
      await Promise.all([
        syncInventoryToFirebase('hotels', collections.Hotels),
        syncInventoryToFirebase('packages', collections.Packages),
        syncInventoryToFirebase('pois', collections.POIs),
        syncInventoryToFirebase('vehicles', collections.Vehicles),
      ]);
      setSyncMessage('Firebase sync completed for hotels, packages, POIs, and vehicles.');
    } catch (error) {
      console.error('Firebase sync failed', error);
      setSyncMessage('Firebase sync failed. Check config, Firestore rules, and console logs.');
    } finally {
      setIsSyncing(false);
    }
  };

  const cmsHealth = getDashboardHealthLabel(stats.cms);

  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-bg-deep px-4 pt-8 pb-32 md:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button onClick={onBack} className="rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/80 hover:border-gold/40">
            Back to app
          </button>
          <button onClick={logout} className="flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-200 hover:bg-red-500/20">
            <LogOut size={16} /> Logout
          </button>
        </div>

        <div className="luxury-card luxury-border gold-luxury-glow mb-6 rounded-[2rem] p-6 lg:p-8">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold">
                <Shield size={22} />
              </div>
              <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Admin Control</p>
              <h1 className="serif-heading mt-3 text-4xl font-bold leading-tight text-white md:text-5xl">
                Tourism inventory manager
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60">
                English-only admin CMS for hotels, packages, POIs, vehicles, affiliate links, and booking settings. Firebase-backed sync keeps public inventory updated with local fallback.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-gold/20 bg-gold/10 p-5 text-sm leading-6 text-white/70">
              <p className="font-semibold text-gold">Current mode</p>
              <p className="mt-2">Firebase CMS when configured, with local fallback for safe editing and demos.</p>
              <p className="mt-3 rounded-full border border-gold/20 bg-black/20 px-3 py-2 text-xs font-semibold text-gold">CMS health: {cmsHealth}</p>
              <button
                onClick={syncToFirebase}
                disabled={isSyncing}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-gold/30 bg-black/30 px-4 py-3 text-sm font-bold text-gold hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CloudUpload size={17} />
                {isSyncing ? 'Syncing...' : 'Sync to Firebase'}
              </button>
              {syncMessage && <p className="mt-3 text-xs leading-5 text-white/60">{syncMessage}</p>}
            </div>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          <AdminStat icon={<Sparkles size={20} />} label="CMS Items" value={stats.cms.totalItems} />
          <AdminStat icon={<Shield size={20} />} label="Published" value={stats.cms.totalPublished} />
          <AdminStat icon={<Settings size={20} />} label="Draft" value={stats.cms.totalDraft} />
          <AdminStat icon={<Users size={20} />} label="Hidden" value={stats.cms.totalHidden} />
          <AdminStat icon={<Sparkles size={20} />} label="Featured" value={stats.cms.totalFeatured} />
          <AdminStat icon={<Languages size={20} />} label="Translation %" value={stats.cms.averageTranslationPercent} suffix="%" />
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          <AdminStat icon={<MessageCircle size={20} />} label="New Leads" value={stats.newInquiries} />
          <AdminStat icon={<Users size={20} />} label="All Inquiries" value={stats.inquiries} />
          <AdminStat icon={<Shield size={20} />} label="Confirmed" value={stats.confirmedInquiries} />
          <AdminStat icon={<Hotel size={20} />} label="Hotels" value={stats.hotels} />
          <AdminStat icon={<Package size={20} />} label="Packages" value={stats.packages} />
          <AdminStat icon={<MapPin size={20} />} label="POIs" value={stats.pois} />
          <AdminStat icon={<Users size={20} />} label="Vehicles" value={stats.vehicles} />
          <AdminStat icon={<Link size={20} />} label="Affiliate" value={stats.affiliates} />
          <AdminStat icon={<MessageCircle size={20} />} label="WhatsApp" value={stats.whatsapp} />
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-4">
          {stats.cms.collections.map((collection) => (
            <div key={collection.label} className="luxury-card rounded-[1.6rem] p-4">
              <p className="font-semibold text-white">{collection.label}</p>
              <p className="mt-2 text-xs text-white/50">{collection.published} published · {collection.draft} draft · {collection.featured} featured</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gold" style={{ width: `${collection.averageTranslationPercent}%` }} />
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-widest text-gold">{collection.averageTranslationPercent}% translation coverage</p>
            </div>
          ))}
        </div>

        <AdminInquiryInbox />

        <AdminModerationQueue />

        <div className="grid gap-6 xl:grid-cols-2">
          <AdminHotelManager />
          <AdminPackageManager />
          <AdminPOIManager />
          <AdminVehicleManager />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <AdminAffiliateManager />
          <AdminBookingSettings />
        </div>
      </div>
    </div>
  );
}

function AdminStat({ icon, label, value, suffix = '' }: { icon: ReactNode; label: string; value: number; suffix?: string }) {
  return (
    <div className="luxury-card rounded-[1.6rem] p-4">
      <div className="mb-3 text-gold">{icon}</div>
      <p className="text-3xl font-bold text-white">{value}{suffix}</p>
      <p className="mt-1 text-[10px] uppercase tracking-widest text-white/45">{label}</p>
    </div>
  );
}

