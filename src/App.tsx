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
  Search, 
  MapPin, 
  Star, 
  ChevronRight, 
  Send, 
  Plus, 
  ArrowLeft,
  Calendar,
  Wifi,
  Waves,
  Coffee,
  ShieldCheck,
  LogOut,
  Bell,
  HelpCircle,
  Share2
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import AdminPOIManager from './AdminPOIManager';
import { Screen, Destination, Hotel, Message } from './types';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (currentScreen === 'splash') {
      const timer = setTimeout(() => setCurrentScreen('login'), 3000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash': return <SplashScreen />;
      case 'login': return <LoginScreen onLogin={() => { setIsLoggedIn(true); setCurrentScreen('home'); }} />;
      case 'home': return <HomeScreen onNavigate={setCurrentScreen} />;
      case 'explore': return <ExploreScreen />;
      case 'hotels': return <HotelsScreen />;
      case 'ai-planner': return <AIPlannerScreen onComplete={() => setCurrentScreen('itinerary')} />;
      case 'itinerary': return <ItineraryScreen onBack={() => setCurrentScreen('home')} />;
      case 'chat': return <ChatScreen />;
      case 'admin': return <AdminPOIManager />;
      case 'profile': return <ProfileScreen onLogout={() => { setIsLoggedIn(false); setCurrentScreen('login'); }} />;
      default: return <HomeScreen onNavigate={setCurrentScreen} />;
    }
  };

  return (
    <div className="relative w-full h-screen bg-bg-deep flex items-center justify-center overflow-hidden">
      {/* Mobile Frame Container */}
      <div className="relative w-full max-w-[430px] h-full max-h-[932px] bg-bg-deep md:rounded-[54px] overflow-hidden shadow-2xl flex flex-col">
        
        {/* Status Bar Mock */}
        <div className="h-12 flex justify-between items-center px-8 z-50 shrink-0">
          <span className="text-white text-sm font-semibold">9:41</span>
          <div className="flex gap-2 items-center">
            <div className="flex gap-0.5 items-end h-3">
              <div className="w-0.5 h-1 bg-white rounded-full"></div>
              <div className="w-0.5 h-1.5 bg-white rounded-full"></div>
              <div className="w-0.5 h-2 bg-white rounded-full"></div>
              <div className="w-0.5 h-2.5 bg-white rounded-full"></div>
            </div>
            <Wifi size={14} className="text-white" />
            <div className="w-6 h-3 border border-white/40 rounded-sm flex items-center px-0.5">
              <div className="w-full h-1.5 bg-white rounded-xs"></div>
            </div>
          </div>
        </div>

        {/* Dynamic Island Mock */}
        <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[120px] h-[34px] bg-black rounded-[22px] z-50"></div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScreen}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full w-full"
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Navigation */}
        {isLoggedIn && currentScreen !== 'splash' && currentScreen !== 'login' && (
          <nav className="bg-bg-deep/95 backdrop-blur-xl border-t border-white/5 px-4 pb-8 pt-4 flex items-center justify-between z-50 shrink-0">
            <NavItem 
              icon={<Home size={22} />} 
              label="Home" 
              active={currentScreen === 'home'} 
              onClick={() => setCurrentScreen('home')} 
            />
            <NavItem 
              icon={<Compass size={22} />} 
              label="Explore" 
              active={currentScreen === 'explore'} 
              onClick={() => setCurrentScreen('explore')} 
            />
            <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setCurrentScreen('ai-planner')}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center -mt-10 shadow-lg transition-all ${currentScreen === 'ai-planner' ? 'bg-gold text-bg-deep scale-110' : 'bg-gradient-to-br from-gold-dark to-gold text-bg-deep'}`}>
                <Sparkles size={24} fill={currentScreen === 'ai-planner' ? 'currentColor' : 'none'} />
              </div>
              <span className={`text-[10px] uppercase tracking-tighter font-bold ${currentScreen === 'ai-planner' ? 'text-gold' : 'text-white/40'}`}>AI Plan</span>
            </div>
            <NavItem 
              icon={<HotelIcon size={22} />} 
              label="Hotels" 
              active={currentScreen === 'hotels'} 
              onClick={() => setCurrentScreen('hotels')} 
            />
            <NavItem 
              icon={<User size={22} />} 
              label="Profile" 
              active={currentScreen === 'profile'} 
              onClick={() => setCurrentScreen('profile')} 
            />
            <NavItem 
              icon={<ShieldCheck size={22} />} 
              label="Admin" 
              active={currentScreen === 'admin'} 
              onClick={() => setCurrentScreen('admin')} 
            />
          </nav>
        )}

        {/* Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/10 rounded-full"></div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-gold' : 'text-white/30 hover:text-white/60'}`}
    >
      {icon}
      <span className="text-[10px] uppercase tracking-tighter font-medium">{label}</span>
    </button>
  );
}

