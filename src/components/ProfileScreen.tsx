import { FavoriteItem } from '../types';

interface Props {
  favorites: FavoriteItem[];
}

export default function ProfileScreen({ favorites }: Props) {
  const destinations = favorites.filter((item) => item.type === 'destination').length;
  const hotels = favorites.filter((item) => item.type === 'hotel').length;
  const packages = favorites.filter((item) => item.type === 'package').length;

  return (
    <div className="no-scrollbar h-full overflow-y-auto px-6 pt-14 pb-32">
      <div className="luxury-card luxury-border gold-luxury-glow rounded-[2rem] p-6">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-4xl">
          🦁
        </div>
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Royal Traveller</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold text-white">Guest Profile</h1>
        <p className="mt-4 text-sm leading-7 text-white/60">
          Your saved luxury destinations, hotels, and private journeys appear here.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Stat label="Places" value={destinations} />
        <Stat label="Hotels" value={hotels} />
        <Stat label="Trips" value={packages} />
      </div>

      <div className="luxury-card mt-6 rounded-[2rem] p-5">
        <h2 className="serif-heading text-2xl font-bold text-white">Saved Collection</h2>
        {favorites.length === 0 ? (
          <p className="mt-4 text-sm leading-7 text-white/55">
            Tap the heart icon on destinations, hotels, or packages to build your private travel collection.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {favorites.map((item) => (
              <div key={`${item.type}-${item.id}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/75">
                {item.type.toUpperCase()} · {item.id}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="luxury-card rounded-2xl p-4 text-center">
      <p className="text-2xl font-bold text-gold">{value}</p>
      <p className="mt-1 text-[10px] uppercase tracking-widest text-white/45">{label}</p>
    </div>
  );
}
