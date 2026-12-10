import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, X, Minus, ExternalLink } from 'lucide-react';
import {
  COMPETITORS,
  COMPETITOR_SLUGS,
  getCompetitorBySlug,
  type ComparisonRow,
} from '@/data/competitors';
import { routes } from '@/config/routes';
import { buildAlternates } from '@/lib/seo/alternates';

export function generateStaticParams() {
  return COMPETITOR_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = getCompetitorBySlug(slug);
  if (!c) return { title: 'Comparison Not Found | Faceify Labs' };

  const description = `${c.name} vs Faceify Labs: head-to-head comparison of features, pricing, procedure count, and patient privacy. ${c.tagline}.`;

  return {
    title: `Faceify Labs vs ${c.name}: Honest Comparison`,
    description,
    alternates: buildAlternates(`/vs/${slug}`, 'en'),
    openGraph: {
      title: `Faceify Labs vs ${c.name}`,
      description: c.summary.slice(0, 160),
      type: 'article',
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `Faceify Labs vs ${c.name} comparison`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Faceify Labs vs ${c.name}`,
      description: c.summary.slice(0, 160),
      images: ['/opengraph-image'],
    },
  };
}

function VerdictIcon({ verdict }: { verdict: ComparisonRow['verdict'] }) {
  if (verdict === 'win') {
    return (
      <Check
        className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-1"
        aria-label="Faceify Labs advantage"
      />
    );
  }
  if (verdict === 'lose') {
    return (
      <X
        className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1"
        aria-label="Competitor advantage"
      />
    );
  }
  return (
    <Minus
      className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1"
      aria-label="Neutral difference"
    />
  );
}

export default async function VsCompetitorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = getCompetitorBySlug(slug);
  if (!c) notFound();

  const priceRow = c.rows.find(
    (r) =>
      r.feature.toLowerCase().includes('price') ||
      r.feature.toLowerCase().includes('cost'),
  );

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `What's the difference between ${c.name} and Faceify Labs?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: c.summary,
        },
      },
      {
        '@type': 'Question',
        name: `When should I choose ${c.name} over Faceify Labs?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: c.whenToChooseThem.join(' '),
        },
      },
      {
        '@type': 'Question',
        name: `When is Faceify Labs the better choice over ${c.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: c.whenToChooseFaceify.join(' '),
        },
      },
      {
        '@type': 'Question',
        name: `How much does Faceify Labs cost compared to ${c.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Faceify Labs is an annual surgeon seat priced by country, with no hardware and no setup. Compare to ${c.name}: ${
            priceRow?.competitor ?? 'see vendor for current pricing'
          }.`,
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[var(--background)] font-body overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Breadcrumb */}
      <div className="container mx-auto px-5 md:px-8 pt-10 md:pt-14 pb-0 max-w-4xl">
        <nav className="flex items-center gap-2 text-sm text-[var(--text-muted)] font-body">
          <Link
            href={routes.vs}
            className="min-h-[44px] inline-flex items-center gap-1.5 font-medium text-[var(--action-link)] hover:underline transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Comparisons</span>
          </Link>
          <span>/</span>
          <span className="truncate">{c.name}</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="container mx-auto px-5 md:px-8 pt-6 pb-10">
        <div className="max-w-4xl mx-auto">
          <p className="text-[13px] uppercase tracking-[0.14em] text-[var(--brand-green)] font-semibold mb-3">
            Comparison
          </p>
          <h1 className="text-3xl sm:text-5xl font-headline font-normal text-[var(--text)] mb-4 leading-[1.1] tracking-tight">
            Faceify Labs <span className="text-[var(--text-muted)]">vs</span> {c.name}
          </h1>
          <p className="text-lg sm:text-xl text-[var(--text-muted)] mb-3 font-medium">
            {c.tagline}
          </p>
          <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed font-body">
            {c.summary}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-6 text-[13px] sm:text-sm text-[var(--text-muted)]">
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="min-h-[44px] inline-flex items-center gap-1.5 font-medium text-[var(--action-link)] hover:underline transition-colors"
            >
              <span>Visit {c.name}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span aria-hidden="true">·</span>
            <span>Competitor details checked in May 2026</span>
          </div>
        </div>
      </section>

      {/* Head-to-head comparison */}
      <section className="container mx-auto px-5 md:px-8 py-6 sm:py-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-normal text-[var(--text)] mb-6 font-headline">
            Head-to-head
          </h2>

          {/* Mobile: stacked comparison cards to avoid horizontal overflow at 390px */}
          <ul className="md:hidden space-y-3 list-none p-0 m-0">
            {c.rows.map((row) => (
              <li
                key={row.feature}
                className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-subcard p-4 space-y-2.5 shadow-xs"
              >
                <p className="text-base font-semibold text-[var(--text)] font-headline">
                  {row.feature}
                </p>
                <dl className="space-y-2 m-0">
                  <div className="border-t border-black/5 dark:border-white/10 pt-2 flex items-start justify-between gap-4">
                    <dt className="text-[13px] font-medium text-[var(--text-muted)] shrink-0">
                      {c.name}
                    </dt>
                    <dd className="text-[14px] text-[var(--text-muted)] text-right">
                      {row.competitor}
                    </dd>
                  </div>
                  <div className="border-t border-black/5 dark:border-white/10 pt-2 flex items-start justify-between gap-4">
                    <dt className="text-[13px] font-semibold text-[var(--brand-green)] shrink-0">
                      Faceify Labs
                    </dt>
                    <dd className="text-[14px] text-[var(--text)] font-medium text-right inline-flex items-start justify-end gap-1.5">
                      <VerdictIcon verdict={row.verdict} />
                      <span>{row.faceify}</span>
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>

          {/* Desktop / Tablet: 3-column table */}
          <div className="hidden md:block bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-subcard overflow-hidden shadow-xs">
            <div className="grid grid-cols-12 gap-4 px-6 py-3.5 bg-[var(--surface-2)] border-b border-black/10 dark:border-white/10 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <div className="col-span-4">Feature</div>
              <div className="col-span-4">{c.name}</div>
              <div className="col-span-4 text-[var(--brand-green)]">Faceify Labs</div>
            </div>
            {c.rows.map((row, i) => (
              <div
                key={row.feature}
                className={`grid grid-cols-12 gap-4 px-6 py-4 text-base font-body ${
                  i < c.rows.length - 1 ? 'border-b border-black/5 dark:border-white/10' : ''
                }`}
              >
                <div className="col-span-4 font-semibold text-[var(--text)]">{row.feature}</div>
                <div className="col-span-4 text-[var(--text-muted)]">{row.competitor}</div>
                <div className="col-span-4 text-[var(--text)] flex items-start gap-2">
                  <VerdictIcon verdict={row.verdict} />
                  <span>{row.faceify}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* When to choose each */}
      <section className="container mx-auto px-5 md:px-8 py-10">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
          <div className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-subcard p-6 sm:p-7 shadow-xs">
            <h3 className="text-xl sm:text-2xl font-normal text-[var(--text)] mb-4 font-headline">
              Choose {c.name} when…
            </h3>
            <ul className="space-y-3 text-base text-[var(--text-muted)] font-body leading-relaxed">
              {c.whenToChooseThem.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[var(--text-muted)] shrink-0 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[var(--brand-green)]/8 dark:bg-[var(--surface-2)] border border-[var(--brand-green)]/35 rounded-subcard p-6 sm:p-7 shadow-xs">
            <h3 className="text-xl sm:text-2xl font-normal text-[var(--brand-green)] mb-4 font-headline">
              Choose Faceify Labs when…
            </h3>
            <ul className="space-y-3 text-base text-[var(--text)] font-body leading-relaxed">
              {c.whenToChooseFaceify.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTAs */}
      <section className="container mx-auto px-5 md:px-8 py-12 sm:py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-normal text-[var(--text)] mb-3 font-headline">
            Try Faceify Labs in your browser
          </h2>
          <p className="text-base sm:text-[17px] text-[var(--text-muted)] mb-8 font-body leading-relaxed">
            86 procedure simulators, no signup, no hardware. See for yourself before comparing further. Surgeon plans are priced by country.
          </p>
          <div className="flex flex-col sm:flex-row gap-3.5 justify-center">
            <Link
              href={routes.simulate}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white font-semibold text-base transition-colors shadow-sm"
            >
              <span>Try the simulators free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`/for-surgeons?source=vs&competitor=${slug}`}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[var(--surface)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] hover:border-[var(--brand-green)] text-[var(--brand-green)] font-semibold text-base transition-colors shadow-xs"
            >
              <span>For my practice</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Other comparisons */}
      <section className="container mx-auto px-5 md:px-8 py-10 border-t border-black/10 dark:border-white/10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-[13px] font-headline font-semibold uppercase tracking-wider text-[var(--brand-green)] mb-4">
            Other comparisons
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {COMPETITOR_SLUGS.filter((s) => s !== slug).map((s) => (
              <Link
                key={s}
                href={routes.vsCompetitor(s)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[var(--surface)] border border-black/10 dark:border-white/15 hover:border-[var(--brand-green)] text-[var(--text)] hover:text-[var(--action-link)] text-sm sm:text-base font-medium transition-colors shadow-2xs"
              >
                vs {COMPETITORS[s].name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
