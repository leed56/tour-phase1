import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, Heart, Hotel, MapPin, Package, Share2, Sparkles, Star } from 'lucide-react';
import OnboardingScreen from './components/OnboardingScreen';
import AuthScreen from './components/AuthScreen';
import PremiumToast from './components/PremiumToast';
import PremiumBottomNav from './components/PremiumBottomNav';
import { destinations, hotels, onboardingSlides, tourPackages } from './data/premiumContent';
import { createTranslator } from './i18n/translations';
import { Destination, FavoriteItem, Hotel as HotelType, Screen, TourPackage } from './types';

export default function AppPremium() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [toast, setToast] = useState('');
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [selectedDestination, setSelectedDestination] = useState<Destination>(destinations[0]);
  const [selectedHotel, setSelectedHotel] = useState<HotelType>(hotels[0]);
  const [selectedPackage, setSelectedPackage] = useState<TourPackage>(tourPackages[0]);
  const t = useMemo(() => createTranslator('en'), []);

  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => setScreen('onboarding'), 1800);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const isFavorite = (id: string, type: FavoriteItem['type']) => favorites.some((item) => item.id === id && item.type === type);

  const toggleFavorite = (id: string, type: FavoriteItem['type']) => {
    const saved = isFavorite(id, type);
    setFavorites(saved ? favorites.filter((item) => !(item.id === id && item.type === type)) : [...favorites, { id, type }]);
    showToast(saved ? 'Removed from your luxury collection' : 'Saved to your luxury collection');
  };

  const shareText = async (title: string) => {
    const text = `Ceylon Royal Travels: ${title}`;
    if (navigator.share) await navigator.share({ title, text });
    else await navigator.clipboard.writeText(text);
    showToast('Share details copied');
  };

  if (screen === 'splash') return <Splash />;

  if (screen === 'onboarding') {
    return (
      <Frame>
        <OnboardingScreen
          slide={onboardingSlides[onboardingIndex]}
          index={onboardingIndex}
          total={onboardingSlides.length}
          onSkip={() => setScreen('login')}
          onNext={() => onboardingIndex === onboardingSlides.length - 1 ? setScreen('login') : setOnboardingIndex(onboardingIndex + 1)}
          t={t}
        />
      </Frame>
    );
  }

  if (screen === 'login') {
    return (
      <Frame>
        <AuthScreen onSuccess={(message) => { showToast(message); setScreen('home'); }} t={t} />
        <PremiumToast message={toast} />
      </Frame>
    );
  }

  const showBottomNav = ['home', 'explore', 'hotels', 'packages', 'profile'].includes(screen);

  return (
    <Frame>
      {screen === 'home' && <Home onNavigate={setScreen} />}
      {screen === 'explore' && <Explore onBack={() => setScreen('home')} onOpen={(item) => { setSelectedDestination(item); setScreen('destination-detail'); }} />}
      {screen === 'destination-detail' && <DestinationDetail item={selectedDestination} onBack={() => setScreen('explore')} favorite={isFavorite(selectedDestination.id, 'destination')} onFavorite={() => toggleFavorite(selectedDestination.id, 'destination')} onShare={() => shareText(selectedDestination.name)} />}
      {screen === 'hotels' && <Hotels onBack={() => setScreen('home')} onOpen={(item) => { setSelectedHotel(item); setScreen('hotel-detail'); }} />}
      {screen === 'hotel-detail' && <HotelDetail item={selectedHotel} onBack={() => setScreen('hotels')} favorite={isFavorite(selectedHotel.id, 'hotel')} onFavorite={() => toggleFavorite(selectedHotel.id, 'hotel')} onShare={() => shareText(selectedHotel.name)} />}
      {screen === 'packages' && <Packages onBack={() => setScreen('home')} onOpen={(item) => { setSelectedPackage(item); setScreen('package-detail'); }} />}
      {screen === 'package-detail' && <PackageDetail item={selectedPackage} onBack={() => setScreen('packages')} favorite={isFavorite(selectedPackage.id, 'package')} onFavorite={() => toggleFavorite(selectedPackage.id, 'package')} onShare={() => shareText(selectedPackage.title)} />}

      {showBottomNav && <PremiumBottomNav active={screen} onNavigate={setScreen} />}

      <PremiumToast message={toast} />
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return <div className="flex h-screen w-full items-center justify-center bg-black"><div className="relative h-full max-h-[932px] w-full max-w-[430px] overflow-hidden bg-bg-deep text-white md:rounded-[54px]">{children}</div></div>;
}

function Splash() {
  return <Frame><div className="flex h-full flex-col items-center justify-center bg-bg-deep"><div className="mb-8 rounded-full border border-gold/40 bg-gold/10 p-8 text-6xl">🦁</div><p className="cinzel text-xs uppercase tracking-[0.4em] text-gold">Ceylon Royal Travels</p><h1 className="serif-heading mt-4 text-5xl font-bold">SRI LANKA</h1></div></Frame>;
}

