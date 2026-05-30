import { Compass, Home, Hotel, Package, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Screen } from '../types';

interface Props {
  active: Screen;
  onNavigate: (screen: Screen) => void;
}

export default function PremiumBottomNav({ active, onNavigate }: Props) {
  return (
    <nav className="absolute bottom-0 left-0 right-0 z-50 border-t border-gold/15 bg-bg-deep/90 px-5 pb-7 pt-3 backdrop-blur-2xl gold-luxury-glow">
      <div className="luxury-card flex items-center justify-between rounded-[1.7rem] px-4 py-3">
        <NavButton label="Home" active={active === 'home'} onClick={() => onNavigate('home')} icon={<Home size={20} />} />
        <NavButton label="Explore" active={active === 'explore'} onClick={() => onNavigate('explore')} icon={<Compass size={20} />} />
        <NavButton label="Hotels" active={active === 'hotels'} onClick={() => onNavigate('hotels')} icon={<Hotel size={20} />} />
        <NavButton label="Trips" active={active === 'packages'} onClick={() => onNavigate('packages')} icon={<Package size={20} />} />
        <NavButton label="Profile" active={active === 'profile'} onClick={() => onNavigate('profile')} icon={<User size={20} />} />
      </div>
    </nav>
  );
}

function NavButton({ label, active, icon, onClick }: { label: string; active: boolean; icon: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex min-w-12 flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-[10px] transition-all ${active ? 'bg-gold/15 text-gold' : 'text-white/35'}`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}
