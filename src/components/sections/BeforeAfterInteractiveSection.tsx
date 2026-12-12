'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import CompareSlider from '@/components/ui/CompareSlider';
import { useLanguage } from '@/context/LanguageContext';
import { GlassButton } from '@/components/ui/GlassButton';
import { cn } from '@/lib/utils';

interface ProcedureCase {
  id: 'rhinoplasty' | 'lip-augmentation' | 'blepharoplasty';
  tabLabel: string;
  beforeSrc: string;
  afterSrc: string;
  settings: {
    label: string;
    value: string;
  }[];
  href: string;
}

const PROCEDURES: ProcedureCase[] = [
  {
    id: 'rhinoplasty',
    tabLabel: 'Rhinoplasty',
    beforeSrc: '/images/simulator-output/rhinoplasty-cn-a-before.webp',
    afterSrc: '/images/simulator-output/rhinoplasty-cn-a-after.webp',
    settings: [
      { label: 'Tip Width', value: 'Refined 0.9mm' },
      { label: 'Alar Base Width', value: 'Narrower 1.2mm' },
    ],
    href: '/simulate/rhinoplasty',
  },
  {
    id: 'lip-augmentation',
    tabLabel: 'Lip augmentation',
    beforeSrc: '/images/simulator-output/lip-augmentation-black-c-before.webp',
    afterSrc: '/images/simulator-output/lip-augmentation-black-c-after.webp',
    settings: [
      { label: 'Lip Volume', value: '+70' },
    ],
    href: '/simulate/lip-augmentation',
  },
  {
    id: 'blepharoplasty',
    tabLabel: 'Blepharoplasty',
    beforeSrc: '/images/simulator-output/blepharoplasty-jpwoman62-b-before.webp',
    afterSrc: '/images/simulator-output/blepharoplasty-jpwoman62-b-after.webp',
    settings: [
      { label: 'Eyelid Definition', value: '40%' },
    ],
    href: '/simulate/blepharoplasty',
  },
];

export default function BeforeAfterInteractiveSection() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'rhinoplasty' | 'lip-augmentation' | 'blepharoplasty'>('rhinoplasty');

  const activeProcedure = PROCEDURES.find((p) => p.id === activeTab) || PROCEDURES[0];

  return (
    <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/5 dark:border-white/10 relative overflow-hidden">
      <div className="container-master">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column: Interactive Image Slider */}
          <div className="w-full max-w-[480px] mx-auto lg:mx-0">
            <CompareSlider
              key={activeProcedure.id}
              beforeSrc={activeProcedure.beforeSrc}
              afterSrc={activeProcedure.afterSrc}
              beforeAlt={`${activeProcedure.tabLabel} before simulation`}
              afterAlt={`${activeProcedure.tabLabel} simulated outcome`}
              beforeLabel={t('Before')}
              afterLabel={t('Simulated')}
              label={t(`Before and after comparison: drag to reveal ${activeProcedure.tabLabel.toLowerCase()} simulation`)}
              initialPosition={28}
              aspectClassName="aspect-square !rounded-card overflow-hidden shadow-level-1 border border-black/5 dark:border-white/10"
            />
            <p className="mt-3 text-[13px] text-[var(--text-muted)] tracking-tight">
              {t('Simulator output on an AI-generated face. Illustrative only.')}
            </p>
          </div>

          {/* Right Column: Heading, Tab Pills, Settings, Simulator Link */}
          <div className="flex flex-col space-y-7 max-w-lg mx-auto lg:mx-0 w-full">
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-medium tracking-tight text-[var(--text)] leading-[1.15]">
              {t('Their own face,')}
              <br />
              <span className="font-serif italic font-normal text-[var(--brand-green)]">
                {t('before and after.')}
              </span>
            </h2>

            {/* Procedure Pill Tabs */}
            <div
              className="inline-flex max-w-full overflow-x-auto scrollbar-none self-start p-1 rounded-full bg-[var(--surface)] border border-black/5 dark:border-white/10 shadow-xs"
              role="tablist"
              aria-label={t('Procedure comparison options')}
            >
              {PROCEDURES.map((proc) => {
                const isActive = activeTab === proc.id;
                return (
                  <GlassButton
                    key={proc.id}
                    type="button"
                    role="tab"
                    variant="surface"
                    size="sm"
                    active={isActive}
                    aria-selected={isActive}
                    onClick={() => setActiveTab(proc.id)}
                    className={cn(
                      'shrink-0 whitespace-nowrap px-4 sm:px-5 text-sm font-medium',
                      !isActive && 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    )}
                  >
                    {t(proc.tabLabel)}
                  </GlassButton>
                );
              })}
            </div>

            {/* Settings Used */}
            <div className="space-y-4 pt-1">
              <p className="text-[13px] font-semibold tracking-wider text-[var(--brand-green)] uppercase">
                {t('Settings used')}
              </p>
              <div className="space-y-3">
                {activeProcedure.settings.map((setting, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-base py-2 border-b border-[var(--teal-decor)]/30 last:border-b-0"
                  >
                    <span className="text-[var(--text-muted)] font-normal">{t(setting.label)}</span>
                    <span className="font-headline text-lg sm:text-xl text-[var(--text)] font-normal tracking-tight">
                      {setting.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Open Simulator Link */}
            <div className="pt-2">
              <Link
                href={activeProcedure.href}
                className="min-h-[44px] inline-flex items-center gap-2 text-base font-semibold text-[var(--action-link)] hover:underline underline-offset-4 transition-colors group"
              >
                <span>{t('Open the simulator')}</span>
                <ArrowRight className="w-4 h-4 text-[var(--action-link)] group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

