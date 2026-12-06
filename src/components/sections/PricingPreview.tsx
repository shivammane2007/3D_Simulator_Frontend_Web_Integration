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
          <p className="text-sm text-[var(--text-muted)]">
            {t('No per-procedure surcharge, no scanner hardware leases. Simple monthly or annual subscriptions.')}
          </p>

          {/* Toggle Pills (20px radius) */}
          <div className="mt-8 inline-flex max-w-full flex-wrap justify-center items-center gap-1.5 p-1.5 rounded-full bg-[var(--surface)] border border-black/5 dark:border-white/10 shadow-level-1">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={cn(
                'min-h-[44px] px-5 py-2 text-xs font-medium rounded-full transition-all cursor-pointer inline-flex items-center justify-center',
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
                'min-h-[44px] px-5 py-2 text-xs font-medium rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                billingCycle === 'annual'
                  ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              )}
            >
              <span>{t('Annual billing')}</span>
              <span className={cn(
                'text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider',
                billingCycle === 'annual' ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)]' : 'bg-[var(--surface-2)] text-[var(--brand-green)]'
              )}>
                {t('Save 20%')}
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid (40px Stadium Frame for highlighted, 32px for standard) */}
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
                  'rounded-[40px] p-8 md:p-10 flex flex-col justify-between transition-all relative',
                  plan.highlight
                    ? 'bg-[var(--brand-tint-subtle)] text-[var(--text)] border-2 border-[var(--brand-green)] shadow-level-2 md:-translate-y-2'
                    : 'bg-[var(--surface)] text-[var(--text)] border border-black/5 dark:border-white/10 shadow-level-1 hover:shadow-level-2'
                )}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[var(--brand-green)] text-[var(--on-brand-green)] text-[10px] font-bold uppercase tracking-widest px-3.5 py-1 rounded-full shadow-sm">
                    {t(plan.badge)}
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-medium tracking-tight font-display mb-1">
                    {t(plan.name)}
                  </h3>
                  <p className={cn("text-xs mb-8", plan.highlight ? "text-[var(--text-muted)]" : "text-[var(--text-muted)]")}>
                    {t(plan.tagline)}
                  </p>

                  {/* Price */}
                  <div className="mb-8 pb-8 border-b border-inherit/15">
                    {price !== null ? (
                      <div className="flex items-baseline gap-1">
                        <span className="text-5xl font-medium tracking-tight font-display">
                          ${price}
                        </span>
                        <span className={cn("text-xs", plan.highlight ? "text-[var(--text-muted)]" : "text-[var(--text-muted)]")}>
                          / month
                        </span>
                      </div>
                    ) : (
                      <div className="text-3xl font-medium tracking-tight font-display">
                        Custom
                      </div>
                    )}
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.slice(0, 5).map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-xs">
                        <Check className="w-4 h-4 shrink-0 mt-0.5 text-[var(--brand-green)]" />
                        <span className="text-[var(--text)]">
                          {t(feature)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.ctaHref}
                  className={cn(
                    'w-full min-h-[44px] py-3 rounded-[20px] text-xs font-medium tracking-tight text-center transition-all inline-flex items-center justify-center gap-2',
                    plan.highlight
                      ? 'bg-[var(--action)] text-white hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)]'
                      : 'bg-[var(--surface)] text-[var(--action-link)] border border-[var(--action)]/35 hover:bg-[var(--action)] hover:text-white'
                  )}
                >
                  <span>{t(plan.ctaText)}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
