interface Props {
  onLogin: () => void;
}

export default function AdminLoginScreen({ onLogin }: Props) {
  const login = () => {
    sessionStorage.setItem('crt_admin_logged_in', 'true');
    onLogin();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
      <div className="luxury-card luxury-border gold-luxury-glow w-full max-w-md rounded-[2rem] p-8">
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Admin Portal</p>
        <h1 className="serif-heading mt-3 text-4xl font-bold">Ceylon Royal Travels</h1>
        <p className="mt-4 text-sm leading-7 text-white/55">
          Demo admin access for managing hotels, packages, POIs, vehicles, affiliate links, and bookings.
        </p>

        <input className="mt-8 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-white" defaultValue="admin@ceylonroyaltravels.com" />
        <input className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-white" type="password" defaultValue="admin123" />

        <button onClick={login} className="gold-shimmer mt-8 w-full rounded-2xl py-4 font-bold text-black">
          Enter Admin Dashboard
        </button>
      </div>
    </div>
  );
}
