import { useEffect, useState } from 'react';
import { MessageCircle, Users } from 'lucide-react';
import { vehicleRentals } from '../data/travelBusinessData';
import { getPublicVehicleListings } from '../services/publicContentRepository';
import { PublicVehicleRental } from '../services/publicContent';

interface Props {
  onBack: () => void;
}

const whatsappNumber = '94770000000';

export default function VehicleRentalScreen({ onBack }: Props) {
  const [vehicles, setVehicles] = useState<PublicVehicleRental[]>(vehicleRentals as PublicVehicleRental[]);

  useEffect(() => {
    let mounted = true;
    getPublicVehicleListings()
      .then((items) => {
        if (mounted && items.length) setVehicles(items);
      })
      .catch((error) => {
        console.warn('Using fallback vehicle listings', error);
      });
    return () => { mounted = false; };
  }, []);

  const openWhatsApp = (vehicleName: string) => {
    const text = encodeURIComponent(`Hello, I want to book vehicle rental: ${vehicleName}`);
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-bg-deep px-6 pt-14 pb-32">
      <button onClick={onBack} className="mb-5 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/80">
        Back
      </button>

      <div className="luxury-card luxury-border gold-luxury-glow mb-6 rounded-[2rem] p-6">
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Private Chauffeur</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold leading-tight text-white">
          Luxury vehicle rental
        </h1>
        <p className="mt-4 text-sm leading-7 text-white/60">
          Premium cars, vans, and SUVs with private chauffeur support for Sri Lanka tours.
        </p>
      </div>

      <div className="space-y-5">
        {vehicles.map((vehicle) => (
          <div key={vehicle.id} className="luxury-card luxury-border gold-luxury-glow overflow-hidden rounded-[2rem]">
            <div className="relative h-52 overflow-hidden">
              <img src={vehicle.image} alt={vehicle.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
              <div className="gold-shimmer absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-black">
                {vehicle.featured ? 'Featured Chauffeur' : 'Chauffeur'}
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-xs text-gold">{vehicle.type}</p>
                <h2 className="serif-heading text-2xl font-bold text-white">{vehicle.name}</h2>
              </div>
            </div>

            <div className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-white/60">
                  <Users size={16} className="text-gold" />
                  {vehicle.seats} seats
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gold">${vehicle.pricePerDay}</p>
                  <p className="text-[10px] uppercase tracking-widest text-white/40">per day</p>
                </div>
              </div>

              <p className="mb-4 text-sm leading-7 text-white/60">Best for: {vehicle.bestFor}</p>

              <div className="mb-5 flex flex-wrap gap-2">
                {vehicle.features.map((feature) => (
                  <span key={feature} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-white/65">
                    {feature}
                  </span>
                ))}
              </div>

              <button
                onClick={() => openWhatsApp(vehicle.name)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-500 py-4 font-bold text-black shadow-xl shadow-green-500/10"
              >
                <MessageCircle size={18} />
                Book via WhatsApp
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
