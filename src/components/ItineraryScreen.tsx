import { Calendar, Hotel, MapPin } from 'lucide-react';
import { affiliateLinks, sampleItinerary } from '../data/travelBusinessData';

interface Props {
  onBack: () => void;
}

export default function ItineraryScreen({ onBack }: Props) {
  const bookingLink = affiliateLinks[0];

  return (
    <div className="no-scrollbar h-full overflow-y-auto px-6 pt-14 pb-32">
      <button onClick={onBack} className="mb-6 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/80">
        Back
      </button>

      <div className="luxury-card luxury-border gold-luxury-glow rounded-[2rem] p-6">
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">AI Itinerary</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold leading-tight text-white">
          7-Day Sri Lanka Grand Journey
        </h1>
        <p className="mt-4 text-sm leading-7 text-white/60">
          A premium mock itinerary for luxury travellers, families, and private chauffeur tours.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {sampleItinerary.map((day) => (
          <div key={day.day} className="luxury-card rounded-[1.7rem] p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gold text-sm font-bold text-black">
                {day.day}
              </div>
              <div>
                <p className="text-xs text-gold">Day {day.day}</p>
                <h2 className="serif-heading text-xl font-bold text-white">{day.title}</h2>
              </div>
            </div>

            <div className="mb-3 flex items-center gap-2 text-sm text-white/55">
              <MapPin size={15} className="text-gold" />
              {day.route}
            </div>

            <div className="mb-3 flex items-center gap-2 text-sm text-white/55">
              <Hotel size={15} className="text-gold" />
              {day.hotelSuggestion}
            </div>

            <div className="mb-4 flex items-center gap-2 text-sm text-white/55">
              <Calendar size={15} className="text-gold" />
              {day.mealPlan}
            </div>

            <div className="space-y-2">
              {day.highlights.map((highlight) => (
                <p key={highlight} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                  {highlight}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>

      <a
        href={bookingLink.url}
        target="_blank"
        rel="noreferrer"
        className="gold-shimmer gold-luxury-glow mt-6 block rounded-2xl py-4 text-center font-bold text-black"
      >
        {bookingLink.label}
      </a>
    </div>
  );
}
