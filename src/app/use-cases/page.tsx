import type { Metadata } from 'next';
import { USE_CASES } from '@/data/use-cases';
import Link from 'next/link';
import { ArrowRight, Clock, Users } from 'lucide-react';
import { getTranslations } from '@/i18n/messages';

export const metadata: Metadata = {
  title: 'Use Cases: How Surgeons Use Faceify Labs | Faceify Labs',
  description:
    'Deep-dive guides on how plastic surgeons integrate AI simulation into rhinoplasty consultations, medical tourism workflows, multi-procedure planning, and practice conversion strategy.',
  openGraph: {
    title: 'Use Cases | Faceify Labs',
    description:
      'How plastic surgeons in Bangkok, Seoul, and beyond integrate AI simulation into their workflows to increase conversions and reduce revision rates.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Faceify Labs: AI Surgical Simulation Platform',
      },
    ],
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  workflow: 'bg-[var(--surface-2)] text-[var(--brand-green)]',
  conversion: 'bg-[var(--surface-2)] text-[var(--brand-green)]',
  apac: 'bg-[var(--surface-2)] text-[var(--brand-green)]',
  privacy: 'bg-[var(--surface-2)] text-[var(--text-muted)]',
};

export default async function UseCasesIndexPage() {
  const [t, tCats] = await Promise.all([
    getTranslations('UseCases'),
    getTranslations('useCaseCategories'),
  ]);

  return (
    <div className="min-h-screen bg-[var(--background)] font-body">
      {/* Hero */}
      <section className="pt-8 md:pt-14 pb-16 border-b border-black/5 dark:border-white/10">
        <div className="container mx-auto px-5 md:px-8 max-w-4xl">
          <p className="text-[13px] font-semibold uppercase tracking-widest text-[var(--brand-green)] mb-4">
            {t('heroEyebrow')}
          </p>
          <h1 className="text-4xl md:text-5xl font-headline font-normal text-[var(--text)] mb-5 leading-tight">
            {t('heroHeadingLine1')}<br />
            <em className="italic text-[var(--brand-green)]">{t('heroHeadingBrand')}</em>
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-muted)] max-w-2xl leading-relaxed">
            {t('heroDescription')}
          </p>
        </div>
      </section>

      {/* Use case grid */}
      <section className="py-16">
        <div className="container mx-auto px-5 md:px-8 max-w-4xl">
          <div className="space-y-6">
            {USE_CASES.map((uc) => (
              <Link
                key={uc.slug}
                href={`/use-cases/${uc.slug}`}
                className="group block bg-[var(--surface)] rounded-[24px] border border-black/10 dark:border-white/10 p-7 hover:-translate-y-0.5 hover:shadow-md hover:border-[var(--brand-green)]/40 transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span
                        className={`px-3 py-1 text-[13px] font-semibold tracking-wide rounded-full ${
                          CATEGORY_COLORS[uc.category] ?? 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                        }`}
                      >
                        {tCats(uc.category)}
                      </span>
                      <span className="flex items-center gap-1 text-[13px] text-[var(--text-muted)]">
                        <Clock className="w-3.5 h-3.5" />
                        {uc.readTime} {t('minRead')}
                      </span>
                    </div>
                    <h2 className="text-2xl font-headline font-normal text-[var(--text)] group-hover:text-[var(--brand-green)] transition-colors mb-2 leading-snug">
                      {uc.title}
                    </h2>
                    <p className="text-base text-[var(--text-muted)] leading-relaxed mb-4">
                      {uc.subtitle}
                    </p>
                    <div className="flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
                      <Users className="w-3.5 h-3.5 text-[var(--brand-green)]" />
                      <span>{uc.targetAudience}</span>
                    </div>
                  </div>
                  <div className="shrink-0 mt-1">
                    <ArrowRight className="w-5 h-5 text-[var(--action-link)] group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                </div>

                {/* Key stats strip */}
                <div className="mt-6 pt-5 border-t border-black/5 dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {uc.keyStats.map((stat) => (
                    <div key={stat.label}>
                      <p className="text-xl font-headline font-normal text-[var(--text)]">{stat.value}</p>
                      <p className="text-[13px] text-[var(--text-muted)] leading-tight">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 border-t border-black/5 dark:border-white/10 bg-[var(--surface)]">
        <div className="container mx-auto px-5 md:px-8 max-w-4xl text-center">
          <h2 className="text-3xl font-headline font-normal text-[var(--text)] mb-3">
            {t('ctaHeading')}
          </h2>
          <p className="text-[var(--text-muted)] text-base mb-7 max-w-lg mx-auto">
            {t('ctaDescription')}
          </p>
          <Link
            href="/simulate"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold rounded-full transition-all shadow-sm"
          >
            {t('ctaButton')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
