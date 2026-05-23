interface PremiumToastProps {
  message: string;
}

export default function PremiumToast({ message }: PremiumToastProps) {
  if (!message) return null;

  return (
    <div className="absolute left-6 right-6 bottom-28 z-[80] rounded-2xl border border-gold/30 bg-bg-card/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
      <p className="text-sm font-medium text-white">{message}</p>
    </div>
  );
}