// --- Screens ---

function SplashScreen() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-bg-deep relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="grid grid-cols-4 gap-4 p-4">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="aspect-square border border-gold rounded-full opacity-20"></div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-gold-dark to-gold p-1 mb-12 gold-glow">
          <div className="w-full h-full rounded-full bg-bg-deep flex items-center justify-center text-6xl">
            🦁
          </div>
        </div>
        
        <span className="cinzel text-gold text-xs tracking-[0.4em] uppercase mb-4">Exquisite Heritage</span>
        <h1 className="serif-heading text-white text-6xl font-bold tracking-tight mb-2">SRI LANKA</h1>
        <p className="serif-heading italic text-gold/80 text-xl">Pearl of the Indian Ocean</p>
      </motion.div>

      <div className="absolute bottom-20 flex gap-2">
        <div className="w-2 h-2 rounded-full bg-gold"></div>
        <div className="w-2 h-2 rounded-full bg-white/20"></div>
        <div className="w-2 h-2 rounded-full bg-white/20"></div>
      </div>

      <p className="absolute bottom-12 cinzel text-white/20 text-[10px] tracking-[0.2em] uppercase">
        Ceylon Royal Travels & Co.
      </p>
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="h-full w-full flex flex-col bg-bg-deep">
      <div className="h-[45%] w-full relative overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1546708973-b339540b5162?q=80&w=800&auto=format&fit=crop" 
          alt="Sri Lanka Paradise" 
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-deep via-transparent to-black/40"></div>
        <div className="absolute bottom-8 left-8 right-8">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-gold" />
            <span className="cinzel text-gold text-[10px] tracking-[0.3em] uppercase">Private Journey</span>
          </div>
          <h1 className="serif-heading text-white text-4xl font-bold leading-tight">
            Continue exploring<br/>paradise
          </h1>
        </div>
      </div>

      <div className="px-8 pt-8 flex flex-col flex-1">
        <div className="mb-6 space-y-1.5">
          <label className="cinzel text-gold text-[10px] tracking-widest uppercase ml-1">Email Address</label>
          <input 
            className="w-full bg-bg-card border-0 border-b border-gold-dark text-white px-4 py-4 rounded-t-lg focus:ring-0 focus:border-gold transition-all placeholder:text-gray-600" 
            placeholder="explorer@luxury.ceylon" 
            type="email"
            defaultValue="anika.p@ceylontravel.com"
          />
        </div>
        
        <div className="mb-6 space-y-1.5">
          <label className="cinzel text-gold text-[10px] tracking-widest uppercase ml-1">Password</label>
          <input 
            className="w-full bg-bg-card border-0 border-b border-gold-dark text-white px-4 py-4 rounded-t-lg focus:ring-0 focus:border-gold transition-all placeholder:text-gray-600" 
            placeholder="••••••••" 
            type="password"
            defaultValue="password123"
          />
          <div className="flex justify-end">
            <button className="text-gold text-xs font-medium tracking-wide hover:text-white transition-colors">Forgot password?</button>
          </div>
        </div>

        <button 
          onClick={onLogin}
          className="w-full bg-gradient-to-r from-gold-dark to-gold py-4 rounded-xl text-bg-deep font-bold cinzel tracking-widest text-sm shadow-xl mt-2 active:scale-[0.98] transition-transform"
        >
          Begin Journey
        </button>

        <div className="flex items-center gap-4 my-8">
          <div className="h-[0.5px] flex-1 bg-white/10"></div>
          <span className="cinzel text-white/30 text-[9px] uppercase tracking-[0.2em]">Authentication</span>
          <div className="h-[0.5px] flex-1 bg-white/10"></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 py-3.5 rounded-xl hover:bg-white/10 transition-all">
            <span className="text-white text-xs font-medium tracking-wide">Apple</span>
          </button>
          <button className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 py-3.5 rounded-xl hover:bg-white/10 transition-all">
            <span className="text-white text-xs font-medium tracking-wide">Google</span>
          </button>
        </div>

        <div className="mt-auto pb-10 text-center">
          <p className="text-white/40 text-xs tracking-wide">
            New to Ceylon? 
            <button className="text-gold font-semibold ml-1">Request Invitation</button>
          </p>
        </div>
      </div>
    </div>
  );
}

function HomeScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24">
      <div className="flex justify-between items-start mb-8">
        <div>
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Colombo, 29°C</p>
          <h2 className="serif-heading text-3xl font-bold text-white leading-tight">
            Good morning,<br/>
            <span className="text-gold">Anika</span>
          </h2>
        </div>
        <div className="w-12 h-12 rounded-full border-2 border-gold p-0.5">
          <img 
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop" 
            alt="Profile" 
            className="w-full h-full rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
        <input 
          type="text" 
          placeholder="Where would you like to go?" 
          className="w-full bg-bg-card border border-white/5 rounded-2xl py-4 pl-12 pr-16 text-sm text-white focus:ring-1 focus:ring-gold focus:border-gold transition-all"
        />
        <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-gold p-2.5 rounded-xl text-bg-deep">
          <Plus size={20} />
        </button>
      </div>

      <div className="relative rounded-3xl overflow-hidden aspect-[4/5] mb-8 group cursor-pointer" onClick={() => onNavigate('explore')}>
        <img 
          src="https://images.unsplash.com/photo-1586173806725-97886452690c?q=80&w=800&auto=format&fit=crop" 
          alt="Sigiriya" 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>
        
        <div className="absolute top-6 left-6">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full">
            <span className="text-gold text-[10px] font-bold uppercase tracking-widest">Editor's Choice</span>
          </div>
        </div>

        <div className="absolute top-6 right-6">
          <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <Star size={12} className="text-gold fill-gold" />
            <span className="text-white text-xs font-bold">4.9</span>
          </div>
        </div>

        <div className="absolute bottom-8 left-8 right-8">
          <p className="text-white/60 text-xs uppercase tracking-widest mb-1">Cultural Triangle</p>
          <h3 className="serif-heading text-3xl font-bold text-white mb-4">Ancient Fortress of Sigiriya</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-white/60">
              <MapPin size={14} />
              <span className="text-xs">Matale District</span>
            </div>
            <button className="bg-white text-bg-deep px-6 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase">Explore</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <CategoryItem icon={<Waves size={20} />} label="Beaches" />
        <CategoryItem icon={<Sparkles size={20} />} label="Wildlife" />
        <CategoryItem icon={<Coffee size={20} />} label="Cuisine" />
        <CategoryItem icon={<Sparkles size={20} />} label="AI Plan" active />
      </div>
    </div>
  );
}

function CategoryItem({ icon, label, active = false }: { icon: ReactNode, label: string, active?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`w-full aspect-square rounded-2xl flex items-center justify-center transition-all ${active ? 'bg-gold text-bg-deep shadow-lg shadow-gold/20' : 'bg-bg-card border border-white/5 text-white/60 hover:border-gold/30'}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-medium uppercase tracking-wider ${active ? 'text-gold' : 'text-white/40'}`}>{label}</span>
    </div>
  );
}

