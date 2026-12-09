'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function ShaderGallerySection() {
  const { t } = useLanguage();

  return (
    <section
      className="relative w-full bg-[var(--surface-2)] text-[var(--text)] overflow-x-clip border-y border-[var(--teal-decor)]/35"
      aria-label="Procedural Surgical Simulation Statement"
    >
      <div className="flex flex-col justify-between gap-8 sm:gap-10 md:gap-12 py-12 sm:py-16 md:py-20 px-5 sm:px-10 md:px-16">
        {/* Background Editorial Typography */}
        <h2 className="text-[clamp(2.1rem,7.5vw,10.5rem)] font-bold uppercase tracking-[-0.04em] leading-[0.88] sm:leading-[0.85] text-[var(--text)] text-justify [text-align-last:justify] break-words font-display">
          {t(
            'Somewhere between anatomy and precision new forms quietly start to emerge in harmony'
          )}
        </h2>

        <div className="flex items-center justify-end text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] text-[var(--text)]/70">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline">{t('85+ PROCEDURAL SIMULATIONS')}</span>
            <span className="hidden sm:inline" aria-hidden="true">•</span>
            <span>{t('100% ON-DEVICE GPU')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
