'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import CompareSlider from '@/components/ui/CompareSlider';
import { routes } from '@/config/routes';
import { useLanguage } from '@/context/LanguageContext';

interface HeroStudy {
  id: string;
  slug: string;
  tab: string;
  title: string;
  summary: string;
  beforeSrc: string;
  afterSrc: string;
  initialPos: number;
  metrics: { label: string; value: string }[];
}

const HERO_STUDIES: HeroStudy[] = [
  {
    id: 'rhinoplasty',
    slug: 'rhinoplasty',
    tab: 'Rhinoplasty',
    title: 'Dorsal & tip alignment',
    summary: 'Sub-millimeter nasal contour adjustment anchored to your own midface proportions.',
    beforeSrc: '/images/simulator-output/rhinoplasty-bulbous-bul-a-before.webp',
    afterSrc: '/images/simulator-output/rhinoplasty-bulbous-bul-a-after.webp',
    initialPos: 44,
    metrics: [
      { label: 'Tip Refinement', value: '-1.8 mm' },
      { label: 'Alar Base Width', value: '-1.4 mm' },
      { label: 'Mesh Architecture', value: '468 Landmarks' },
    ],
  },
  {
    id: 'lip',
    slug: 'lip-augmentation',
    tab: 'Lip Balance',
    title: 'Vermilion contour & ratio',
    summary: 'Graduated upper-to-lower lip volume simulation preserving natural border definition.',
    beforeSrc: '/images/simulator-output/lip-augmentation-black-c-before.webp',
    afterSrc: '/images/simulator-output/lip-augmentation-black-c-after.webp',
    initialPos: 48,
    metrics: [
      { label: 'Lip Projection', value: '+18%' },
      { label: 'Golden Ratio Balance', value: '1 : 1.6' },
      { label: 'Processing', value: 'On-Device GPU' },
    ],
  },
  {
    id: 'blepharoplasty',
    slug: 'blepharoplasty',
    tab: 'Eyelid Lift',
    title: 'Upper lid definition',
    summary: 'Pre-tarsal crease clearance preview calibrated to your resting orbital anatomy.',
    beforeSrc: '/images/simulator-output/blepharoplasty-jpwoman62-b-before.webp',
    afterSrc: '/images/simulator-output/blepharoplasty-jpwoman62-b-after.webp',
    initialPos: 46,
    metrics: [
      { label: 'Crease Clearance', value: '+1.2 mm' },
      { label: 'Symmetry Check', value: 'Paired Landmarks' },
      { label: 'Server Uploads', value: '0 Bytes' },
    ],
  },
];

