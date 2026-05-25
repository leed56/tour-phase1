import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { POIMapPoint, poiMapPoints } from '../data/poiMapData';
import { getPublicPOIMapPoints, toMapPoint } from '../services/publicPoiMapAdapter';
import { subscribePublishedInventory } from '../services/firestoreSync';
import type { PublicPOI } from '../services/publicContent';

interface Props {
  onBack: () => void;
}

export default function SriLankaMapScreen({ onBack }: Props) {
  const [points, setPoints] = useState<POIMapPoint[]>(poiMapPoints);
  const [selected, setSelected] = useState<POIMapPoint>(poiMapPoints[0]);
  const [syncStatus, setSyncStatus] = useState('Loading POIs...');

  useEffect(() => {
    let mounted = true;

    getPublicPOIMapPoints()
      .then((items) => {
        if (!mounted || !items.length) return;
        setPoints(items);
        setSelected(items[0]);
        setSyncStatus(`Loaded ${items.length} POIs`);
      })
      .catch((error) => {
        console.warn('Using fallback POI map points', error);
        if (mounted) setSyncStatus('Using fallback POIs');
      });

    const unsubscribe = subscribePublishedInventory<PublicPOI>(
      'pois',
      ({ items, status }) => {
        if (!mounted) return;
        if (status === 'firebase' && items.length) {
          const mapped = items.map(toMapPoint);
          setPoints(mapped);
          setSelected((current) => mapped.find((point) => point.id === current.id) || mapped[0]);
          setSyncStatus(`Live Firebase sync · ${mapped.length} POIs`);
          return;
        }
        if (status === 'fallback') setSyncStatus('Using fallback POIs');
      },
      (error) => {
        console.warn('POI map realtime sync fallback', error);
        if (mounted) setSyncStatus('POI sync fallback active');
      },
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-bg-deep px-6 pt-14 pb-32">
      <button onClick={onBack} className="mb-5 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/80">
        Back
      </button>

      <div className="mb-5">
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Luxury POI Explorer</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold leading-tight text-white">
          Sri Lanka premium map
        </h1>
        <p className="mt-3 text-xs text-gold">{syncStatus}</p>
      </div>

      <div className="luxury-card luxury-border gold-luxury-glow relative overflow-hidden rounded-[2rem] p-4">
        <div className="relative h-[650px] overflow-hidden rounded-[1.7rem] bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.18),transparent_55%)]">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/1/11/Sri_Lanka_location_map.svg"
            alt="Sri Lanka map"
            className="absolute inset-0 h-full w-full object-contain opacity-80"
          />

          {points.map((poi) => (
            <button
              key={poi.id}
              onClick={() => setSelected(poi)}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${poi.x}%`, top: `${poi.y}%` }}
            >
              <div className="flex flex-col items-center">
                <div className="gold-luxury-glow flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-black/80 text-gold">
                  <MapPin size={18} />
                </div>
                <span className="mt-1 rounded-full bg-black/70 px-2 py-1 text-[10px] text-white">
                  {poi.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="luxury-card mt-6 rounded-[2rem] p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-gold">{selected.category}</p>
            <h2 className="serif-heading text-2xl font-bold text-white">
              {selected.name}
            </h2>
          </div>
          <span className="rounded-full border border-gold/20 bg-gold/10 px-3 py-1 text-xs text-gold">
            Crowd {selected.crowdLevel}
          </span>
        </div>

        <p className="text-sm text-white/60">
          {selected.region} · Luxury curated point of interest in Sri Lanka.
        </p>
      </div>
    </div>
  );
}
