import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { USE_CASES, getUseCaseBySlug } from '@/data/use-cases';
import { ArrowLeft, ArrowRight, Clock, Calendar, Users } from 'lucide-react';
import { getTranslations } from '@/i18n/messages';
import {
  GlassBreadcrumb,
  GlassBreadcrumbItem,
  GlassBreadcrumbLink,
  GlassBreadcrumbPage,
} from '@/components/ui/GlassBreadcrumb';
import { GlassButton } from '@/components/ui/GlassButton';

export function generateStaticParams() {
  return USE_CASES.map((uc) => ({ slug: uc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const uc = getUseCaseBySlug(slug);
  if (!uc) return { title: 'Use Case Not Found | Faceify Labs' };

  return {
    title: `${uc.title} | Faceify Labs`,
    description: uc.description,
    openGraph: {
      title: `${uc.title} | Faceify Labs`,
      description: uc.description,
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `${uc.title} — Faceify Labs`,
        },
      ],
    },
  };
}

const CATEGORY_COLORS: Record<string, string> = {
  workflow: 'bg-[var(--surface-2)] text-[var(--brand-green)]',
  conversion: 'bg-[var(--surface-2)] text-[var(--brand-green)]',
  apac: 'bg-[var(--surface-2)] text-[var(--brand-green)]',
  privacy: 'bg-[var(--surface-2)] text-[var(--text-muted)]',
};

export default async function UseCasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const uc = getUseCaseBySlug(slug);
  if (!uc) notFound();
  const tCats = await getTranslations('useCaseCategories');

  const pageUrl = `https://www.faceifylabs.com/use-cases/${slug}`;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: uc.title,
    description: uc.description,
    url: pageUrl,
    datePublished: uc.publishedDate,
    dateModified: uc.publishedDate,
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      name: 'Faceify Labs',
      url: 'https://www.faceifylabs.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Faceify Labs',
      url: 'https://www.faceifylabs.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.faceifylabs.com/logo.svg',
      },
    },
    isPartOf: {
      '@type': 'WebSite',
      name: 'Faceify Labs',
      url: 'https://www.faceifylabs.com',
    },
  };

  const medicalWebPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: uc.title,
    description: uc.description,
    url: pageUrl,
    inLanguage: 'en',
    medicalAudience: {
      '@type': 'MedicalAudience',
      audienceType: 'Clinician',
    },
    about: {
      '@type': 'SoftwareApplication',
      name: 'Faceify Labs',
      applicationCategory: 'MedicalApplication',
      url: 'https://www.faceifylabs.com',
    },
    isPartOf: {
      '@type': 'WebSite',
      name: 'Faceify Labs',
      url: 'https://www.faceifylabs.com',
    },
  };

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: uc.title,
    description: uc.description,
    step: uc.sections.map((section, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: section.heading,
      text: section.body.split('\n\n')[0],
    })),
  };

  const relatedUCs = USE_CASES.filter((u) => uc.relatedUseCases.includes(u.slug));

  return (
    <div className="min-h-screen bg-[var(--background)] font-body overflow-x-clip">
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(medicalWebPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      {/* Breadcrumb */}
      <div className="container mx-auto px-5 md:px-8 pt-10 md:pt-14 pb-0 max-w-3xl">
        <GlassBreadcrumb className="font-body">
          <GlassBreadcrumbItem>
            <GlassBreadcrumbLink asChild>
              <Link href="/use-cases">Use Cases</Link>
            </GlassBreadcrumbLink>
          </GlassBreadcrumbItem>
          <GlassBreadcrumbItem>
            <GlassBreadcrumbPage className="max-w-[260px] sm:max-w-[360px]">
              {uc.title}
            </GlassBreadcrumbPage>
          </GlassBreadcrumbItem>
        </GlassBreadcrumb>
      </div>

      {/* Hero */}
      <header className="container mx-auto px-5 md:px-8 pt-6 pb-12 max-w-3xl">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <span
            className={`px-3.5 py-1 text-[13px] font-semibold tracking-wider uppercase rounded-full ${
              CATEGORY_COLORS[uc.category] ?? 'bg-[var(--surface-2)] text-[var(--text-muted)]'
            }`}
          >
            {tCats(uc.category)}
          </span>
          <span className="flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
            <Clock className="w-3.5 h-3.5" />
            {uc.readTime} min read
          </span>
          <span className="flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(uc.publishedDate).toLocaleDateString('en-GB', {
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>

        <h1 className="text-3xl md:text-5xl font-headline font-normal text-[var(--text)] mb-4 leading-tight tracking-tight">
          {uc.title}
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed mb-5">{uc.subtitle}</p>

        <div className="flex items-start gap-2.5 text-sm sm:text-base text-[var(--text-muted)] p-4 bg-[var(--surface)] rounded-control border border-black/10 dark:border-white/10">
          <Users className="w-4 h-4 shrink-0 mt-1 text-[var(--brand-green)]" />
          <span>Written for: {uc.targetAudience}</span>
        </div>
      </header>

      {/* Key Stats */}
      <section className="border-y border-black/10 dark:border-white/10 bg-[var(--surface)]">
        <div className="container mx-auto px-5 md:px-8 py-8 max-w-3xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {uc.keyStats.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-headline font-normal text-[var(--text)]">{stat.value}</p>
                <p className="text-[13px] text-[var(--text-muted)] mt-0.5 leading-snug">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Article body */}
      <article className="container mx-auto px-5 md:px-8 py-14 max-w-3xl">
        <div className="space-y-12">
          {uc.sections.map((section) => (
            <div key={section.heading}>
              <h2 className="text-2xl md:text-3xl font-headline font-normal text-[var(--text)] mb-4 leading-snug">
                {section.heading}
              </h2>
              {section.body.split('\n\n').map((para, i) => (
                <p key={i} className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed mb-4 last:mb-0">
                  {para.trim()}
                </p>
              ))}
            </div>
          ))}
        </div>
      </article>

      {/* Related Simulators */}
      {uc.relatedProcedures.length > 0 && (
        <section className="border-t border-black/10 dark:border-white/10 bg-[var(--surface)] py-12">
          <div className="container mx-auto px-5 md:px-8 max-w-3xl">
            <h2 className="text-[13px] font-headline font-semibold uppercase tracking-widest text-[var(--brand-green)] mb-6">
              Try the Simulators
            </h2>
            <div className="flex flex-wrap gap-3">
              {uc.relatedProcedures.map((procSlug) => (
                <GlassButton
                  key={procSlug}
                  asChild
                  variant="soft"
                  size="sm"
                  className="px-5 py-2.5 text-sm sm:text-base font-medium"
                >
                  <Link href={`/simulate/${procSlug}`}>
                    {procSlug
                      .split('-')
                      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                      .join(' ')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </GlassButton>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Use Cases */}
      {relatedUCs.length > 0 && (
        <section className="border-t border-black/10 dark:border-white/10 py-12">
          <div className="container mx-auto px-5 md:px-8 max-w-3xl">
            <h2 className="text-[13px] font-headline font-semibold uppercase tracking-widest text-[var(--brand-green)] mb-6">
              Related Guides
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedUCs.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/use-cases/${rel.slug}`}
                  className="group block bg-[var(--surface)] rounded-control border border-black/10 dark:border-white/10 p-5 hover:border-[var(--brand-green)]/45 hover:shadow-sm transition-all duration-300"
                >
                  <span
                    className={`px-3 py-0.5 text-[13px] font-semibold tracking-wider uppercase rounded-full ${
                      CATEGORY_COLORS[rel.category] ?? 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                    } mb-3 inline-block`}
                  >
                    {tCats(rel.category)}
                  </span>
                  <h3 className="text-lg font-headline font-normal text-[var(--text)] group-hover:text-[var(--brand-green)] transition-colors leading-snug mb-1.5">
                    {rel.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed line-clamp-2">
                    {rel.subtitle}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Band */}
      <section className="border-t border-black/10 dark:border-white/10 bg-[var(--surface)] py-16">
        <div className="container mx-auto px-5 md:px-8 max-w-3xl text-center">
          <h2 className="text-2xl sm:text-3xl font-headline font-normal text-[var(--text)] mb-3">
            Ready to see it in your practice?
          </h2>
          <p className="text-[var(--text-muted)] text-base mb-7 max-w-lg mx-auto leading-relaxed">
            No hardware, no installation, just open a browser and start simulating.
          </p>
          <GlassButton asChild variant="prominent" size="lg" className="px-8 text-base">
            <Link href="/simulate">
              Try a Simulation
              <ArrowRight className="w-4 h-4" />
            </Link>
          </GlassButton>
        </div>
      </section>

      {/* Back nav */}
      <div className="border-t border-black/10 dark:border-white/10 py-8">
        <div className="container mx-auto px-5 md:px-8 max-w-3xl">
          <Link
            href="/use-cases"
            className="min-h-[44px] inline-flex items-center gap-2 text-base font-medium text-[var(--action-link)] hover:underline transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All use cases
          </Link>
        </div>
      </div>
    </div>
  );
}

