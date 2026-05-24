import { useEffect, useState, type ReactNode } from 'react';
import { Hotel, Link, LogOut, MapPin, MessageCircle, Package, Settings, Shield, Users } from 'lucide-react';
import { affiliateLinks, vehicleRentals } from '../data/travelBusinessData';
import { hotels, tourPackages } from '../data/premiumContent';
import { premiumPOIs } from '../data/poiData';
import { ADMIN_STORE_CHANGED_EVENT, adminStoreKeys, readAdminData } from '../services/adminStore';
import { getBookingInquiryStats } from '../services/bookingInquiryService';
import AdminHotelManager from './AdminHotelManager';
import AdminPackageManager from './AdminPackageManager';
import AdminPOIManager from './AdminPOIManager';
import AdminVehicleManager from './AdminVehicleManager';
import AdminInquiryInbox from './AdminInquiryInbox';

interface Props {
  onBack: () => void;
}

function getInventoryStats() {
  return {
    hotels: readAdminData(adminStoreKeys.hotels, hotels).length,
    packages: readAdminData(adminStoreKeys.packages, tourPackages).length,
    pois: readAdminData(adminStoreKeys.pois, premiumPOIs).length,
    vehicles: readAdminData(adminStoreKeys.vehicles, vehicleRentals).length,
    affiliates: affiliateLinks.length,
    whatsapp: 1,
  };
}

async function getAdminStats() {
  const inquiries = await getBookingInquiryStats();
  return {
    ...getInventoryStats(),
    inquiries: inquiries.total,
    newInquiries: inquiries.new,
    confirmedInquiries: inquiries.confirmed,
  };
}

export default function AdminDashboardScreen({ onBack }: Props) {
  const [stats, setStats] = useState({
    ...getInventoryStats(),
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

  const logout = () => {
    sessionStorage.removeItem('crt_admin_logged_in');
    window.location.href = '/admin';
  };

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
                Local admin CMS for hotels, packages, POIs, vehicles, affiliate links, and booking settings. This is ready for Firebase/Supabase connection later.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-gold/20 bg-gold/10 p-5 text-sm leading-6 text-white/70">
              <p className="font-semibold text-gold">Current mode</p>
              <p className="mt-2">Local storage CMS. Images can be uploaded as browser previews or pasted as URLs.</p>
            </div>
          </div>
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

        <AdminInquiryInbox />

        <div className="grid gap-6 xl:grid-cols-2">
          <AdminHotelManager />
          <AdminPackageManager />
          <AdminPOIManager />
          <AdminVehicleManager />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <AdminAction title="Affiliate link manager" subtitle="Add Booking.com, hotel partner, and travel insurance links." />
          <AdminAction title="Booking settings" subtitle="Set WhatsApp number, email, deposit rules, and inquiry form text." />
        </div>
      </div>
    </div>
  );
}

function AdminStat({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="luxury-card rounded-[1.6rem] p-4">
      <div className="mb-3 text-gold">{icon}</div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="mt-1 text-[10px] uppercase tracking-widest text-white/45">{label}</p>
    </div>
  );
}

function AdminAction({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <button className="luxury-card flex w-full items-center gap-4 rounded-[1.6rem] p-4 text-left hover:border-gold/30">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold">
        <Settings size={18} />
      </div>
      <div>
        <h3 className="font-semibold text-white">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-white/50">{subtitle}</p>
      </div>
    </button>
  );
}
