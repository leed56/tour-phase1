import { motion } from 'motion/react';
import { OnboardingSlide } from '../types';
import { TranslationKey } from '../i18n/translations';

interface Props {
  slide: OnboardingSlide;
  index: number;
  total: number;
  onNext: () => void;
  onSkip: () => void;
  t: (key: TranslationKey) => string;
}

export default function OnboardingScreen({ slide, index, total, onNext, onSkip, t }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative flex h-full flex-col justify-end overflow-hidden rounded-[2rem]"
      style={{
        backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.92), rgba(0,0,0,0.35)), url(${slide.image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <button onClick={onSkip} className="absolute right-6 top-8 text-sm text-white/80">
        {t('onboarding.skip')}
      </button>

      <div className="space-y-4 p-8">
        <div className="inline-flex w-fit rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs text-gold">
          {slide.badge}
        </div>

        <h1 className="text-4xl font-bold leading-tight text-white">
          {slide.title}
        </h1>

        <p className="text-sm leading-6 text-white/70">
          {slide.subtitle}
        </p>

        <div className="flex items-center justify-between pt-4">
          <div className="flex gap-2">
            {Array.from({ length: total }).map((_, dotIndex) => (
              <div
                key={dotIndex}
                className={`h-2 rounded-full transition-all ${dotIndex === index ? 'w-8 bg-gold' : 'w-2 bg-white/25'}`}
              />
            ))}
          </div>

          <button
            onClick={onNext}
            className="rounded-2xl bg-gold px-5 py-3 text-sm font-semibold text-black"
          >
            {index === total - 1 ? t('onboarding.start') : t('onboarding.next')}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