export default function HeroSection() {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<string>(HERO_STUDIES[0].id);
  const study = HERO_STUDIES.find((item) => item.id === activeId) ?? HERO_STUDIES[0];

  return (
    <section
      className="relative w-full overflow-x-clip bg-[var(--background)] pt-4 pb-16 sm:pt-8 sm:pb-20 md:pt-12 md:pb-24"
      aria-labelledby="home-hero-heading"
    >
      <div className="container-master relative z-10">
        {/* Centered /for-patients hero lockup — keeps primary violet CTA in the first phone screen */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
            {t('AI SURGICAL SIMULATION')}
          </p>

          <h1
            id="home-hero-heading"
            className="mt-4 mb-5 font-headline text-[2.65rem] sm:text-6xl md:text-[4.25rem] font-normal tracking-[-0.02em] leading-[1.06] text-[var(--text)] text-balance"
          >
            {t('See your face.')}{' '}
            <em className="italic font-normal text-[var(--brand-green)]">
              {t("Not someone else's.")}
            </em>
          </h1>

          <p className="mx-auto mb-7 max-w-2xl text-base sm:text-[17px] leading-relaxed text-[var(--text-muted)] font-normal">
            {t('A photoreal AI preview on your own photo, guided by real anatomical landmarks.')}
          </p>

          {/* Primary & Secondary Buttons */}
          <div className="mb-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
            <Link
              href={routes.simulate}
              className="min-h-[54px] px-8 py-3.5 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold tracking-tight shadow-sm transition-all inline-flex items-center justify-center gap-2.5"
            >
              <Sparkles className="w-4 h-4 shrink-0 text-white" aria-hidden="true" />
              <span>{t('Try it free on your photo')}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>

            <Link
              href={routes.procedures}
              className="min-h-[54px] px-7 py-3.5 rounded-full bg-[var(--surface)] text-[var(--brand-green)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] hover:border-[var(--brand-green)] text-base font-medium tracking-tight shadow-xs transition-all inline-flex items-center justify-center gap-2"
            >
              <span>{t('Browse all simulators')}</span>
            </Link>
          </div>

          {/* Reassurance ticks: clean vertical list on phone, inline on sm+ */}
          <ul className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-y-2.5 sm:gap-x-8 sm:gap-y-2.5 text-[13px] sm:text-sm font-medium text-[var(--text-muted)] list-none p-0 m-0">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--brand-green)]" aria-hidden="true" />
              <span>{t('First preview free')}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--brand-green)]" aria-hidden="true" />
              <span>{t('No app download')}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--brand-green)]" aria-hidden="true" />
              <span>{t('Photo deleted after 1 hour')}</span>
            </li>
          </ul>
        </div>

        {/* Architectural Interactive Preview Stage */}
        <div className="mx-auto mt-12 sm:mt-16 max-w-5xl">
          <div className="relative rounded-panel bg-[var(--surface)] border border-black/10 dark:border-white/10 shadow-level-2 p-4 sm:p-6 md:p-8">
            {/* Subtle Swiss registration corner hairlines (decorative teal) */}
            <span
              className="hidden sm:block pointer-events-none absolute top-4 left-4 w-3 h-3 border-t border-l border-[var(--teal-decor)]/50 rounded-tl-min"
              aria-hidden="true"
            />
            <span
              className="hidden sm:block pointer-events-none absolute top-4 right-4 w-3 h-3 border-t border-r border-[var(--teal-decor)]/50 rounded-tr-min"
              aria-hidden="true"
            />
            <span
              className="hidden sm:block pointer-events-none absolute bottom-4 left-4 w-3 h-3 border-b border-l border-[var(--teal-decor)]/50 rounded-bl-min"
              aria-hidden="true"
            />
            <span
              className="hidden sm:block pointer-events-none absolute bottom-4 right-4 w-3 h-3 border-b border-r border-[var(--teal-decor)]/50 rounded-br-min"
              aria-hidden="true"
            />

            {/* Header Bar: Procedure Selector + On-Device Status */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--teal-decor)]/25">
              <div
                className="flex items-center gap-2 overflow-x-auto scrollbar-none max-w-full"
                role="tablist"
                aria-label={t('Preview case study')}
              >
                {HERO_STUDIES.map((item) => {
                  const active = item.id === study.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveId(item.id)}
                      className={`min-h-[44px] shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)] shadow-xs'
                          : 'bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {t(item.tab)}
                    </button>
                  );
                })}
              </div>

              <span className="text-[13px] font-medium text-[var(--brand-green)] tracking-tight">
                {t('Runs in browser · Zero photo uploads')}
              </span>
            </div>

            {/* Split Interactive Comparison + Anatomical Ledger */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-6 md:gap-8 items-center">
              <div>
                <CompareSlider
                  key={study.id}
                  beforeSrc={study.beforeSrc}
                  afterSrc={study.afterSrc}
                  beforeAlt={`${study.tab} before simulation`}
                  afterAlt={`${study.tab} simulated preview`}
                  beforeLabel={t('Before')}
                  afterLabel={t('Preview')}
                  label={t(`Interactive ${study.tab.toLowerCase()} comparison slider`)}
                  initialPosition={study.initialPos}
                  aspectClassName="aspect-[4/3] sm:aspect-[5/4] !rounded-subcard sm:!rounded-compact md:!rounded-min overflow-hidden border border-black/5 dark:border-white/10"
                  eager
                />
              </div>

              <div className="flex flex-col justify-between text-left space-y-6">
                <div className="space-y-2.5">
                  <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)]">
                    {t(study.tab)}
                  </p>
                  <h2 className="font-headline text-2xl sm:text-3xl font-normal text-[var(--text)] leading-tight">
                    {t(study.title)}
                  </h2>
                  <p className="text-base text-[var(--text-muted)] leading-relaxed">
                    {t(study.summary)}
                  </p>
                </div>

                {/* Anatomical telemetry ledger with decorative teal dividers */}
                <dl className="divide-y divide-[var(--teal-decor)]/25 border-y border-[var(--teal-decor)]/25 m-0">
                  {study.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <dt className="text-[13px] sm:text-sm font-medium text-[var(--text-muted)]">
                        {t(metric.label)}
                      </dt>
                      <dd className="font-headline text-lg sm:text-xl text-[var(--text)] tabular-nums">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div>
                  <Link
                    href={routes.simulateProcedure(study.slug)}
                    className="min-h-[44px] inline-flex items-center gap-2 text-base font-semibold text-[var(--action-link)] hover:underline underline-offset-4 group"
                  >
                    <span>{t(`Open ${study.tab} simulator`)}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-[13px] text-[var(--text-muted)]">
            {t('Drag the divider to compare. Illustrative AI-generated face shown; your own photo never leaves your device during real-time preview.')}
          </p>
        </div>
      </div>
    </section>
  );
}