function ExploreScreen() {
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Beaches', 'Heritage', 'Wildlife'];

  return (
    <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24">
      <header className="mb-8">
        <p className="cinzel text-gold text-[10px] tracking-[0.3em] uppercase mb-2">Ceylon Discovery</p>
        <h1 className="serif-heading text-4xl font-bold text-white">Explore Destinations</h1>
      </header>

      <div className="relative w-full aspect-video rounded-3xl bg-bg-card border border-white/5 mb-8 overflow-hidden p-4">
        {/* Map Mockup */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full grid grid-cols-10 grid-rows-6 gap-4">
            {Array.from({ length: 60 }).map((_, i) => (
              <div key={i} className="w-1 h-1 bg-gold rounded-full"></div>
            ))}
          </div>
        </div>
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center">
            <div className="relative">
              <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center animate-pulse">
                <div className="w-6 h-6 bg-gold rounded-full border-4 border-bg-deep"></div>
              </div>
              <div className="absolute -top-10 -right-10 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">🌸</div>
              <div className="absolute bottom-0 -left-12 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">🐘</div>
              <div className="absolute top-4 -right-16 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">🌊</div>
            </div>
          </div>
          <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 self-start">
            <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">Live Interactive Map</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-8 overflow-x-auto no-scrollbar">
        {tabs.map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-full text-xs font-bold tracking-wider uppercase transition-all whitespace-nowrap ${activeTab === tab ? 'bg-gold text-bg-deep' : 'bg-bg-card border border-white/5 text-white/40'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <DestinationCard 
          image="https://images.unsplash.com/photo-1586173806725-97886452690c?q=80&w=400&auto=format&fit=crop"
          name="Sigiriya Rock Fortress"
          region="Cultural Triangle"
          rating={4.9}
          emoji="🏯"
        />
        <DestinationCard 
          image="https://images.unsplash.com/photo-1546708973-b339540b5162?q=80&w=400&auto=format&fit=crop"
          name="Yala Safari Park"
          region="National Park"
          rating={4.8}
          emoji="🐘"
        />
      </div>
    </div>
  );
}

function DestinationCard({ image, name, region, rating, emoji }: { image: string, name: string, region: string, rating: number, emoji: string }) {
  return (
    <div className="bg-bg-card border border-white/5 rounded-3xl overflow-hidden group cursor-pointer">
      <div className="relative h-40">
        <img src={image} alt={name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-card to-transparent"></div>
        <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md px-2 py-1 rounded-full flex items-center gap-1">
          <Star size={10} className="text-gold fill-gold" />
          <span className="text-white text-[10px] font-bold">{rating}</span>
        </div>
        <div className="absolute -bottom-4 left-4 w-12 h-12 bg-bg-card rounded-2xl flex items-center justify-center text-2xl shadow-xl">
          {emoji}
        </div>
      </div>
      <div className="p-5 pt-8">
        <p className="text-gold text-[9px] uppercase tracking-widest font-bold mb-1">{region}</p>
        <h4 className="serif-heading text-white text-sm font-bold leading-tight mb-4">{name}</h4>
        <div className="flex items-center justify-between text-white/30">
          <span className="text-[10px] font-medium uppercase tracking-widest">History</span>
          <ChevronRight size={14} />
        </div>
      </div>
    </div>
  );
}

function HotelsScreen() {
  return (
    <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24">
      <header className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <button className="w-10 h-10 rounded-full bg-bg-card border border-white/5 flex items-center justify-center text-white">
            <ArrowLeft size={20} />
          </button>
          <button className="w-10 h-10 rounded-full bg-bg-card border border-white/5 flex items-center justify-center text-white">
            <Search size={20} />
          </button>
        </div>
        <p className="cinzel text-gold text-[10px] tracking-[0.3em] uppercase mb-2">Stays in Ceylon</p>
        <h1 className="serif-heading text-4xl font-bold text-white mb-4">Luxury Hotels</h1>
        <p className="text-white/40 text-sm leading-relaxed">Curated collection of the island's most prestigious sanctuaries.</p>
      </header>

      <div className="flex gap-3 mb-8 overflow-x-auto no-scrollbar">
        <button className="px-6 py-3 rounded-full text-xs font-bold tracking-wider uppercase bg-gold text-bg-deep whitespace-nowrap">All Stays</button>
        <button className="px-6 py-3 rounded-full text-xs font-bold tracking-wider uppercase bg-bg-card border border-white/5 text-white/40 whitespace-nowrap">Cultural Triangle</button>
        <button className="px-6 py-3 rounded-full text-xs font-bold tracking-wider uppercase bg-bg-card border border-white/5 text-white/40 whitespace-nowrap">Tea Country</button>
      </div>

      <div className="space-y-6">
        <HotelCard 
          image="https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800&auto=format&fit=crop"
          name="Heritance Kandalama"
          location="Dambulla, Central Province"
          price={320}
          rating={4.9}
          category="Jungle Luxury"
        />
      </div>
    </div>
  );
}

function HotelCard({ image, name, location, price, rating, category }: { image: string, name: string, location: string, price: number, rating: number, category: string }) {
  return (
    <div className="bg-bg-card border border-gold/20 rounded-[32px] p-6 relative overflow-hidden">
      <div className="flex gap-4 mb-6">
        <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0">
          <img src={image} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-start mb-1">
            <p className="text-gold text-[9px] uppercase tracking-widest font-bold">{category}</p>
            <div className="flex items-center gap-1">
              <Star size={10} className="text-gold fill-gold" />
              <span className="text-white text-[10px] font-bold">{rating}</span>
            </div>
          </div>
          <h3 className="serif-heading text-xl font-bold text-white mb-1">{name}</h3>
          <div className="flex items-center gap-1 text-white/40">
            <MapPin size={12} />
            <span className="text-[10px]">{location}</span>
          </div>
        </div>
      </div>

      <div className="h-[1px] w-full bg-white/5 mb-6"></div>

      <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold mb-4">Premium Amenities</p>
      <div className="flex flex-wrap gap-2 mb-8">
        <Amenity icon={<Waves size={14} />} label="Infinity Pool" />
        <Amenity icon={<Sparkles size={14} />} label="Ayurvedic Spa" />
        <Amenity icon={<Wifi size={14} />} label="Fiber WiFi" />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-gold text-2xl font-bold serif">$</span>
            <span className="text-white text-3xl font-bold serif">{price}</span>
          </div>
          <p className="text-white/30 text-[9px] uppercase tracking-widest font-bold">Per Night / Deluxe</p>
        </div>
        <button className="bg-gradient-to-br from-gold-dark to-gold px-8 py-4 rounded-2xl text-bg-deep font-bold text-sm flex items-center gap-2 shadow-lg shadow-gold/10">
          Book Now
          <Calendar size={16} />
        </button>
      </div>

      <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-gold/10 rounded-full blur-2xl"></div>
    </div>
  );
}

function Amenity({ icon, label }: { icon: ReactNode, label: string }) {
  return (
    <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-2 rounded-xl">
      <span className="text-gold">{icon}</span>
      <span className="text-white/60 text-[10px] font-medium">{label}</span>
    </div>
  );
}

function AIPlannerScreen({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);

  return (
    <div className="h-full w-full flex flex-col bg-bg-deep px-8 pt-12 pb-24">
      <div className="flex justify-center mb-12">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold-dark to-gold p-0.5 shadow-lg shadow-gold/20">
          <div className="w-full h-full rounded-full bg-bg-deep flex items-center justify-center text-3xl">
            ✨
          </div>
        </div>
      </div>

      <div className="text-center mb-10">
        <p className="text-white/40 text-[10px] uppercase tracking-[0.3em] font-bold mb-2">Powered by Ceylon AI</p>
        <h1 className="serif-heading text-4xl font-bold text-white uppercase tracking-tight">Trip Planner</h1>
      </div>

      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/5 -translate-y-1/2 z-0"></div>
        <StepIndicator num={1} label="Duration" active={step >= 1} current={step === 1} />
        <StepIndicator num={2} label="Style" active={step >= 2} current={step === 2} />
        <StepIndicator num={3} label="Budget" active={step >= 3} current={step === 3} />
        <StepIndicator num={4} label="Itinerary" active={step >= 4} current={step === 4} />
      </div>

      <div className="flex-1">
        <h2 className="text-white text-3xl font-bold mb-4">How long is your trip?</h2>
        <p className="text-white/40 text-sm mb-8">Select the number of days you'd like to explore the wonders of Sri Lanka.</p>

        <div className="grid grid-cols-2 gap-4">
          <OptionCard label="3" sub="Days" onClick={() => setStep(2)} />
          <OptionCard label="5" sub="Days" onClick={() => setStep(2)} />
          <OptionCard label="7" sub="Days" active onClick={() => setStep(2)} />
          <OptionCard label="10" sub="Days" onClick={() => setStep(2)} />
          <OptionCard label="14" sub="Days" onClick={() => setStep(2)} />
          <OptionCard label="Custom" sub="" icon={<Calendar size={20} />} onClick={() => setStep(2)} />
        </div>
      </div>

      {step > 1 && (
        <button 
          onClick={onComplete}
          className="w-full bg-gold text-bg-deep py-4 rounded-2xl font-bold cinzel tracking-widest text-sm mt-8"
        >
          Generate Itinerary
        </button>
      )}
    </div>
  );
}

function StepIndicator({ num, label, active, current }: { num: ReactNode, label: string, active: boolean, current: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 relative z-10">
      <div className={`h-1 w-12 rounded-full transition-all duration-500 ${active ? 'bg-gold' : 'bg-white/10'}`}></div>
      <span className={`text-[9px] uppercase tracking-widest font-bold transition-all ${current ? 'text-gold' : 'text-white/30'}`}>{label}</span>
    </div>
  );
}

function OptionCard({ label, sub, active = false, icon, onClick }: { label: string, sub: string, active?: boolean, icon?: ReactNode, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`aspect-square rounded-3xl flex flex-col items-center justify-center transition-all ${active ? 'bg-bg-card border-2 border-gold shadow-lg shadow-gold/10' : 'bg-bg-card border border-white/5 hover:border-gold/30'}`}
    >
      {icon ? (
        <div className="mb-2 text-white/40">{icon}</div>
      ) : (
        <span className={`text-4xl font-bold serif italic mb-1 ${active ? 'text-white' : 'text-white/60'}`}>{label}</span>
      )}
      <span className={`text-[10px] uppercase tracking-[0.2em] font-bold ${active ? 'text-gold' : 'text-white/30'}`}>{sub || 'Custom'}</span>
    </button>
  );
}

function ItineraryScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24">
      <header className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-bg-card border border-white/5 flex items-center justify-center text-white">
          <ArrowLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-gold text-[9px] uppercase tracking-[0.3em] font-bold mb-1">AI Generated</p>
          <h1 className="serif-heading text-xl font-bold text-white">Your Itinerary</h1>
        </div>
        <button className="w-10 h-10 rounded-full bg-bg-card border border-white/5 flex items-center justify-center text-white">
          <Share2 size={20} />
        </button>
      </header>

      <div className="bg-bg-card border border-white/10 rounded-[32px] p-8 mb-10 relative overflow-hidden">
        <div className="flex justify-between items-start mb-4">
          <h2 className="serif-heading text-3xl font-bold text-white leading-tight">7-Day History &<br/>Culture</h2>
          <div className="text-right">
            <p className="text-gold text-[10px] uppercase tracking-widest font-bold">Luxury</p>
            <p className="text-gold text-[10px] uppercase tracking-widest font-bold">Tier</p>
          </div>
        </div>
        <div className="flex gap-4 text-white/40 text-xs">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} />
            <span>7 Days</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin size={14} />
            <span>5 Regions</span>
          </div>
          <div className="flex items-center gap-1.5 text-gold">
            <Star size={14} className="fill-gold" />
            <span>AI Curated</span>
          </div>
        </div>
      </div>

      <div className="space-y-12 relative">
        <div className="absolute left-7 top-0 bottom-0 w-[1px] bg-gold/20"></div>
        
        <ItineraryItem 
          days="Days 1 - 2"
          title="Arrival in Colombo"
          desc="Settle into the historic Galle Face Hotel. Experience a private sunset tour of the Lotus Tower and a curated dinner at Ministry of Crab."
          emoji="🏙️"
          tags={['Galle Face Hotel', 'VIP Transfer']}
        />

        <ItineraryItem 
          days="Days 3 - 4"
          title="The Cultural Triangle"
          desc="Sunrise hike to the Sigiriya Rock Fortress. Afternoon luxury safari in Minneriya to witness the Great Elephant Gathering."
          emoji="🏯"
          tags={['Sigiriya', 'Private Safari']}
        />
      </div>

      <div className="mt-12 p-8 bg-bg-card rounded-[32px] border border-white/5">
        <h3 className="serif-heading text-2xl text-white mb-4">Ready to book?</h3>
        <p className="text-white/40 text-sm mb-6">Our concierge will arrange all hotels, transfers, and private experiences.</p>
        <button className="w-full bg-white text-bg-deep py-4 rounded-2xl font-bold text-sm">Contact Concierge</button>
      </div>
    </div>
  );
}

