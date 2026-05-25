/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  Compass,
  Hotel as HotelIcon,
  Sparkles,
  User,
  MapPin,
  ChevronRight,
  Send,
  ArrowLeft,
  Calendar,
  Wifi,
  LogOut,
  Bell,
  HelpCircle
} from 'lucide-react';
import { AppLanguage, Screen, Message } from './types';

const languages: { code: AppLanguage; name: string; nativeName: string; badge: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', badge: 'EN' },
  { code: 'si', name: 'Sinhala', nativeName: 'Sinhala', badge: 'SI' },
  { code: 'ta', name: 'Tamil', nativeName: 'Tamil', badge: 'TA' },
  { code: 'ar', name: 'Arabic', nativeName: 'Arabic', badge: 'AR' },
  { code: 'zh', name: 'Chinese', nativeName: 'Chinese', badge: 'ZH' },
  { code: 'ru', name: 'Russian', nativeName: 'Russian', badge: 'RU' },
  { code: 'ja', name: 'Japanese', nativeName: 'Japanese', badge: 'JA' },
  { code: 'fr', name: 'French', nativeName: 'Francais', badge: 'FR' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', badge: 'DE' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', badge: 'IT' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', badge: 'NL' },
  { code: 'hi', name: 'Hindi', nativeName: 'Hindi', badge: 'HI' },
];

const conciergeReplies = [
  'For a premium Sri Lanka journey, I recommend combining Sigiriya, Kandy, Ella, Yala and Galle with private transfers and curated local guides.',
  'A beautiful first plan is 2 nights in the Cultural Triangle, 2 nights in the hill country, 1 safari night in Yala and 2 coastal nights near Galle.',
  'For families, choose shorter travel days, beach time near Bentota or Pasikuda, and wildlife experiences in Minneriya or Yala.',
  'For luxury travelers, pair heritage hotels, private safaris, tea-estate stays and a dedicated chauffeur-guide.',
];

function getConciergeReply(input: string) {
  const normalized = input.toLowerCase();
  if (normalized.includes('hotel') || normalized.includes('stay')) return 'For hotels, I suggest heritage luxury in Galle, eco-luxury near Sigiriya, tea-estate bungalows around Ella or Nuwara Eliya, and beach resorts on the south coast.';
  if (normalized.includes('budget') || normalized.includes('price')) return 'For a comfortable premium trip, plan around USD 180-350 per day per person before international flights. Ultra-luxury itineraries can go higher with private villas and chartered experiences.';
  if (normalized.includes('safari') || normalized.includes('wildlife')) return 'For wildlife, Yala is best for leopards, Minneriya is excellent for elephants, and Wilpattu offers a quieter luxury safari feel.';
  if (normalized.includes('beach')) return 'For beaches, choose Bentota for convenience, Mirissa for scenery, Tangalle for calm luxury, and Pasikuda for gentle family-friendly water.';
  return conciergeReplies[Math.floor(Math.random() * conciergeReplies.length)];
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>('en');

  useEffect(() => {
    if (currentScreen === 'splash') {
      const timer = setTimeout(() => setCurrentScreen('language'), 3000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash': return <SplashScreen />;
      case 'language': return <LanguageScreen selectedLanguage={selectedLanguage} onSelect={(language) => { setSelectedLanguage(language); setCurrentScreen('login'); }} />;
      case 'login': return <LoginScreen onLogin={() => { setIsLoggedIn(true); setCurrentScreen('home'); }} />;
      case 'home': return <HomeScreen onNavigate={setCurrentScreen} />;
      case 'explore': return <ExploreScreen />;
      case 'hotels': return <HotelsScreen />;
      case 'ai-planner': return <AIPlannerScreen onComplete={() => setCurrentScreen('itinerary')} />;
      case 'itinerary': return <ItineraryScreen onBack={() => setCurrentScreen('home')} />;
      case 'chat': return <ChatScreen />;
      case 'profile': return <ProfileScreen onLogout={() => { setIsLoggedIn(false); setCurrentScreen('login'); }} />;
      case 'admin': return <HomeScreen onNavigate={setCurrentScreen} />;
      default: return <HomeScreen onNavigate={setCurrentScreen} />;
    }
  };

  return (
    <div className="relative w-full h-screen bg-bg-deep flex items-center justify-center overflow-hidden">
      <div className="relative w-full max-w-[430px] h-full max-h-[932px] bg-bg-deep md:rounded-[54px] overflow-hidden shadow-2xl flex flex-col">
        <div className="h-12 flex justify-between items-center px-8 z-50 shrink-0">
          <span className="text-white text-sm font-semibold">9:41</span>
          <div className="flex gap-2 items-center">
            <div className="flex gap-0.5 items-end h-3"><div className="w-0.5 h-1 bg-white rounded-full"></div><div className="w-0.5 h-1.5 bg-white rounded-full"></div><div className="w-0.5 h-2 bg-white rounded-full"></div><div className="w-0.5 h-2.5 bg-white rounded-full"></div></div>
            <Wifi size={14} className="text-white" />
            <div className="w-6 h-3 border border-white/40 rounded-sm flex items-center px-0.5"><div className="w-full h-1.5 bg-white rounded-xs"></div></div>
          </div>
        </div>
        <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[120px] h-[34px] bg-black rounded-[22px] z-50"></div>
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait"><motion.div key={currentScreen} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="h-full w-full">{renderScreen()}</motion.div></AnimatePresence>
        </main>
        {isLoggedIn && currentScreen !== 'splash' && currentScreen !== 'language' && currentScreen !== 'login' && (
          <nav className="bg-bg-deep/95 backdrop-blur-xl border-t border-white/5 px-4 pb-8 pt-4 flex items-center justify-between z-50 shrink-0">
            <NavItem icon={<Home size={22} />} label="Home" active={currentScreen === 'home'} onClick={() => setCurrentScreen('home')} />
            <NavItem icon={<Compass size={22} />} label="Explore" active={currentScreen === 'explore'} onClick={() => setCurrentScreen('explore')} />
            <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setCurrentScreen('ai-planner')}><div className={`w-12 h-12 rounded-full flex items-center justify-center -mt-10 shadow-lg transition-all ${currentScreen === 'ai-planner' ? 'bg-gold text-bg-deep scale-110' : 'bg-gradient-to-br from-gold-dark to-gold text-bg-deep'}`}><Sparkles size={24} /></div><span className={`text-[10px] uppercase tracking-tighter font-bold ${currentScreen === 'ai-planner' ? 'text-gold' : 'text-white/40'}`}>AI Plan</span></div>
            <NavItem icon={<HotelIcon size={22} />} label="Hotels" active={currentScreen === 'hotels'} onClick={() => setCurrentScreen('hotels')} />
            <NavItem icon={<User size={22} />} label="Profile" active={currentScreen === 'profile'} onClick={() => setCurrentScreen('profile')} />
          </nav>
        )}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/10 rounded-full"></div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: ReactNode, label: string, active: boolean, onClick: () => void }) {
  return <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-gold' : 'text-white/30 hover:text-white/60'}`}>{icon}<span className="text-[10px] uppercase tracking-tighter font-medium">{label}</span></button>;
}

function SplashScreen() { return <div className="h-full w-full flex flex-col items-center justify-center bg-bg-deep"><div className="w-32 h-32 rounded-full bg-gradient-to-br from-gold-dark to-gold p-1 mb-12 gold-glow"><div className="w-full h-full rounded-full bg-bg-deep flex items-center justify-center text-6xl">SL</div></div><span className="cinzel text-gold text-xs tracking-[0.4em] uppercase mb-4">Exquisite Heritage</span><h1 className="serif-heading text-white text-6xl font-bold tracking-tight mb-2">SRI LANKA</h1><p className="serif-heading italic text-gold/80 text-xl">Pearl of the Indian Ocean</p></div>; }
function LanguageScreen({ selectedLanguage, onSelect }: { selectedLanguage: AppLanguage; onSelect: (language: AppLanguage) => void }) { return <div className="h-full w-full bg-bg-deep overflow-y-auto px-6 pt-12 pb-16"><div className="text-center mb-8"><p className="cinzel text-gold text-[10px] tracking-[0.3em] uppercase mb-3">Choose Language</p><h1 className="serif-heading text-white text-4xl font-bold leading-tight">Select your<br/>travel language</h1><p className="text-white/40 text-sm leading-6 mt-4">Personalize your Sri Lanka journey in one of 12 languages.</p></div><div className="grid grid-cols-2 gap-3">{languages.map((language) => <button key={language.code} onClick={() => onSelect(language.code)} className={`rounded-3xl p-4 border text-left transition-all ${selectedLanguage === language.code ? 'bg-gold text-bg-deep border-gold' : 'bg-bg-card text-white border-white/5 hover:border-gold/40'}`}><div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center font-bold mb-3">{language.badge}</div><div className="font-bold text-sm">{language.nativeName}</div><div className={`text-[10px] uppercase tracking-widest mt-1 ${selectedLanguage === language.code ? 'text-bg-deep/60' : 'text-white/35'}`}>{language.name}</div></button>)}</div></div>; }
function LoginScreen({ onLogin }: { onLogin: () => void }) { return <div className="h-full w-full flex flex-col bg-bg-deep"><div className="h-[45%] w-full relative overflow-hidden"><img src="https://images.unsplash.com/photo-1546708973-b339540b5162?q=80&w=800&auto=format&fit=crop" alt="Sri Lanka Paradise" className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer"/><div className="absolute inset-0 bg-gradient-to-t from-bg-deep via-transparent to-black/40"></div><div className="absolute bottom-8 left-8 right-8"><h1 className="serif-heading text-white text-4xl font-bold leading-tight">Continue exploring<br/>paradise</h1></div></div><div className="px-8 pt-8 flex flex-col flex-1"><input className="w-full bg-bg-card border-0 border-b border-gold-dark text-white px-4 py-4 rounded-t-lg mb-6" placeholder="Email Address" type="email"/><input className="w-full bg-bg-card border-0 border-b border-gold-dark text-white px-4 py-4 rounded-t-lg mb-6" placeholder="Password" type="password"/><button onClick={onLogin} className="w-full bg-gradient-to-r from-gold-dark to-gold py-4 rounded-xl text-bg-deep font-bold cinzel tracking-widest text-sm shadow-xl mt-2">Begin Journey</button></div></div>; }
function HomeScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) { return <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24"><div className="flex justify-between items-start mb-8"><div><p className="text-gold text-[10px] uppercase tracking-[0.3em] font-bold mb-2">Ayubowan</p><h1 className="serif-heading text-4xl font-bold text-white leading-tight">Discover Sri Lanka</h1></div><button onClick={() => onNavigate('chat')} className="w-12 h-12 rounded-full bg-bg-card border border-gold/20 flex items-center justify-center text-gold"><Send size={18}/></button></div><div className="bg-bg-card rounded-[32px] p-6 border border-gold/20 mb-8"><h2 className="serif-heading text-2xl font-bold text-white mb-3">Premium island journeys</h2><p className="text-white/45 text-sm leading-6 mb-6">Explore heritage, beaches, hill country, wildlife safaris and curated luxury stays.</p><button onClick={() => onNavigate('ai-planner')} className="bg-gold text-bg-deep px-6 py-3 rounded-2xl font-bold">Plan my trip</button></div><div className="grid grid-cols-2 gap-4"><Feature title="Explore" icon={<Compass/>} onClick={() => onNavigate('explore')}/><Feature title="Hotels" icon={<HotelIcon/>} onClick={() => onNavigate('hotels')}/><Feature title="AI Plan" icon={<Sparkles/>} onClick={() => onNavigate('ai-planner')}/><Feature title="Concierge" icon={<Send/>} onClick={() => onNavigate('chat')}/></div></div>; }
function Feature({ title, icon, onClick }: { title: string; icon: ReactNode; onClick: () => void }) { return <button onClick={onClick} className="bg-bg-card border border-white/5 rounded-3xl p-6 text-left text-white"><div className="text-gold mb-4">{icon}</div><span className="font-bold">{title}</span></button>; }
function ExploreScreen() { return <div className="h-full overflow-y-auto bg-bg-deep px-6 pt-12 pb-24"><h1 className="serif-heading text-4xl font-bold text-white mb-6">Explore</h1><div className="space-y-4"><Place name="Sigiriya Rock Fortress" region="Central Province"/><Place name="Galle Fort" region="Southern Province"/><Place name="Yala National Park" region="Southern Province"/><Place name="Ella Tea Country" region="Uva Province"/></div></div>; }
function Place({ name, region }: { name: string; region: string }) { return <div className="bg-bg-card border border-white/5 rounded-3xl p-5"><p className="text-gold text-xs uppercase tracking-widest">{region}</p><h2 className="text-white text-xl font-bold mt-1">{name}</h2><p className="text-white/40 text-sm mt-2">Curated tours, private guides and premium experiences available.</p></div>; }
function HotelsScreen() { return <div className="h-full overflow-y-auto bg-bg-deep px-6 pt-12 pb-24"><h1 className="serif-heading text-4xl font-bold text-white mb-6">Hotels</h1><HotelCard name="Cape Weligama" location="Weligama" price={650}/><HotelCard name="Ceylon Tea Trails" location="Hatton" price={780}/><HotelCard name="Heritance Kandalama" location="Dambulla" price={320}/></div>; }
function HotelCard({ name, location, price }: { name: string; location: string; price: number }) { return <div className="bg-bg-card border border-gold/20 rounded-[32px] p-6 mb-4"><p className="text-gold text-[10px] uppercase tracking-widest">Luxury Stay</p><h3 className="serif-heading text-2xl font-bold text-white mt-1">{name}</h3><p className="text-white/40 text-sm mt-1">{location}</p><p className="text-white mt-4"><span className="text-gold font-bold">${price}</span> / night</p></div>; }
function AIPlannerScreen({ onComplete }: { onComplete: () => void }) { return <div className="h-full w-full flex flex-col bg-bg-deep px-8 pt-12 pb-24"><div className="text-center mb-10"><p className="text-white/40 text-[10px] uppercase tracking-[0.3em] font-bold mb-2">Ceylon Planner</p><h1 className="serif-heading text-4xl font-bold text-white uppercase tracking-tight">Trip Planner</h1></div><div className="grid grid-cols-2 gap-4"><OptionCard label="3" sub="Days"/><OptionCard label="5" sub="Days"/><OptionCard label="7" sub="Days"/><OptionCard label="10" sub="Days"/></div><button onClick={onComplete} className="w-full bg-gold text-bg-deep py-4 rounded-2xl font-bold cinzel tracking-widest text-sm mt-8">Generate Itinerary</button></div>; }
function OptionCard({ label, sub }: { label: string; sub: string }) { return <div className="aspect-square rounded-3xl flex flex-col items-center justify-center bg-bg-card border border-white/5"><span className="text-4xl font-bold serif italic mb-1 text-white">{label}</span><span className="text-[10px] uppercase tracking-[0.2em] font-bold text-gold">{sub}</span></div>; }
function ItineraryScreen({ onBack }: { onBack: () => void }) { return <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24"><button onClick={onBack} className="w-10 h-10 rounded-full bg-bg-card text-white mb-6"><ArrowLeft size={20}/></button><h1 className="serif-heading text-3xl font-bold text-white mb-4">7-Day Culture & Coast</h1><p className="text-white/45 leading-6">Colombo arrival, Sigiriya, Kandy, Ella, Yala safari and Galle coast with private transfers and premium stays.</p><div className="mt-6 flex items-center gap-2 text-gold"><MapPin size={16}/><span className="text-sm">5 regions</span></div></div>; }
function ChatScreen() { const [messages, setMessages] = useState<Message[]>([{ id: '1', role: 'assistant', content: 'Good day! I am your personal Ceylon Concierge. How may I assist with your Sri Lankan journey?', timestamp: new Date() }]); const [input, setInput] = useState(''); const handleSend = () => { if (!input.trim()) return; const text = input.trim(); setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }, { id: (Date.now()+1).toString(), role: 'assistant', content: getConciergeReply(text), timestamp: new Date() }]); setInput(''); }; return <div className="h-full w-full flex flex-col bg-bg-deep"><header className="px-6 pt-12 pb-6 border-b border-white/5"><h1 className="serif-heading text-xl font-bold text-white">Ceylon Concierge</h1><span className="text-white/40 text-xs">Online now</span></header><div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">{messages.map(msg => <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[80%] p-4 rounded-[24px] text-sm leading-relaxed ${msg.role === 'user' ? 'bg-gold text-bg-deep rounded-tr-none' : 'bg-bg-card text-white/80 rounded-tl-none border border-white/5'}`}>{msg.content}</div></div>)}</div><div className="p-6 bg-bg-deep border-t border-white/5"><div className="flex gap-3"><input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask your concierge..." className="flex-1 bg-bg-card border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:border-gold outline-none"/><button onClick={handleSend} className="w-14 h-14 bg-gold rounded-2xl flex items-center justify-center text-bg-deep shrink-0"><Send size={20}/></button></div></div></div>; }
function ProfileScreen({ onLogout }: { onLogout: () => void }) { return <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24"><div className="flex flex-col items-center mb-10"><div className="w-28 h-28 rounded-full border-2 border-gold p-1 mb-6 bg-bg-card"></div><h1 className="serif-heading text-3xl font-bold text-white">Guest Explorer</h1><p className="text-gold text-xs uppercase tracking-[0.2em] mt-1">Premium Traveler</p></div><div className="grid grid-cols-3 gap-4 mb-10"><StatItem value="7" label="Days"/><StatItem value="5" label="Regions"/><StatItem value="VIP" label="Status"/></div><div className="bg-bg-card border border-white/5 rounded-[32px] overflow-hidden mb-6"><ProfileLink icon={<Calendar size={20} />} label="My Journeys"/><ProfileLink icon={<Bell size={20} />} label="Notifications"/><ProfileLink icon={<HelpCircle size={20} />} label="Help & Support"/><button onClick={onLogout} className="w-full p-6 flex items-center gap-4 text-red-400 hover:bg-red-500/5 transition-colors"><LogOut size={20}/><span className="font-medium">Log Out</span></button></div></div>; }
function StatItem({ value, label }: { value: string; label: string }) { return <div className="bg-bg-card border border-white/5 rounded-2xl p-4 flex flex-col items-center"><span className="text-white text-xl font-bold serif italic mb-0.5">{value}</span><span className="text-white/30 text-[9px] uppercase tracking-wider font-bold">{label}</span></div>; }
function ProfileLink({ icon, label }: { icon: ReactNode, label: string }) { return <div className="p-6 border-b border-white/5 flex items-center justify-between hover:bg-white/5 cursor-pointer transition-colors"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60">{icon}</div><span className="text-white/80 font-medium">{label}</span></div><ChevronRight size={18} className="text-white/20" /></div>; }
