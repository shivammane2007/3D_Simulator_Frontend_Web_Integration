'use client';

import Link from 'next/link';
import { ArrowRight, Camera, Cpu, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { GlassButtonLayers, getGlassButtonClasses } from '@/components/ui/GlassLayers';

const WALKTHROUGH_STEPS = [
  {
    number: '01',
    icon: Camera,
    title: 'Capture a consultation photo',
    description: 'Take a front or profile photo on any phone, iPad, or laptop in the room.',
  },
  {
    number: '02',
    icon: Cpu,
    title: 'Map 468 anatomical landmarks',
    description: 'Browser-native AI locates facial planes and structural contours with zero server latency.',
  },
  {
    number: '03',
    icon: SlidersHorizontal,
    title: 'Adjust surgical vectors live',
    description: 'Fine-tune tip rotation, dorsal height, and soft-tissue compression side-by-side.',
  },
];

export default function StickyCardsSection() {
  const { t } = useLanguage();

  return (
    <section
      className="relative w-full bg-[var(--background)] py-16 sm:py-20 md:py-24 overflow-x-clip border-y border-black/5 dark:border-white/10"
      aria-label="Consultation process walkthrough"
    >
      <div className="container-master space-y-10 sm:space-y-12">
        {/* Compact Section Header */}
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
            {t('HOW IT WORKS')}
          </p>
          <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.12]">
            {t('From photo to plan in')}{' '}
            <em className="italic font-normal text-[var(--brand-green)]">
              {t('four quick steps.')}
            </em>
          </h2>
          <p className="text-base sm:text-[17px] text-[var(--text-muted)] font-normal leading-relaxed">
            {t('Real-time photorealistic outcome simulation designed for the surgical consultation room — 100% browser-native.')}
          </p>
        </div>

        {/* 3-Across Compact Cards on Desktop, Short Clean Cards on Phone */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WALKTHROUGH_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-card p-6 sm:p-7 shadow-level-1 flex flex-col justify-between gap-5 transition-all hover:shadow-level-2"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-min bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="font-headline text-2xl sm:text-3xl font-semibold text-[var(--brand-green)] tabular-nums">
                    {step.number}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-headline text-xl sm:text-2xl font-normal text-[var(--text)] tracking-tight leading-snug">
                    {t(step.title)}
                  </h3>
                  <p className="text-base text-[var(--text-muted)] font-normal leading-relaxed">
                    {t(step.description)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Step 04 Compact Closing Green Banner (white button with green text — never violet on green) */}
        <Link
          href="/simulate/rhinoplasty"
          className="block rounded-card bg-[var(--brand-panel)] border border-[var(--brand-panel)] p-6 sm:p-8 shadow-level-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--focus-ring)] transition-shadow hover:shadow-level-3"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-white/80">
                <Sparkles className="w-4 h-4 text-white/90" aria-hidden="true" />
                <span>{t('Step 04 · Ready in under 60 seconds')}</span>
              </div>
              <h3 className="font-headline text-2xl sm:text-3xl font-normal text-white tracking-tight">
                {t('Close with visual certainty')}
              </h3>
              <p className="text-base text-white/85 font-normal leading-relaxed">
                {t('Align patient expectations and agree on a photorealistic preview before surgery.')}
              </p>
            </div>

            <span
              className={getGlassButtonClasses({
                variant: 'panelPrimary',
                size: 'lg',
                className: 'shrink-0 px-6 pointer-events-none',
              })}
            >
              <GlassButtonLayers />
              <span className="lg-button__label">
                <span>{t('Try Rhinoplasty Simulator')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
