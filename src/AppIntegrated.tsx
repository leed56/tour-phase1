import { useEffect, useMemo, useState } from 'react';
import { Car, Check, Compass, Globe2, Heart, Hotel, Map, MessageCircle, Package, Radio, Route, Sparkles, Star } from 'lucide-react';
import OnboardingScreen from './components/OnboardingScreen';
import AuthScreen from './components/AuthScreen';
import PremiumToast from './components/PremiumToast';
import ProfileScreen from './components/ProfileScreen';
import AIChatScreen from './components/AIChatScreen';
import ItineraryScreen from './components/ItineraryScreen';
import VehicleRentalScreen from './components/VehicleRentalScreen';
import SriLankaMapScreen from './components/SriLankaMapScreen';
import CrowdFeedScreen from './components/CrowdFeedScreen';
import BookingInquiryForm from './components/BookingInquiryForm';
import { destinations, hotels, onboardingSlides, tourPackages } from './data/premiumContent';
import { LANGUAGE_STORAGE_KEY, getLanguageOption, isAppLanguage, supportedLanguages } from './i18n/languages';
import { createTranslator, type TranslationKey } from './i18n/translations';
import { AppLanguage, Destination, FavoriteItem, Hotel as HotelType, Screen, TourPackage } from './types';
import type { BookingInquirySource } from './services/bookingInquiryService';

export default function AppIntegrated() {
  const savedLanguage = typeof window !== 'undefined' ? localStorage.getItem(LANGUAGE_STORAGE_KEY) : null;
  const [screen, setScreen] = useState<Screen>('splash');
  const [language, setLanguage] = useState<AppLanguage>(isAppLanguage(savedLanguage) ? savedLanguage : 'en');
  const t = useMemo(() => createTranslator(language), [language]);
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [toast, setToast] = useState('');
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [selectedDestination, setSelectedDestination] = useState(destinations[0]);
  const [selectedHotel, setSelectedHotel] = useState(hotels[0]);
  const [selectedPackage, setSelectedPackage] = useState(tourPackages[0]);

  useEffect(() => {
    const option = getLanguageOption(language);
    document.documentElement.lang = language;
    document.documentElement.dir = option.direction;
  }, [language]);

  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => setScreen('language'), 1600);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const applyLanguage = (code: AppLanguage, nextScreen?: Screen) => {
    setLanguage(code);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
    setToast(createTranslator(code)('toast.languageSelected'));
    if (nextScreen) setScreen(nextScreen);
  };

  const isFav = (id: string, type: FavoriteItem['type']) => favorites.some((item) => item.id === id && item.type === type);
  const toggleFav = (id: string, type: FavoriteItem['type']) => {
    const saved = isFav(id, type);
    setFavorites(saved ? favorites.filter((item) => !(item.id === id && item.type === type)) : [...favorites, { id, type }]);
    setToast(saved ? t('toast.removed') : t('toast.saved'));
  };

  if (screen === 'splash') return <Frame><Splash /></Frame>;
  if (screen === 'language') return <Frame><LanguageSelect selected={language} onChoose={(code) => applyLanguage(code, 'onboarding')} t={t} /></Frame>;
  if (screen === 'onboarding') return <Frame><OnboardingScreen slide={onboardingSlides[onboardingIndex]} index={onboardingIndex} total={onboardingSlides.length} onSkip={() => setScreen('login')} onNext={() => onboardingIndex === onboardingSlides.length - 1 ? setScreen('login') : setOnboardingIndex(onboardingIndex + 1)} t={t} /><PremiumToast message={toast} /></Frame>;
  if (screen === 'login') return <Frame><AuthScreen onSuccess={(message) => { setToast(message); setScreen('home'); }} t={t} /><PremiumToast message={toast} /></Frame>;

  return (
    <Frame>
      {screen === 'home' && <Home onNavigate={setScreen} t={t} />}
      {screen === 'explore' && <List title={t('list.destinations')} items={destinations} onOpen={(item) => { setSelectedDestination(item as Destination); setScreen('destination-detail'); }} />}
      {screen === 'hotels' && <List title={t('list.hotels')} items={hotels} onOpen={(item) => { setSelectedHotel(item as HotelType); setScreen('hotel-detail'); }} />}
      {screen === 'packages' && <List title={t('list.packages')} items={tourPackages} onOpen={(item) => { setSelectedPackage(item as TourPackage); setScreen('package-detail'); }} />}
      {screen === 'destination-detail' && <Detail id={selectedDestination.id} source="general" title={selectedDestination.name} image={selectedDestination.image} sub={selectedDestination.region} body={selectedDestination.description} points={selectedDestination.highlights} favorite={isFav(selectedDestination.id, 'destination')} onFavorite={() => toggleFav(selectedDestination.id, 'destination')} onSubmitted={setToast} t={t} />}
      {screen === 'hotel-detail' && <Detail id={selectedHotel.id} source="hotel-detail" title={selectedHotel.name} image={selectedHotel.image} sub={`${selectedHotel.location} · $${selectedHotel.price}/night`} body={selectedHotel.special} points={selectedHotel.amenities} favorite={isFav(selectedHotel.id, 'hotel')} onFavorite={() => toggleFav(selectedHotel.id, 'hotel')} onSubmitted={setToast} t={t} />}
      {screen === 'package-detail' && <Detail id={selectedPackage.id} source="package-detail" title={selectedPackage.title} image={selectedPackage.image} sub={`${selectedPackage.days} · From $${selectedPackage.priceFrom}`} body={selectedPackage.mealPlan} points={selectedPackage.itinerary} favorite={isFav(selectedPackage.id, 'package')} onFavorite={() => toggleFav(selectedPackage.id, 'package')} onSubmitted={setToast} t={t} />}
      {screen === 'chat' && <AIChatScreen onBack={() => setScreen('home')} />}
      {screen === 'itinerary' && <ItineraryScreen onBack={() => setScreen('home')} />}
      {screen === 'vehicles' && <VehicleRentalScreen onBack={() => setScreen('home')} />}
      {screen === 'map' && <SriLankaMapScreen onBack={() => setScreen('home')} />}
      {screen === 'feed' && <CrowdFeedScreen onBack={() => setScreen('home')} />}
      {screen === 'profile' && <ProfileScreen favorites={favorites} language={language} onLanguageChange={(code) => applyLanguage(code)} t={t} />}
      <Bottom active={screen} onNavigate={setScreen} />
      <PremiumToast message={toast} />
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="flex h-screen w-full items-center justify-center bg-black"><div className="relative h-full max-h-[932px] w-full max-w-[430px] overflow-hidden bg-bg-deep text-white md:rounded-[54px]">{children}</div></div>;
}

