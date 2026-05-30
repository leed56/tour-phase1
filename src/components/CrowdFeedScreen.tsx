import { useEffect, useState, type ReactNode } from 'react';
import { Flame, MapPin, Sparkles, Users } from 'lucide-react';
import { premiumPOIs } from '../data/poiData';
import { getPublicPOIListings } from '../services/publicContentRepository';
import { subscribePublishedInventory } from '../services/firestoreSync';
import type { PublicPOI } from '../services/publicContent';

interface Props {
  onBack: () => void;
}

const categories = ['All', 'Heritage', 'Beach', 'Wildlife', 'Hill Country', 'Religious'];

export default function CrowdFeedScreen({ onBack }: Props) {
  const [pois, setPois] = useState<PublicPOI[]>(premiumPOIs as PublicPOI[]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [syncStatus, setSyncStatus] = useState('Loading trending places...');

  useEffect(() => {
    let mounted = true;

    getPublicPOIListings()
      .then((items) => {
        if (!mounted || !items.length) return;
        setPois(items);
        setSyncStatus(`Loaded ${items.length} trending places`);
      })
      .catch((error) => {
        console.warn('Using fallback crowd feed POIs', error);
        if (mounted) setSyncStatus('Using fallback trending places');
      });

    const unsubscribe = subscribePublishedInventory<PublicPOI>(
      'pois',
      ({ items, status }) => {
        if (!mounted) return;
        if (status === 'firebase' && items.length) {
          setPois(items);
          setSyncStatus(`Live Firebase sync - ${items.length} places`);
          return;
        }
        if (status === 'fallback') setSyncStatus('Using fallback trending places');
      },
      (error) => {
        console.warn('Crowd feed realtime sync fallback', error);
        if (mounted) setSyncStatus('Crowd feed sync fallback active');
      },
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const featured = pois
    .filter((poi) => activeCategory === 'All' || poi.category === activeCategory)
    .slice(0, 12);

  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-bg-deep px-6 pt-14 pb-32">
      <button onClick={onBack} className="mb-5 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/80">
        Back
      </button>

      <div className="luxury-card luxury-border gold-luxury-glow mb-6 rounded-[2rem] p-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Flame size={22} />
        </div>
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Live Crowd Feed</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold leading-tight text-white">
          Trending luxury places
        </h1>
        <p className="mt-4 text-sm leading-7 text-white/60">
          Discover premium points of interest with crowd level, best time, category, and AI-style recommendations.
        </p>
        <p className="mt-3 text-xs text-gold">{syncStatus}</p>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveCategory(tab)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs ${activeCategory === tab ? 'border-gold bg-gold text-black' : 'border-gold/20 bg-gold/10 text-gold'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {featured.map((poi, index) => (
          <article key={poi.id} className="luxury-card luxury-border gold-luxury-glow overflow-hidden rounded-[2rem]">
            <div className="relative h-72 overflow-hidden">
              <img src={poi.image} alt={poi.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
              <div className="gold-shimmer absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-black">
                #{index + 1} Trending
              </div>
              <div className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs text-white backdrop-blur-xl">
                {poi.rating} star
              </div>
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs uppercase tracking-widest text-gold">{poi.category}</p>
                <h2 className="serif-heading mt-1 text-3xl font-bold text-white">{poi.name}</h2>
                <div className="mt-3 flex items-center gap-2 text-sm text-white/70">
                  <MapPin size={15} className="text-gold" />
                  {poi.region}
                </div>
              </div>
            </div>

            <div className="p-5">
              <p className="text-sm leading-7 text-white/60">{poi.shortDescription}</p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Info icon={<Users size={15} />} label="Crowd" value={poi.crowdLevel} />
                <Info icon={<Sparkles size={15} />} label="Best time" value={poi.bestTime} />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {poi.tags.map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-white/60">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Info({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="mb-2 flex items-center gap-2 text-gold">{icon}<span className="text-[10px] uppercase tracking-widest">{label}</span></div>
      <p className="text-sm text-white/75">{value}</p>
    </div>
  );
}
