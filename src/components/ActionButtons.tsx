import { Heart, Share2 } from 'lucide-react';

interface Props {
  isFavorite: boolean;
  onFavorite: () => void;
  onShare: () => void;
}

export default function ActionButtons({ isFavorite, onFavorite, onShare }: Props) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onFavorite}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur-xl"
      >
        <Heart
          size={18}
          className={isFavorite ? 'fill-gold text-gold' : 'text-white'}
        />
      </button>

      <button
        onClick={onShare}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur-xl"
      >
        <Share2 size={18} />
      </button>
    </div>
  );
}
