'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { routes } from '@/config/routes';
import { useLanguage } from '@/context/LanguageContext';
import { GlassButton } from '@/components/ui/GlassButton';

export default function FinalCTA() {
  const { t } = useLanguage();

  return (
    <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/5 dark:border-white/10">
      <div className="container-master">
        {/* 40px Stadium Brand Green Card — White button with green text (never violet on green) */}
        <div className="bg-[var(--brand-panel)] text-white rounded-panel p-10 md:p-20 text-center shadow-level-2 relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-6 relative z-10">
            <span className="text-eyebrow-master text-eyebrow-dot text-white/80">
              {t('EXPERIENCE THE PREVIEW')}
            </span>

            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-white font-display text-balance">
              {t('Empower your consultations with visual certainty.')}
            </h2>

            <p className="text-base sm:text-[17px] text-white/85 leading-relaxed max-w-xl mx-auto font-normal">
              {t('Test 85+ procedure simulations directly in your web browser. 468 landmark tracking precision with zero software installation.')}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <GlassButton
                asChild
                variant="panelPrimary"
                size="lg"
                className="min-h-[52px] px-8 py-3.5 text-base font-semibold"
              >
                <Link href={routes.simulate}>
                  <span>{t('Try Your Face')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </GlassButton>

              <GlassButton
                asChild
                variant="panelOutline"
                size="lg"
                className="min-h-[52px] px-8 py-3.5 text-base font-medium"
              >
                <Link href={routes.consultation}>
                  <span>{t('Book Practice Demo')}</span>
                </Link>
              </GlassButton>
            </div>

            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-[13px] text-white/80">
              <span>{t('• 100% On-Device Processing')}</span>
              <span>{t('• No Hardware Required')}</span>
              <span>{t('• Mobile & iPad Optimized')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
