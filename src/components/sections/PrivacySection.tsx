'use client';

import Link from 'next/link';
import { Monitor, Lock, ArrowRight } from 'lucide-react';
import { routes } from '@/config/routes';
import { useLanguage } from '@/context/LanguageContext';

export default function PrivacySection() {
  const { t } = useLanguage();

  return (
    <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/5 dark:border-white/10">
      <div className="container-master">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          {/* Left Column */}
          <div className="space-y-6">
            <span className="text-eyebrow-master text-eyebrow-dot">
              {t('PRIVACY ARCHITECTURE')}
            </span>
            <h2 className="text-h2-section text-[var(--text)]">
              {t('What happens to your photo.')}
            </h2>
            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
              {t('The real-time simulator runs entirely on-device inside your web browser. Zero patient photos are uploaded or stored on any remote cloud server during simulation.')}
            </p>

            <div className="space-y-4 pt-2">
              <div className="p-6 rounded-[24px] bg-[var(--surface)] border border-black/5 dark:border-white/10 shadow-level-1 space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[var(--text)]">
                  <Monitor className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>{t('On-Device Execution (Always)')}</span>
                </div>
                <p className="text-base text-[var(--text-muted)] leading-relaxed">
                  {t('Landmark tracking (468 points), 3D mesh deformation, before/after slider comparison, and parameter adjustments run 100% locally.')}
                </p>
              </div>

              <div className="p-6 rounded-[24px] bg-[var(--surface)] border border-black/5 dark:border-white/10 shadow-level-1 space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[var(--text)]">
                  <Lock className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>{t('Permanent Zero-Training Commitment')}</span>
                </div>
                <p className="text-base text-[var(--text-muted)] leading-relaxed">
                  {t('We never use patient photos to train machine learning models.')}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href={routes.trust}
                className="min-h-[48px] px-7 py-3 rounded-full bg-[var(--action)] text-white hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-base font-semibold tracking-tight transition-all inline-flex items-center gap-2 shadow-sm"
              >
                <span>{t('Read Full Privacy Commitment')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Stadium Card Diagram */}
          <div className="bg-[var(--surface)] rounded-[40px] p-8 md:p-10 border border-black/5 dark:border-white/10 shadow-level-2 space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[13px] font-bold uppercase tracking-widest text-[var(--brand-green)]">
                {t('ZERO DATA EGRESS')}
              </span>
              <h3 className="text-2xl font-medium tracking-tight text-[var(--text)] font-headline">
                {t('Device Isolation Boundary')}
              </h3>
            </div>

            <div className="space-y-3">
              {[
                '1. Patient photo loaded into local HTML5 Canvas',
                '2. 468 landmark coordinates extracted on device GPU',
                '3. 934-triangle mesh surface morphs in WebGL2 memory',
                '4. Direct parameter adjustments rendered in <200ms',
                '5. Zero photo bytes transmitted to any external server',
              ].map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-[16px] bg-[var(--surface)] dark:bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-sm sm:text-base font-medium text-[var(--text)] flex items-center gap-3 shadow-level-1"
                >
                  <span className="w-2 h-2 rounded-full bg-[var(--brand-green)] shrink-0" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
