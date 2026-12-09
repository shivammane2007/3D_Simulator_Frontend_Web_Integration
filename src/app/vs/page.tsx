import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { COMPETITORS, COMPETITOR_SLUGS } from '@/data/competitors';
import { routes } from '@/config/routes';
import { buildAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Faceify Labs vs Competitors: Honest Comparisons',
  description:
    'Compare Faceify Labs to Crisalix, Vectra, FaceTouchUp, AEDIT, and Arbrea. Head-to-head feature, pricing, and procedure-coverage breakdowns.',
  alternates: buildAlternates('/vs', 'en'),
  openGraph: {
    title: 'Faceify Labs vs Competitors: Honest Comparisons',
    description:
      'Head-to-head feature, pricing, and procedure-coverage breakdowns vs Crisalix, Vectra, FaceTouchUp, AEDIT, Arbrea.',
    url: 'https://www.faceifylabs.com/vs',
    type: 'website',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Faceify Labs vs Competitors',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Faceify Labs vs Competitors',
    description: 'Honest comparisons vs Crisalix, Vectra, FaceTouchUp, AEDIT, Arbrea.',
    images: ['/opengraph-image'],
  },
};

export default function VsHubPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] font-body overflow-x-clip">
      <section className="container mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-10">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[13px] uppercase tracking-[0.14em] text-[var(--brand-green)] font-semibold mb-3">
            Comparisons
          </p>
          <h1 className="text-3xl sm:text-5xl font-headline font-normal text-[var(--text)] mb-4 leading-[1.1] tracking-tight">
            Faceify Labs{' '}
            <em className="italic font-normal text-[var(--brand-green)]">vs the rest</em>
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed">
            Honest, line-by-line comparisons against the platforms surgeons actually evaluate.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-5 md:px-8 py-4 pb-16">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5">
          {COMPETITOR_SLUGS.map((slug) => {
            const c = COMPETITORS[slug];
            return (
              <Link
                key={slug}
                href={routes.vsCompetitor(slug)}
                className="group flex flex-col justify-between bg-[var(--surface)] border border-black/10 dark:border-white/10 hover:border-[var(--brand-green)]/50 hover:shadow-md rounded-[20px] p-6 sm:p-7 transition-all shadow-xs min-h-[168px]"
              >
                <div>
                  <h2 className="text-xl sm:text-2xl font-normal text-[var(--text)] mb-2 group-hover:text-[var(--brand-green)] transition-colors font-headline leading-snug">
                    Faceify Labs vs {c.name}
                  </h2>
                  <p className="text-base text-[var(--text-muted)] mb-5 font-body leading-relaxed line-clamp-2">
                    {c.tagline}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-base font-semibold text-[var(--action-link)]">
                  <span>Read comparison</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-black/10 dark:border-white/10 bg-[var(--surface)] py-14 sm:py-16">
        <div className="container mx-auto px-5 md:px-8 max-w-3xl text-center">
          <h2 className="text-2xl sm:text-3xl font-headline font-normal text-[var(--text)] mb-3">
            Try Faceify Labs in your browser
          </h2>
          <p className="text-base sm:text-[17px] text-[var(--text-muted)] mb-7 max-w-xl mx-auto leading-relaxed">
            86 procedure simulators, no signup, no hardware. See for yourself before comparing further.
          </p>
          <div className="flex flex-col sm:flex-row gap-3.5 justify-center">
            <Link
              href={routes.simulate}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold transition-colors shadow-sm"
            >
              <span>Try the simulators free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={routes.surgeons}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[var(--surface)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] hover:border-[var(--brand-green)] text-[var(--brand-green)] text-base font-semibold transition-colors shadow-xs"
            >
              <span>Explore for Surgeons</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