function Home({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return <Scroll><p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Luxury Travel Companion</p><h1 className="serif-heading mt-3 text-4xl font-bold">Plan your royal Sri Lanka journey</h1><div className="mt-8 grid grid-cols-2 gap-4"><HomeTile icon={<MapPin />} label="Destinations" onClick={() => onNavigate('explore')} /><HomeTile icon={<Hotel />} label="Hotels" onClick={() => onNavigate('hotels')} /><HomeTile icon={<Package />} label="Packages" onClick={() => onNavigate('packages')} /><HomeTile icon={<Sparkles />} label="AI Planner" onClick={() => onNavigate('packages')} /></div><HeroCard /></Scroll>;
}

function HomeTile({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return <button onClick={onClick} className="rounded-[2rem] border border-gold/20 bg-bg-card p-5 text-left shadow-xl"><div className="mb-5 text-gold">{icon}</div><span className="font-semibold">{label}</span></button>;
}

function HeroCard() {
  return <div className="mt-8 rounded-[2rem] border border-gold/20 bg-gold/10 p-6"><p className="text-sm text-white/60">Private chauffeur, luxury hotels, halal-friendly support, and AI-created itineraries.</p></div>;
}

function Explore({ onBack, onOpen }: { onBack: () => void; onOpen: (d: Destination) => void }) {
  return <List title="Explore Destinations" onBack={onBack}>{destinations.map((item) => <div key={item.id}><Card title={item.name} sub={item.region} image={item.image} rating={item.rating} onClick={() => onOpen(item)} /></div>)}</List>;
}

function Hotels({ onBack, onOpen }: { onBack: () => void; onOpen: (h: HotelType) => void }) {
  return <List title="Luxury Hotels" onBack={onBack}>{hotels.map((item) => <div key={item.id}><Card title={item.name} sub={`From $${item.price}/night`} image={item.image} rating={item.rating} onClick={() => onOpen(item)} /></div>)}</List>;
}

function Packages({ onBack, onOpen }: { onBack: () => void; onOpen: (p: TourPackage) => void }) {
  return <List title="Tour Packages" onBack={onBack}>{tourPackages.map((item) => <div key={item.id}><Card title={item.title} sub={`${item.days} · From $${item.priceFrom}`} image={item.image} rating={item.rating} onClick={() => onOpen(item)} /></div>)}</List>;
}

function List({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return <Scroll><Back onClick={onBack} /><h1 className="serif-heading mb-6 mt-6 text-4xl font-bold">{title}</h1><div className="space-y-5">{children}</div></Scroll>;
}

function Card({ title, sub, image, rating, onClick }: { title: string; sub: string; image: string; rating: number; onClick: () => void }) {
  return <button onClick={onClick} className="group w-full overflow-hidden rounded-[2rem] border border-white/10 bg-bg-card text-left"><div className="relative h-52 overflow-hidden"><img src={image} className="h-full w-full object-cover transition-transform group-hover:scale-105" /><div className="absolute right-4 top-4 rounded-full bg-black/50 px-3 py-1 text-xs"><Star size={12} className="mr-1 inline fill-gold text-gold" />{rating}</div></div><div className="p-5"><h2 className="serif-heading text-2xl font-bold">{title}</h2><p className="mt-2 text-sm text-white/50">{sub}</p></div></button>;
}

function DestinationDetail(props: DetailProps<Destination>) { return <Detail title={props.item.name} image={props.item.image} sub={props.item.region} body={props.item.description} points={props.item.highlights} {...props} />; }
function HotelDetail(props: DetailProps<HotelType>) { return <Detail title={props.item.name} image={props.item.image} sub={`$${props.item.price}/night · ${props.item.location}`} body={props.item.special} points={props.item.amenities} {...props} />; }
function PackageDetail(props: DetailProps<TourPackage>) { return <Detail title={props.item.title} image={props.item.image} sub={`${props.item.days} · From $${props.item.priceFrom}`} body={`${props.item.hotelClass} · ${props.item.vehicleType} · ${props.item.mealPlan}`} points={props.item.itinerary} {...props} />; }

type DetailProps<T> = { item: T; onBack: () => void; favorite: boolean; onFavorite: () => void; onShare: () => void };

function Detail({ title, image, sub, body, points, onBack, favorite, onFavorite, onShare }: { title: string; image: string; sub: string; body: string; points: string[]; onBack: () => void; favorite: boolean; onFavorite: () => void; onShare: () => void }) {
  return <div className="h-full overflow-y-auto pb-28"><div className="relative h-80"><img src={image} className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-bg-deep to-black/10" /><div className="absolute left-6 right-6 top-8 flex justify-between"><Back onClick={onBack} /><div className="flex gap-3"><Round onClick={onFavorite}><Heart className={favorite ? 'fill-gold text-gold' : ''} size={18} /></Round><Round onClick={onShare}><Share2 size={18} /></Round></div></div></div><div className="px-6"><p className="text-sm text-gold">{sub}</p><h1 className="serif-heading mt-2 text-4xl font-bold">{title}</h1><p className="mt-5 text-sm leading-7 text-white/60">{body}</p><div className="mt-6 space-y-3">{points.map((point) => <div key={point} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/75">{point}</div>)}</div><button className="mt-8 w-full rounded-2xl bg-gold py-4 font-bold text-black">Book / Customize</button></div></div>;
}

function Back({ onClick }: { onClick: () => void }) { return <Round onClick={onClick}><ArrowLeft size={18} /></Round>; }
function Round({ onClick, children }: { onClick: () => void; children: ReactNode }) { return <button onClick={onClick} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/50 backdrop-blur-xl">{children}</button>; }
function Scroll({ children }: { children: ReactNode }) { return <div className="h-full overflow-y-auto px-6 pt-14 pb-32">{children}</div>; }
