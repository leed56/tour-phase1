import { Compass, Home, Hotel, Package, User } from 'lucide-react';
import { Screen } from '../types';

interface Props {
  active: Screen;
  onNavigate: (screen: Screen) => void;
}

export default function PremiumBottomNav({ active, onNavigate }: Props) {
  return (
    <nav className="absolute bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-bg-deep/95 px-6 pb-7 pt-3 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <NavButton label="Home" active={active === 'home'} onClick={() => onNavigate('home')} icon={<Home size={20} />} />
        <NavButton label="Explore" active={active === 'explore'} onClick={() => onNavigate('explore')} icon={<Compass size={20} />} />
        <NavButton label="Hotels" active={active === 'hotels'} onClick={() => onNavigate('hotels')} icon={<Hotel size={20} />} />
        <NavButton label="Trips" active={active === 'packages'} onClick={() => onNavigate('packages')} icon={<Package size={20} />} />
        <NavButton label="Profile" active={active === 'profile'} onClick={() => onNavigate('profile')} icon={<User size={20} />} />
      </div>
    </nav>
  );
}

function NavButton({ label, active, icon, onClick }: { label: string; active: boolean; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 text-[10px] ${active ? 'text-gold' : 'text-white/35'}`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}
