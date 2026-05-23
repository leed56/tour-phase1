import { Hotel, Link, MapPin, MessageCircle, Package, Settings, Shield, Users } from 'lucide-react';
import { affiliateLinks, vehicleRentals } from '../data/travelBusinessData';
import { hotels, tourPackages } from '../data/premiumContent';
import { premiumPOIs } from '../data/poiData';

interface Props {
  onBack: () => void;
}

export default function AdminDashboardScreen({ onBack }: Props) {
  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-bg-deep px-6 pt-14 pb-32">
      <button onClick={onBack} className="mb-5 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/80">
        Back
      </button>

      <div className="luxury-card luxury-border gold-luxury-glow mb-6 rounded-[2rem] p-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Shield size={22} />
        </div>
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Admin Control</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold leading-tight text-white">
          Tourism inventory manager
        </h1>
        <p className="mt-4 text-sm leading-7 text-white/60">
          Mock admin dashboard for managing hotels, packages, POIs, vehicles, affiliate links, and booking settings.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <AdminStat icon={<Hotel size={20} />} label="Hotels" value={hotels.length} />
        <AdminStat icon={<Package size={20} />} label="Packages" value={tourPackages.length} />
        <AdminStat icon={<MapPin size={20} />} label="POIs" value={premiumPOIs.length} />
        <AdminStat icon={<Users size={20} />} label="Vehicles" value={vehicleRentals.length} />
        <AdminStat icon={<Link size={20} />} label="Affiliate" value={affiliateLinks.length} />
        <AdminStat icon={<MessageCircle size={20} />} label="WhatsApp" value={1} />
      </div>

      <div className="mt-6 space-y-4">
        <AdminAction title="Add / edit hotels" subtitle="Manage photos, room types, Booking.com links, and prices." />
        <AdminAction title="Add / edit tour packages" subtitle="Manage itineraries, prices, inclusions, and booking CTA." />
        <AdminAction title="Add / edit POIs" subtitle="Upload exact images, set category, region, crowd level, and map pin." />
        <AdminAction title="Vehicle rental manager" subtitle="Manage cars, vans, SUV prices, features, and WhatsApp booking text." />
        <AdminAction title="Affiliate link manager" subtitle="Add Booking.com, hotel partner, and travel insurance links." />
        <AdminAction title="Booking settings" subtitle="Set WhatsApp number, email, deposit rules, and inquiry form text." />
      </div>
    </div>
  );
}

function AdminStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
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
    <button className="luxury-card flex w-full items-center gap-4 rounded-[1.6rem] p-4 text-left">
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