function ItineraryItem({ days, title, desc, emoji, tags }: { days: string, title: string, desc: string, emoji: string, tags: string[] }) {
  return (
    <div className="relative pl-20">
      <div className="absolute left-0 top-0 w-14 h-14 rounded-full bg-bg-card border border-gold/30 flex items-center justify-center text-2xl z-10">
        {emoji}
      </div>
      <div>
        <p className="text-gold text-[10px] uppercase tracking-widest font-bold mb-2">{days}</p>
        <h3 className="serif-heading text-2xl font-bold text-white mb-3">{title}</h3>
        <p className="text-white/40 text-sm leading-relaxed mb-4">{desc}</p>
        <div className="flex flex-wrap gap-2">
          {tags.map(tag => (
            <span key={tag} className="bg-gold/10 text-gold border border-gold/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'Good day! I am your personal Ceylon Concierge. How may I assist with your Sri Lankan journey?', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are a luxury travel concierge for Sri Lanka. Answer concisely and elegantly: ${input}`,
      });
      const botMsg: Message = { id: (Date.now()+1).toString(), role: 'assistant', content: response.text || 'Allow me to check that for you.', timestamp: new Date() };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = { id: (Date.now()+1).toString(), role: 'assistant', content: 'I apologize, the concierge line is momentarily busy. Please try again.', timestamp: new Date() };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-bg-deep">
      <header className="px-6 pt-12 pb-6 border-b border-white/5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-dark to-gold p-0.5">
          <div className="w-full h-full rounded-full bg-bg-deep flex items-center justify-center text-xl">🦁</div>
        </div>
        <div>
          <h1 className="serif-heading text-xl font-bold text-white">Ceylon Concierge</h1>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-white/40 text-xs">Online now</span>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-[24px] text-sm leading-relaxed ${msg.role === 'user' ? 'bg-gold text-bg-deep rounded-tr-none' : 'bg-bg-card text-white/80 rounded-tl-none border border-white/5'}`}>
              {msg.content}
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 bg-bg-deep border-t border-white/5">
        <div className="flex gap-3">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask your concierge..."
            className="flex-1 bg-bg-card border border-white/5 rounded-2xl px-5 py-4 text-white text-sm focus:border-gold outline-none"
          />
          <button onClick={handleSend} className="w-14 h-14 bg-gold rounded-2xl flex items-center justify-center text-bg-deep shrink-0">
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ProfileScreen({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="h-full w-full flex flex-col bg-bg-deep overflow-y-auto px-6 pt-12 pb-24">
      <div className="flex flex-col items-center mb-10">
        <div className="relative mb-6">
          <div className="w-28 h-28 rounded-full border-2 border-gold p-1">
            <img 
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300&auto=format&fit=crop" 
              alt="Profile" 
              className="w-full h-full rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute bottom-1 right-1 bg-gold w-8 h-8 rounded-full border-4 border-bg-deep flex items-center justify-center">
            <ShieldCheck size={14} className="text-bg-deep" />
          </div>
        </div>
        <h1 className="serif-heading text-3xl font-bold text-white">Anika Perera</h1>
        <p className="text-gold text-xs uppercase tracking-[0.2em] mt-1">Elite Explorer</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10">
        <StatItem value="12" label="Trips" />
        <StatItem value="48" label="Places" />
        <StatItem value="VIP" label="Status" />
      </div>

      <div className="bg-bg-card border border-white/5 rounded-[32px] overflow-hidden mb-6">
        <ProfileLink icon={<Calendar size={20} />} label="My Journeys" />
        <ProfileLink icon={<Bell size={20} />} label="Notifications" />
        <ProfileLink icon={<HelpCircle size={20} />} label="Help & Support" />
        <button onClick={onLogout} className="w-full p-6 flex items-center gap-4 text-red-400 hover:bg-red-500/5 transition-colors">
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
            <LogOut size={20} />
          </div>
          <span className="font-medium">Log Out</span>
        </button>
      </div>
    </div>
  );
}

function StatItem({ value, label }: { value: string, label: string }) {
  return (
    <div className="bg-bg-card border border-white/5 rounded-2xl p-4 flex flex-col items-center">
      <span className="text-white text-xl font-bold serif italic mb-0.5">{value}</span>
      <span className="text-white/30 text-[9px] uppercase tracking-wider font-bold">{label}</span>
    </div>
  );
}

function JourneyItem({ emoji, title, date }: { emoji: string, title: string, date: string }) {
  return (
    <div className="dark-glass rounded-[24px] p-4 flex items-center gap-4 cursor-pointer hover:bg-white/5 transition-colors">
      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-3xl shrink-0">
        {emoji}
      </div>
      <div className="flex-1">
        <h3 className="text-white text-sm font-bold mb-0.5">{title}</h3>
        <p className="text-white/30 text-[11px]">{date}</p>
      </div>
      <ChevronRight size={18} className="text-white/20" />
    </div>
  );
}

function ProfileLink({ icon, label }: { icon: ReactNode, label: string }) {
  return (
    <div className="p-6 border-b border-white/5 flex items-center justify-between hover:bg-white/5 cursor-pointer transition-colors">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60">
          {icon}
        </div>
        <span className="text-white/80 font-medium">{label}</span>
      </div>
      <ChevronRight size={18} className="text-white/20" />
    </div>
  );
}