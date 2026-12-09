'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { pricingPlans } from '@/data/pricing';
import { routes } from '@/config/routes';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';

export default function PricingPreview() {
  const { t } = useLanguage();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');

  return (
    <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/5 dark:border-white/10">
      <div className="container-master">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-eyebrow-master text-eyebrow-dot">
            {t('TRANSPARENT SUBSCRIPTIONS')}
          </span>
          <h2 className="text-h2-section text-[var(--text)]">
            {t('Predictable pricing for practices of any scale.')}
          </h2>
          <p className="text-base sm:text-[17px] text-[var(--text-muted)]">
            {t('No per-procedure surcharge, no scanner hardware leases. Simple monthly or annual subscriptions.')}
          </p>

          {/* Toggle Pills */}
          <div className="mt-8 inline-flex max-w-full flex-wrap justify-center items-center gap-1.5 p-1.5 rounded-full bg-[var(--surface)] border border-black/5 dark:border-white/10 shadow-level-1">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={cn(
                'min-h-[44px] px-5 py-2 text-sm font-medium rounded-full transition-all cursor-pointer inline-flex items-center justify-center',
                billingCycle === 'monthly'
                  ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              )}
            >
              {t('Monthly billing')}
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={cn(
                'min-h-[44px] px-5 py-2 text-sm font-medium rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                billingCycle === 'annual'
                  ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              )}
            >
              <span>{t('Annual billing')}</span>
              <span className={cn(
                'text-[13px] px-2.5 py-0.5 rounded-full font-bold',
                billingCycle === 'annual' ? 'bg-[var(--surface)] text-[var(--brand-green)]' : 'bg-[var(--surface-2)] text-[var(--brand-green)]'
              )}>
                {t('Save 20%')}
              </span>
            </button>
          </div>
        </div>

        {/* Patient Credits First Strip */}
        <div className="mb-10 rounded-[28px] bg-[var(--surface)] border border-black/10 dark:border-white/10 p-6 sm:p-8 shadow-level-1 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)]">
              {t('FOR PATIENTS · 24-HOUR SIMULATOR PASS')}
            </p>
            <h3 className="font-headline text-2xl sm:text-3xl font-normal text-[var(--text)]">
              {t('Personal simulation credits, no subscription.')}
            </h3>
            <p className="text-base text-[var(--text-muted)] leading-relaxed">
              {t('First preview free. Unlock 24 hours of unlimited adjustments and comparisons on any procedure with a single credit.')}
            </p>
          </div>
          <Link
            href="/day-pass"
            className="shrink-0 min-h-[48px] px-7 py-3 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold tracking-tight inline-flex items-center gap-2 shadow-sm transition-colors"
          >
            <span>{t('Get credits')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Pricing Cards Grid — One Uniform Card Style, No Floating Pill */}
        <div className="grid md:grid-cols-3 gap-8 items-stretch mb-14">
          {pricingPlans.map((plan) => {
            const isStarter = plan.id === 'starter';
            const price = isStarter
              ? (billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice)
              : plan.monthlyPrice;

            return (
              <div
                key={plan.id}
                className={cn(
                  'rounded-[28px] p-8 flex flex-col justify-between transition-all relative',
                  plan.highlight
                    ? 'bg-[var(--brand-tint-subtle)] text-[var(--text)] border-2 border-[var(--brand-green)] shadow-level-2'
                    : 'bg-[var(--surface)] text-[var(--text)] border border-black/10 dark:border-white/10 shadow-level-1 hover:shadow-level-2'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-2xl font-medium tracking-tight font-headline">
                      {t(plan.name)}
                    </h3>
                    {plan.badge && (
                      <span className="shrink-0 bg-[var(--brand-green)] text-[var(--on-brand-green)] text-[13px] font-semibold px-3 py-1 rounded-full">
                        {t(plan.badge)}
                      </span>
                    )}
                  </div>
                  <p className="text-base text-[var(--text-muted)] mb-6 leading-relaxed">
                    {t(plan.tagline)}
                  </p>

                  {/* Price */}
                  <div className="mb-6 pb-6 border-b border-black/5 dark:border-white/10">
                    {price !== null ? (
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl sm:text-5xl font-medium tracking-tight font-headline">
                          ${price}
                        </span>
                        <span className="text-sm text-[var(--text-muted)]">
                          / month
                        </span>
                      </div>
                    ) : (
                      <div className="text-3xl font-medium tracking-tight font-headline">
                        Custom
                      </div>
                    )}
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.slice(0, 5).map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-base">
                        <Check className="w-4 h-4 shrink-0 mt-1 text-[var(--brand-green)]" />
                        <span className="text-[var(--text)] leading-relaxed">
                          {t(feature)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.ctaHref}
                  className={cn(
                    'w-full min-h-[48px] py-3 px-6 rounded-full text-base font-semibold tracking-tight text-center transition-all inline-flex items-center justify-center gap-2',
                    plan.highlight
                      ? 'bg-[var(--action)] text-white hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] shadow-sm'
                      : 'bg-[var(--surface)] text-[var(--brand-green)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] hover:border-[var(--brand-green)]'
                  )}
                >
                  <span>{t(plan.ctaText)}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
