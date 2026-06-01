/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Gem,
  Heart,
  HelpCircle,
  Home,
  Hotel as HotelIcon,
  LogOut,
  MapPin,
  Plane,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Wifi,
} from 'lucide-react';
import LanguageScreen from './LanguageScreen';
import { AppLanguage, Screen } from './types';

const destinations = [
  { name: 'Sigiriya Sky Palace', region: 'Cultural Triangle', image: 'https://images.unsplash.com/photo-1588598198321-9735fd52455b?q=80&w=900&auto=format&fit=crop', tag: 'UNESCO Heritage', rating: '4.9' },
  { name: 'Galle Fort After Dark', region: 'Southern Coast', image: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?q=80&w=900&auto=format&fit=crop', tag: 'Private Guide', rating: '4.8' },
  { name: 'Ella Tea Country', region: 'Hill Country', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=900&auto=format&fit=crop', tag: 'Scenic Rail', rating: '4.9' },
  { name: 'Yala Leopard Safari', region: 'Wild Coast', image: 'https://images.unsplash.com/photo-1549366021-9f761d040a94?q=80&w=900&auto=format&fit=crop', tag: 'Luxury Safari', rating: '4.7' },
];

const hotels = [
  { name: 'Cape Weligama', location: 'Weligama', price: 650, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=900&auto=format&fit=crop', perk: 'Ocean villas and butler service' },
  { name: 'Ceylon Tea Trails', location: 'Hatton', price: 780, image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=900&auto=format&fit=crop', perk: 'Tea estate bungalows' },
  { name: 'Heritance Kandalama', location: 'Dambulla', price: 320, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=900&auto=format&fit=crop', perk: 'Lake, forest and Geoffrey Bawa design' },
];

const itinerary = [
  { day: '01', title: 'Arrival lounge + Galle sunset', detail: 'VIP airport meet, private coastal transfer, heritage dinner inside Galle Fort.' },
  { day: '02', title: 'Cinnamon coast and blue whales', detail: 'Slow morning, chef-led market walk, optional Mirissa whale experience.' },
  { day: '03', title: 'Tea country by scenic rail', detail: 'First-class rail segment, tea estate tasting, firelit bungalow dinner.' },
  { day: '04', title: 'Yala private safari', detail: 'Naturalist-led game drive with sundowner picnic and luxury tented camp.' },
];

const conciergeKnowledge = [
  { keys: ['hotel', 'stay', 'villa', 'resort'], answer: 'For premium stays, combine Cape Weligama on the coast, Ceylon Tea Trails in Hatton, and a design-led retreat near Sigiriya. I would keep transfers private and add one rest day after the hill country.' },
  { keys: ['budget', 'price', 'cost'], answer: 'A refined private journey usually starts around USD 180-350 per person per day before international flights. Ultra-luxury routing with villas, chartered experiences, and senior guides can go much higher.' },
  { keys: ['safari', 'wildlife', 'leopard', 'elephant'], answer: 'For wildlife, choose Yala for leopard density, Wilpattu for a quieter luxury feel, and Minneriya or Kaudulla for elephants. I recommend dawn safari slots and a naturalist, not just a driver.' },
  { keys: ['beach', 'coast', 'surf'], answer: 'For beaches, Bentota is convenient, Mirissa is scenic, Tangalle feels private and calm, while Pasikuda works beautifully for families thanks to gentle water.' },
  { keys: ['family', 'kids', 'children'], answer: 'For families, keep drives under four hours where possible, add pool time every afternoon, choose Minneriya for elephants, and avoid overloading cultural days.' },
];

function getConciergeReply(input: string) {
  const normalized = input.toLowerCase();
  const match = conciergeKnowledge.find((item) => item.keys.some((key) => normalized.includes(key)));
  if (match) return match.answer;
  return 'I would build your Sri Lanka journey around a signature rhythm: heritage arrival, tea-country immersion, private wildlife, and a slow luxury coast finish. Share your days, budget, and traveler style and I will refine it.';
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>('en');

  useEffect(() => {
    if (currentScreen === 'splash') {
      const timer = window.setTimeout(() => setCurrentScreen('language'), 2200);
      return () => window.clearTimeout(timer);
    }
  }, [currentScreen]);

  const go = (screen: Screen) => setCurrentScreen(screen);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash': return <SplashScreen />;
      case 'language': return <LanguageScreen selectedLanguage={selectedLanguage} onSelect={(language) => { setSelectedLanguage(language); go('login'); }} />;
      case 'login': return <LoginScreen onLogin={() => { setIsLoggedIn(true); go('home'); }} />;
      case 'home': return <HomeScreen onNavigate={go} />;
      case 'explore': return <ExploreScreen onBack={() => go('home')} />;
      case 'hotels': return <HotelsScreen onBack={() => go('home')} />;
      case 'ai-planner': return <AIPlannerScreen onComplete={() => go('itinerary')} />;
      case 'itinerary': return <ItineraryScreen onBack={() => go('home')} />;
      case 'chat': return <ChatScreen onBack={() => go('home')} />;
      case 'profile': return <ProfileScreen onLogout={() => { setIsLoggedIn(false); go('login'); }} />;
      default: return <HomeScreen onNavigate={go} />;
    }
  };

  const showNav = isLoggedIn && !['splash', 'language', 'login'].includes(currentScreen);

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top,#1c1306_0%,#05070A_42%,#010101_100%)] flex items-center justify-center overflow-hidden p-0 md:p-6">
      <div className="pointer-events-none absolute inset-0 opacity-30 bg-[linear-gradient(120deg,transparent,rgba(212,175,55,.12),transparent)]" />
      <div className="relative w-full max-w-[430px] h-screen md:h-[932px] bg-bg-deep md:rounded-[54px] overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,.65)] flex flex-col border border-white/10">
        <StatusBar />
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div key={currentScreen} initial={{ opacity: 0, x: 22, scale: .99 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -22, scale: .99 }} transition={{ duration: 0.32, ease: 'easeOut' }} className="h-full w-full">
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>
        {showNav && <BottomNav currentScreen={currentScreen} onNavigate={go} />}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/10 rounded-full" />
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="h-12 flex justify-between items-center px-8 z-50 shrink-0 bg-bg-deep/85 backdrop-blur-xl">
      <span className="text-white text-sm font-semibold">9:41</span>
      <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[120px] h-[34px] bg-black rounded-[22px]" />
      <div className="flex gap-2 items-center">
        <div className="flex gap-0.5 items-end h-3"><div className="w-0.5 h-1 bg-white rounded-full" /><div className="w-0.5 h-1.5 bg-white rounded-full" /><div className="w-0.5 h-2 bg-white rounded-full" /><div className="w-0.5 h-2.5 bg-white rounded-full" /></div>
        <Wifi size={14} className="text-white" />
        <div className="w-6 h-3 border border-white/40 rounded-sm flex items-center px-0.5"><div className="w-full h-1.5 bg-white rounded-xs" /></div>
      </div>
    </div>
  );
}

function BottomNav({ currentScreen, onNavigate }: { currentScreen: Screen; onNavigate: (s: Screen) => void }) {
  return (
    <nav className="bg-bg-deep/90 backdrop-blur-2xl border-t border-white/5 px-4 pb-8 pt-4 flex items-center justify-between z-50 shrink-0">
      <NavItem icon={<Home size={22} />} label="Home" active={currentScreen === 'home'} onClick={() => onNavigate('home')} />
      <NavItem icon={<Compass size={22} />} label="Explore" active={currentScreen === 'explore'} onClick={() => onNavigate('explore')} />
      <button className="flex flex-col items-center gap-1" onClick={() => onNavigate('ai-planner')}><div className={`w-14 h-14 rounded-full flex items-center justify-center -mt-12 shadow-[0_18px_50px_rgba(212,175,55,.3)] transition-all ${currentScreen === 'ai-planner' ? 'bg-gold text-bg-deep scale-110' : 'gold-shimmer text-bg-deep'}`}><Sparkles size={25} /></div><span className="text-[10px] uppercase tracking-tighter font-bold text-gold">AI Plan</span></button>
      <NavItem icon={<HotelIcon size={22} />} label="Hotels" active={currentScreen === 'hotels'} onClick={() => onNavigate('hotels')} />
      <NavItem icon={<User size={22} />} label="Profile" active={currentScreen === 'profile'} onClick={() => onNavigate('profile')} />
    </nav>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: ReactNode; label: string; active: boolean; onClick: () => void }) {
  return <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-gold scale-105' : 'text-white/30 hover:text-white/60'}`}>{icon}<span className="text-[10px] uppercase tracking-tighter font-medium">{label}</span></button>;
}

function ScreenShell({ children, title, eyebrow, back }: { children: ReactNode; title: string; eyebrow?: string; back?: () => void }) {
  return <div className="h-full overflow-y-auto no-scrollbar bg-bg-deep px-6 pt-10 pb-28"><div className="flex items-center gap-4 mb-6">{back && <button onClick={back} className="w-10 h-10 rounded-full dark-glass flex items-center justify-center text-white"><ArrowLeft size={18} /></button>}<div><p className="text-gold text-[10px] uppercase tracking-[0.28em] font-bold mb-1">{eyebrow}</p><h1 className="serif-heading text-4xl font-bold text-white leading-tight">{title}</h1></div></div>{children}</div>;
}

function SplashScreen() {
  return <div className="h-full w-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,#1b1408,#05070A_55%)]"><motion.div initial={{ scale: .85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-36 h-36 rounded-full bg-gradient-to-br from-gold-dark via-gold to-yellow-200 p-1 mb-12 gold-luxury-glow"><div className="w-full h-full rounded-full bg-bg-deep flex items-center justify-center text-6xl serif-heading text-gold">SL</div></motion.div><span className="cinzel text-gold text-xs tracking-[0.45em] uppercase mb-4">Ceylon Royal Travels</span><h1 className="serif-heading text-white text-6xl font-bold tracking-tight mb-2">SRI LANKA</h1><p className="serif-heading italic text-gold/80 text-xl">Pearl of the Indian Ocean</p></div>;
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return <div className="h-full w-full flex flex-col bg-bg-deep"><div className="h-[47%] w-full relative overflow-hidden"><img src="https://images.unsplash.com/photo-1546708973-b339540b5162?q=80&w=1000&auto=format&fit=crop" alt="Sri Lanka Paradise" className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" /><div className="absolute inset-0 bg-gradient-to-t from-bg-deep via-bg-deep/20 to-black/30" /><div className="absolute bottom-8 left-8 right-8"><p className="cinzel text-gold text-[10px] tracking-[.35em] mb-3">PRIVATE TRAVEL CLUB</p><h1 className="serif-heading text-white text-4xl font-bold leading-tight">Continue exploring<br />paradise</h1></div></div><div className="px-8 pt-8 flex flex-col flex-1"><input className="w-full bg-bg-card border border-white/5 focus:border-gold/60 outline-none text-white px-4 py-4 rounded-2xl mb-4" placeholder="Email address" type="email" /><input className="w-full bg-bg-card border border-white/5 focus:border-gold/60 outline-none text-white px-4 py-4 rounded-2xl mb-5" placeholder="Password" type="password" /><button onClick={onLogin} className="w-full gold-shimmer py-4 rounded-2xl text-bg-deep font-bold cinzel tracking-widest text-sm shadow-xl">Begin Journey</button><div className="mt-5 flex items-center gap-3 text-white/35 text-xs"><ShieldCheck size={18} className="text-gold" /> Secure premium guest access. Demo login enabled.</div></div></div>;
}

function HomeScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return <ScreenShell title="Discover Sri Lanka" eyebrow="Ayubowan"><div className="luxury-card rounded-[34px] p-6 mb-6 relative overflow-hidden"><div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-gold/10 blur-2xl" /><div className="flex items-center gap-2 text-gold text-xs font-bold uppercase tracking-widest mb-4"><Crown size={16} /> Premium island journeys</div><h2 className="serif-heading text-3xl font-bold text-white mb-3">Private, intelligent travel design</h2><p className="text-white/50 text-sm leading-6 mb-6">Heritage, beaches, hill country, wildlife safaris, luxury stays and concierge-grade planning in one experience.</p><button onClick={() => onNavigate('ai-planner')} className="bg-gold text-bg-deep px-6 py-3 rounded-2xl font-bold inline-flex items-center gap-2">Plan my trip <Sparkles size={16} /></button></div><div className="grid grid-cols-3 gap-3 mb-6"><StatItem value="12" label="Languages" /><StatItem value="24/7" label="Concierge" /><StatItem value="VIP" label="Access" /></div><div className="grid grid-cols-2 gap-4"><Feature title="Explore" subtitle="Curated POIs" icon={<Compass />} onClick={() => onNavigate('explore')} /><Feature title="Hotels" subtitle="Luxury stays" icon={<HotelIcon />} onClick={() => onNavigate('hotels')} /><Feature title="AI Plan" subtitle="Smart itinerary" icon={<Sparkles />} onClick={() => onNavigate('ai-planner')} /><Feature title="Concierge" subtitle="Travel advisor" icon={<Send />} onClick={() => onNavigate('chat')} /></div></ScreenShell>;
}

function Feature({ title, subtitle, icon, onClick }: { title: string; subtitle: string; icon: ReactNode; onClick: () => void }) {
  return <button onClick={onClick} className="luxury-card rounded-3xl p-5 text-left text-white hover:-translate-y-1 transition-all"><div className="text-gold mb-4">{icon}</div><span className="font-bold block">{title}</span><span className="text-white/35 text-xs">{subtitle}</span></button>;
}

function ExploreScreen({ onBack }: { onBack: () => void }) {
  return <ScreenShell title="Explore" eyebrow="Curated places" back={onBack}>{destinations.map((place) => <DestinationCard key={place.name} {...place} />)}</ScreenShell>;
}

function DestinationCard({ name, region, image, tag, rating }: { name: string; region: string; image: string; tag: string; rating: string }) {
  return <div className="luxury-card rounded-[30px] overflow-hidden mb-4"><div className="h-40 relative"><img src={image} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" /><div className="absolute bottom-4 left-4 right-4 flex justify-between items-end"><div><p className="text-gold text-[10px] uppercase tracking-widest">{region}</p><h2 className="text-white text-xl font-bold">{name}</h2></div><div className="bg-black/50 rounded-full px-3 py-1 text-gold text-xs flex items-center gap-1"><Star size={12} fill="currentColor" />{rating}</div></div></div><div className="p-5 flex justify-between items-center"><p className="text-white/45 text-sm">{tag}</p><button className="text-gold text-sm font-bold flex items-center gap-1">View <ChevronRight size={15} /></button></div></div>;
}

function HotelsScreen({ onBack }: { onBack: () => void }) {
  return <ScreenShell title="Hotels" eyebrow="Handpicked stays" back={onBack}>{hotels.map((hotel) => <HotelCard key={hotel.name} {...hotel} />)}</ScreenShell>;
}

function HotelCard({ name, location, price, image, perk }: { name: string; location: string; price: number; image: string; perk: string }) {
  return <div className="luxury-card rounded-[30px] p-4 mb-4"><div className="h-36 rounded-[24px] overflow-hidden mb-4"><img src={image} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" /></div><div className="flex justify-between gap-4"><div><p className="text-gold text-[10px] uppercase tracking-widest flex items-center gap-1"><MapPin size={12} />{location}</p><h3 className="serif-heading text-2xl font-bold text-white mt-1">{name}</h3><p className="text-white/40 text-sm mt-1">{perk}</p></div><p className="text-white text-right"><span className="text-gold font-bold text-xl">${price}</span><br /><span className="text-white/35 text-xs">night</span></p></div></div>;
}

function AIPlannerScreen({ onComplete }: { onComplete: () => void }) {
  const [days, setDays] = useState('7');
  const [style, setStyle] = useState('Luxury');
  return <ScreenShell title="Trip Planner" eyebrow="Ceylon intelligence"><div className="luxury-card rounded-[34px] p-6 mb-6"><p className="text-white/45 text-sm leading-6 mb-5">Create a premium itinerary blueprint with balanced travel time, signature hotels, private guides and iconic experiences.</p><div className="grid grid-cols-2 gap-3 mb-6">{['3', '5', '7', '10'].map((d) => <OptionCard key={d} label={d} sub="Days" active={days === d} onClick={() => setDays(d)} />)}</div><div className="grid grid-cols-2 gap-3">{['Luxury', 'Family', 'Wildlife', 'Culture'].map((s) => <button key={s} onClick={() => setStyle(s)} className={`rounded-2xl p-4 text-sm font-bold border ${style === s ? 'bg-gold text-bg-deep border-gold' : 'bg-white/5 text-white border-white/5'}`}>{s}</button>)}</div></div><button onClick={onComplete} className="w-full gold-shimmer text-bg-deep py-4 rounded-2xl font-bold cinzel tracking-widest text-sm">Generate {days}-day {style} Itinerary</button></ScreenShell>;
}

function OptionCard({ label, sub, active, onClick }: { label: string; sub: string; active?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} className={`aspect-square rounded-3xl flex flex-col items-center justify-center border transition-all ${active ? 'bg-gold text-bg-deep border-gold scale-[1.02]' : 'bg-bg-card text-white border-white/5'}`}><span className="text-4xl font-bold serif-heading italic mb-1">{label}</span><span className="text-[10px] uppercase tracking-[0.2em] font-bold">{sub}</span></button>;
}

function ItineraryScreen({ onBack }: { onBack: () => void }) {
  return <ScreenShell title="Signature itinerary" eyebrow="AI draft" back={onBack}><div className="space-y-4">{itinerary.map((item) => <div key={item.day} className="luxury-card rounded-[28px] p-5 flex gap-4"><div className="w-12 h-12 rounded-2xl bg-gold text-bg-deep flex items-center justify-center font-black">{item.day}</div><div><h3 className="text-white font-bold text-lg">{item.title}</h3><p className="text-white/45 text-sm leading-6 mt-1">{item.detail}</p></div></div>)}</div><button className="w-full mt-6 bg-white/10 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2"><Plane size={18} /> Send to travel designer</button></ScreenShell>;
}

function ChatScreen({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState([{ sender: 'ai', text: 'Welcome to your private Sri Lanka concierge. Ask about hotels, safari, beaches, families, budgets or a full itinerary.' }]);
  const [input, setInput] = useState('');
  const suggestions = useMemo(() => ['Best 7-day luxury route', 'Safari and beach plan', 'Family trip budget'], []);
  function sendMessage(text = input) {
    if (!text.trim()) return;
    const userText = text.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userText }, { sender: 'ai', text: getConciergeReply(userText) }]);
    setInput('');
  }
  return <ScreenShell title="Concierge" eyebrow="AI travel advisor" back={onBack}><div className="space-y-3 mb-4">{messages.map((message, index) => <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[82%] rounded-3xl px-5 py-4 text-sm leading-6 ${message.sender === 'user' ? 'bg-gold text-bg-deep' : 'luxury-card text-white/80'}`}>{message.text}</div></div>)}</div><div className="flex flex-wrap gap-2 mb-4">{suggestions.map((s) => <button key={s} onClick={() => sendMessage(s)} className="text-xs bg-white/5 border border-white/5 text-white/60 rounded-full px-3 py-2">{s}</button>)}</div><div className="sticky bottom-0 flex gap-2 bg-bg-deep pt-3"><input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} className="flex-1 bg-bg-card border border-white/5 rounded-2xl px-4 text-white outline-none focus:border-gold/50" placeholder="Ask your concierge..." /><button onClick={() => sendMessage()} className="w-12 h-12 rounded-2xl bg-gold text-bg-deep flex items-center justify-center"><Send size={18} /></button></div></ScreenShell>;
}

function ProfileScreen({ onLogout }: { onLogout: () => void }) {
  return <ScreenShell title="Guest Explorer" eyebrow="Premium traveler"><div className="flex flex-col items-center mb-8"><div className="w-28 h-28 rounded-full border-2 border-gold p-1 mb-5 luxury-card flex items-center justify-center"><Gem size={42} className="text-gold" /></div><p className="text-white/45 text-sm">Private journey profile</p></div><div className="grid grid-cols-3 gap-4 mb-8"><StatItem value="7" label="Days" /><StatItem value="5" label="Regions" /><StatItem value="VIP" label="Status" /></div><div className="luxury-card rounded-[32px] overflow-hidden mb-6"><ProfileLink icon={<Calendar size={20} />} label="My Journeys" /><ProfileLink icon={<Heart size={20} />} label="Saved Places" /><ProfileLink icon={<Bell size={20} />} label="Notifications" /><ProfileLink icon={<HelpCircle size={20} />} label="Help & Support" /><button onClick={onLogout} className="w-full p-6 flex items-center gap-4 text-red-400 hover:bg-red-500/5 transition-colors"><LogOut size={20} /><span className="font-medium">Log Out</span></button></div></ScreenShell>;
}

function StatItem({ value, label }: { value: string; label: string }) {
  return <div className="luxury-card rounded-2xl p-4 flex flex-col items-center"><span className="text-white text-xl font-bold serif-heading italic mb-0.5">{value}</span><span className="text-white/35 text-[9px] uppercase tracking-wider font-bold">{label}</span></div>;
}

function ProfileLink({ icon, label }: { icon: ReactNode; label: string }) {
  return <div className="p-6 border-b border-white/5 flex items-center justify-between hover:bg-white/5 cursor-pointer transition-colors"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold">{icon}</div><span className="text-white/80 font-medium">{label}</span></div><ChevronRight size={18} className="text-white/20" /></div>;
}
