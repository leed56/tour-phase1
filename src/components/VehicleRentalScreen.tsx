import { useEffect, useState } from 'react';
import { MessageCircle, Users } from 'lucide-react';
import { vehicleRentals } from '../data/travelBusinessData';
import { getPublicVehicleListings } from '../services/publicContentRepository';
import { PublicVehicleRental } from '../services/publicContent';
import { subscribePublishedInventory } from '../services/firestoreSync';
import {
  buildWhatsAppUrl,
  defaultBookingSettings,
  getBookingSettings,
  type BookingSettings,
} from '../services/bookingSettingsService';

interface Props {
  onBack: () => void;
}

export default function VehicleRentalScreen({ onBack }: Props) {
  const [vehicles, setVehicles] = useState<PublicVehicleRental[]>(vehicleRentals as PublicVehicleRental[]);
  const [bookingSettings, setBookingSettings] = useState<BookingSettings>(defaultBookingSettings);
  const [syncStatus, setSyncStatus] = useState('Loading vehicles...');

  useEffect(() => {
    let mounted = true;

    getPublicVehicleListings()
      .then((items) => {
        if (mounted && items.length) {
          setVehicles(items);
          setSyncStatus(`Loaded ${items.length} vehicles`);
        }
      })
      .catch((error) => {
        console.warn('Using fallback vehicle listings', error);
        if (mounted) setSyncStatus('Using fallback vehicles');
      });

    const unsubscribe = subscribePublishedInventory<PublicVehicleRental>(
      'vehicles',
      ({ items, status }) => {
        if (!mounted) return;
        if (status === 'firebase' && items.length) {
          setVehicles(items);
          setSyncStatus(`Live Firebase sync · ${items.length} vehicles`);
          return;
        }
        if (status === 'fallback') setSyncStatus('Using fallback vehicles');
      },
      (error) => {
        console.warn('Vehicle realtime sync fallback', error);
        if (mounted) setSyncStatus('Vehicle sync fallback active');
      },
    );

    getBookingSettings()
      .then((settings) => {
        if (mounted) setBookingSettings(settings);
      })
      .catch((error) => {
        console.warn('Using fallback booking settings', error);
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const openWhatsApp = (vehicleName: string) => {
    const text = `Hello, I want to book vehicle rental: ${vehicleName}`;
    window.open(buildWhatsAppUrl(bookingSettings.whatsappNumber, text), '_blank');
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
        <p className="mt-3 text-xs text-gold">{syncStatus}</p>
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

              {bookingSettings.whatsappEnabled ? (
                <button
                  onClick={() => openWhatsApp(vehicle.name)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-500 py-4 font-bold text-black shadow-xl shadow-green-500/10"
                >
                  <MessageCircle size={18} />
                  Book via WhatsApp
                </button>
              ) : (
                <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/55">
                  WhatsApp booking is currently paused. Send a quote request and the concierge team will reply by email or phone.
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