function Splash() {
  return <div className="relative flex h-full flex-col items-center justify-center overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.18),transparent_55%)]" /><div className="gold-luxury-glow relative mb-8 rounded-full border border-gold/40 bg-gold/10 p-8 text-6xl">🦁</div><p className="cinzel text-xs uppercase tracking-[0.4em] text-gold">Ceylon Royal Travels</p><h1 className="serif-heading mt-4 text-5xl font-bold">SRI LANKA</h1></div>;
}

function LanguageSelect({ selected, onChoose, t }: { selected: AppLanguage; onChoose: (language: AppLanguage) => void; t: (key: TranslationKey) => string }) {
  return (
    <div className="no-scrollbar h-full overflow-y-auto px-6 pb-10 pt-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.16),transparent_52%)]" />
      <div className="relative">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
          <Globe2 size={26} />
        </div>
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">{t('language.kicker')}</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold leading-tight text-white">{t('language.title')}</h1>
        <p className="mt-4 text-sm leading-7 text-white/58">{t('language.subtitle')}</p>

        <div className="mt-7 grid gap-3">
          {supportedLanguages.map((language) => {
            const active = language.code === selected;
            return (
              <button
                key={language.code}
                onClick={() => onChoose(language.code)}
                className={`luxury-card luxury-border flex items-center justify-between rounded-[1.5rem] p-4 text-left transition ${active ? 'border-gold/60 bg-gold/10' : 'hover:border-gold/35'}`}
              >
                <div>
                  <p className="text-lg font-bold text-white">{language.nativeName}</p>
                  <p className="mt-1 text-xs uppercase tracking-widest text-white/45">{language.englishName}</p>
                </div>
                <div className={`flex h-9 w-9 items-center justify-center rounded-full ${active ? 'bg-gold text-black' : 'bg-white/8 text-white/35'}`}>
                  {active ? <Check size={17} /> : <span className="text-xs font-bold">{language.code.toUpperCase()}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Home({ onNavigate, t }: { onNavigate: (screen: Screen) => void; t: (key: TranslationKey) => string }) {
  const tiles: [string, Screen, React.ReactNode][] = [
    [t('nav.destinations'), 'explore', <Compass />],
    [t('nav.hotels'), 'hotels', <Hotel />],
    [t('nav.packages'), 'packages', <Package />],
    [t('nav.vehicles'), 'vehicles', <Car />],
    [t('nav.aiChat'), 'chat', <MessageCircle />],
    [t('nav.itinerary'), 'itinerary', <Route />],
    [t('nav.map'), 'map', <Map />],
    [t('nav.crowdFeed'), 'feed', <Radio />],
  ];
  return <Scroll><p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">{t('home.kicker')}</p><h1 className="serif-heading mt-3 text-4xl font-bold leading-tight">{t('home.title')}</h1><div className="mt-8 grid grid-cols-2 gap-4">{tiles.map(([label, route, icon]) => <button key={label} onClick={() => onNavigate(route)} className="luxury-card luxury-border rounded-[2rem] p-5 text-left"><div className="mb-4 text-gold">{icon}</div><span className="font-semibold">{label}</span></button>)}</div></Scroll>;
}

function List({ title, items, onOpen }: { title: string; items: Array<Destination | HotelType | TourPackage>; onOpen: (item: Destination | HotelType | TourPackage) => void }) {
  return <Scroll><h1 className="serif-heading mb-6 text-4xl font-bold">{title}</h1><div className="space-y-5">{items.map((item) => <button key={item.id} onClick={() => onOpen(item)} className="luxury-card luxury-border group w-full overflow-hidden rounded-[2rem] text-left"><div className="relative h-52"><img src={item.image} className="h-full w-full object-cover transition group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" /><div className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs"><Star size={12} className="mr-1 inline fill-gold text-gold" />{item.rating}</div></div><div className="p-5"><h2 className="serif-heading text-2xl font-bold">{'name' in item ? item.name : item.title}</h2><p className="mt-2 text-sm text-white/50">{'region' in item ? item.region : 'location' in item ? item.location : item.days}</p></div></button>)}</div></Scroll>;
}

function Detail({ id, source, title, image, sub, body, points, favorite, onFavorite, onSubmitted, t }: { id: string; source: BookingInquirySource; title: string; image: string; sub: string; body: string; points: string[]; favorite: boolean; onFavorite: () => void; onSubmitted: (message: string) => void; t: (key: TranslationKey) => string }) {
  const [showInquiry, setShowInquiry] = useState(false);
  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-32">
      <div className="relative h-80">
        <img src={image} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-deep to-black/10" />
        <button onClick={onFavorite} className="absolute right-6 top-8 flex h-11 w-11 items-center justify-center rounded-full bg-black/60"><Heart className={favorite ? 'fill-gold text-gold' : ''} size={18} /></button>
      </div>
      <div className="px-6">
        <p className="text-sm text-gold">{sub}</p>
        <h1 className="serif-heading mt-2 text-4xl font-bold">{title}</h1>
        <p className="mt-5 text-sm leading-7 text-white/60">{body}</p>
        <div className="mt-6 space-y-3">{points.map((point) => <div key={point} className="luxury-card rounded-2xl p-4 text-sm text-white/75">{point}</div>)}</div>
        <button onClick={() => setShowInquiry(true)} className="gold-shimmer mt-8 w-full rounded-2xl py-4 font-bold text-black">{t('detail.book')}</button>
      </div>
      {showInquiry && <BookingInquiryForm itemId={id} itemTitle={title} source={source} onClose={() => setShowInquiry(false)} onSubmitted={onSubmitted} />}
    </div>
  );
}

function Bottom({ active, onNavigate }: { active: Screen; onNavigate: (screen: Screen) => void }) {
  const nav = [['home', <Sparkles />], ['explore', <Compass />], ['vehicles', <Car />], ['feed', <Radio />], ['profile', <Heart />]] as const;
  return <div className="absolute bottom-0 left-0 right-0 z-50 border-t border-gold/15 bg-bg-deep/95 px-5 pb-7 pt-3 backdrop-blur-xl"><div className="luxury-card flex justify-between rounded-[1.7rem] px-4 py-3">{nav.map(([route, icon]) => <button key={route} onClick={() => onNavigate(route)} className={active === route ? 'text-gold' : 'text-white/35'}>{icon}</button>)}</div></div>;
}

function Scroll({ children }: { children: React.ReactNode }) {
  return <div className="no-scrollbar h-full overflow-y-auto px-6 pt-14 pb-32">{children}</div>;
}
