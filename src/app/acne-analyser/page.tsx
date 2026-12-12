import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  Check,
  FileText,
  Gauge,
  History,
  Microscope,
  Printer,
  ScanFace,
  Stethoscope,
  SunMoon,
} from 'lucide-react';
import { routes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import {
  ACNE_LANDING_COPY,
  ACNE_SAMPLE_CASES,
  type SeverityLevel,
} from '@/data/acne-landing';
import { GlassButton } from '@/components/ui/GlassButton';
import ClosingCtaBand from '@/components/marketing/ClosingCtaBand';
import FaqDisclosure from '@/components/marketing/FaqDisclosure';
import AcneAnnotatedSample from '@/components/analyse/AcneAnnotatedSample';

export const metadata: Metadata = {
  title: ACNE_LANDING_COPY.metaTitle,
  description: ACNE_LANDING_COPY.metaDescription,
  openGraph: {
    title: ACNE_LANDING_COPY.metaTitle,
    description: ACNE_LANDING_COPY.metaDescription,
    url: `${siteConfig.url}${routes.acneAnalyser}`,
  },
  alternates: {
    canonical: `${siteConfig.url}${routes.acneAnalyser}`,
  },
};

const STEP_ICONS = {
  photo: Camera,
  map: ScanFace,
  report: FileText,
} as const;

const REPORT_ICONS = {
  zoneMap: ScanFace,
  zoneScores: Gauge,
  lesionTypes: Microscope,
  ladder: Stethoscope,
  routine: SunMoon,
  share: Printer,
  history: History,
} as const;

function SeverityDots({ level }: { level: SeverityLevel }) {
  const filledCount =
    level === 'Clear' ? 0 : level === 'Mild' ? 2 : level === 'Moderate' ? 2 : 3;

  const activeColor =
    level === 'Mild'
      ? 'bg-[#6F937F]'
      : level === 'Moderate'
        ? 'bg-[#C49A45]'
        : 'bg-[#D9725B]';

  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className={`size-2 rounded-full ${
            index < filledCount
              ? activeColor
              : 'border border-black/25 dark:border-white/25 bg-transparent'
          }`}
        />
      ))}
    </span>
  );
}

export default function AcneAnalyserLandingPage() {
  const heroSample =
    ACNE_SAMPLE_CASES.find((item) => item.id === 'moderate') ?? ACNE_SAMPLE_CASES[0];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ACNE_LANDING_COPY.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const heroCircumference = 2 * Math.PI * 19;
  const heroProgress = heroCircumference * (1 - heroSample.overallScore / 100);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="w-full overflow-x-clip bg-[var(--background)] text-[var(--text)]">
        {/* ─── 1. HERO ─────────────────────────────────────────────────────── */}
        <section className="pt-8 pb-16 sm:pt-12 sm:pb-20 md:pt-16 md:pb-24 bg-[var(--background)]">
          <div className="container-master">
            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
              {/* Left Copy Column */}
              <div className="space-y-6 max-w-xl">
                <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
                  {ACNE_LANDING_COPY.hero.eyebrow}
                </p>

                <h1 className="font-headline text-[2.6rem] sm:text-5xl lg:text-[4rem] font-normal tracking-[-0.02em] leading-[1.06] text-[var(--text)] text-balance">
                  {ACNE_LANDING_COPY.hero.heading}
                </h1>

                <p className="text-base sm:text-[17px] leading-relaxed text-[var(--text-muted)] font-normal max-w-[46ch]">
                  {ACNE_LANDING_COPY.hero.subtext}
                </p>

                <div className="pt-1 space-y-3">
                  <GlassButton
                    asChild
                    variant="prominent"
                    size="lg"
                    className="min-h-[54px] px-7 py-3.5 text-base font-semibold gap-2.5"
                  >
                    <Link href={routes.acneAnalyse}>
                      <span>{ACNE_LANDING_COPY.hero.cta}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </GlassButton>

                  <p className="text-[13px] sm:text-sm text-[var(--text-muted)]">
                    {ACNE_LANDING_COPY.hero.priceNote}
                  </p>
                </div>
              </div>

              {/* Right Figure: Annotated Sample Output + Telemetry Readout */}
              <div className="w-full max-w-[460px] mx-auto lg:mx-0 lg:ml-auto space-y-3">
                <div className="rounded-panel overflow-hidden border border-black/10 dark:border-white/10 shadow-level-2 bg-[var(--surface)]">
                  <AcneAnnotatedSample sample={heroSample} variant="hero" priority />
                </div>

                {/* Overall Severity Dial Card */}
                <div className="flex items-center gap-4 rounded-subcard bg-[var(--surface)] border border-black/10 dark:border-white/10 p-3.5 shadow-level-1">
                  <div className="relative size-12 shrink-0 flex items-center justify-center">
                    <svg className="size-12 -rotate-90" viewBox="0 0 46 46" aria-hidden="true">
                      <circle
                        cx="23"
                        cy="23"
                        r="19"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        className="text-black/10 dark:text-white/15"
                      />
                      <circle
                        cx="23"
                        cy="23"
                        r="19"
                        fill="none"
                        stroke="#C49A45"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={heroCircumference}
                        strokeDashoffset={heroProgress}
                      />
                    </svg>
                    <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                      <span className="text-xs font-bold text-[var(--text)] tabular-nums">
                        {heroSample.overallScore}
                      </span>
                      <span className="text-[9px] text-[var(--text-muted)]">/100</span>
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      Overall severity
                    </p>
                    <p className="text-base font-semibold text-[var(--text)]">
                      {heroSample.overallLevel}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Higher means more redness contrast
                    </p>
                  </div>
                </div>

                {/* Pinned Cheek Telemetry Pair */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-subcard bg-[var(--surface)] border border-black/10 dark:border-white/10 p-3.5 shadow-level-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      [1] Left cheek
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                      {heroSample.zones[1].level}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {heroSample.zones[1].closestMatch}
                    </p>
                  </div>

                  <div className="rounded-subcard bg-[var(--surface)] border border-black/10 dark:border-white/10 p-3.5 shadow-level-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      [2] Right cheek
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                      {heroSample.zones[2].level}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {heroSample.zones[2].closestMatch}
                    </p>
                  </div>
                </div>

                {/* Marked Spot Micro Strip */}
                <div className="flex items-center justify-between gap-3 rounded-subcard bg-[var(--surface)] border border-black/10 dark:border-white/10 px-3.5 py-2.5 text-xs text-[var(--text-muted)] shadow-level-1">
                  <span className="font-semibold uppercase tracking-[0.08em] text-[var(--text)]">
                    Marked spot · Forehead
                  </span>
                  <span className="tabular-nums font-medium">
                    {heroSample.spotsMarked} spots mapped
                  </span>
                </div>

                <p className="text-[13px] text-[var(--text-muted)] leading-relaxed pt-1">
                  {ACNE_LANDING_COPY.hero.figureCaption}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 2. ANALYSER IN NUMBERS ──────────────────────────────────────── */}
        <section
          aria-label={ACNE_LANDING_COPY.stats.label}
          className="py-12 md:py-16 border-y border-black/8 dark:border-white/10 bg-[var(--surface)]/55 dark:bg-[var(--surface)]/45"
        >
          <div className="container-master">
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)] mb-8">
              {ACNE_LANDING_COPY.stats.label}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              {ACNE_LANDING_COPY.stats.items.map((stat) => (
                <div
                  key={stat.figure}
                  className="space-y-2 border-t border-black/10 dark:border-white/10 pt-5"
                >
                  <div className="font-headline text-3xl sm:text-4xl font-normal text-[var(--text)] tracking-tight tabular-nums">
                    {stat.figure}
                  </div>
                  <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                    {stat.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 3. HOW IT WORKS (3-STEP VISUAL CARDS) ───────────────────────── */}
        <section className="py-20 md:py-28 bg-[var(--background)]">
          <div className="container-master">
            <div className="max-w-2xl mb-14 space-y-3">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
                {ACNE_LANDING_COPY.steps.eyebrow}
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.12]">
                {ACNE_LANDING_COPY.steps.heading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {ACNE_LANDING_COPY.steps.items.map((step) => {
                const Icon = STEP_ICONS[step.id as keyof typeof STEP_ICONS];
                return (
                  <article key={step.id} className="flex flex-col space-y-5">
                    <div className="border-t border-black/10 dark:border-white/10 pt-6">
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card border border-black/8 dark:border-white/10 bg-[var(--surface-2)] shadow-level-1">
                        <Image
                          src={step.imageSrc}
                          alt={step.imageAlt}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    </div>

                    <div className="w-11 h-11 rounded-full bg-[var(--surface)] dark:bg-[var(--surface-2)] border border-black/10 dark:border-white/12 flex items-center justify-center text-[var(--brand-green)] shadow-xs">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-headline text-2xl font-normal text-[var(--text)] leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-base text-[var(--text-muted)] leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── 4. THE FULL REPORT ──────────────────────────────────────────── */}
        <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/8 dark:border-white/10">
          <div className="container-master">
            <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
              <div className="lg:sticky lg:top-28 space-y-4">
                <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
                  {ACNE_LANDING_COPY.report.eyebrow}
                </p>
                <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.12]">
                  {ACNE_LANDING_COPY.report.heading}
                </h2>
                <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed max-w-md">
                  {ACNE_LANDING_COPY.report.subtext}
                </p>
              </div>

              <div className="divide-y divide-black/10 dark:divide-white/10 border-t border-black/10 dark:border-white/10">
                {ACNE_LANDING_COPY.report.items.map((item) => {
                  const Icon = REPORT_ICONS[item.id as keyof typeof REPORT_ICONS];
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-5 py-7 first:pt-7 last:pb-2"
                    >
                      <div className="w-11 h-11 rounded-full bg-[var(--surface)] dark:bg-[var(--surface-2)] border border-black/10 dark:border-white/12 flex items-center justify-center shrink-0 text-[var(--brand-green)] mt-0.5 shadow-xs">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="space-y-1.5 min-w-0">
                        <h3 className="font-headline text-xl sm:text-2xl font-normal text-[var(--text)] leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-base text-[var(--text-muted)] leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ─── 5. WHY IT IS DIFFERENT (DARK EDITORIAL BAND) ───────────────── */}
        <section className="py-20 md:py-28 bg-[var(--surface-fixed-dark)] dark:bg-[var(--surface)] text-white dark:text-[var(--text)] border-y border-white/10">
          <div className="container-master space-y-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#7FB3A3]">
                {ACNE_LANDING_COPY.different.eyebrow}
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-white dark:text-[var(--text)] leading-[1.12]">
                {ACNE_LANDING_COPY.different.heading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 border-t border-white/15 pt-10">
              {/* Column 1 */}
              <div className="space-y-3">
                <h3 className="font-headline text-2xl font-normal text-white dark:text-[var(--text)]">
                  {ACNE_LANDING_COPY.different.columns.work.title}
                </h3>
                <p className="text-base text-white/75 dark:text-[var(--text-muted)] leading-relaxed">
                  {ACNE_LANDING_COPY.different.columns.work.body}
                </p>
              </div>

              {/* Column 2 */}
              <div className="space-y-5">
                <div className="space-y-3">
                  <h3 className="font-headline text-2xl font-normal text-white dark:text-[var(--text)]">
                    {ACNE_LANDING_COPY.different.columns.skinTone.title}
                  </h3>
                  <p className="text-base text-white/75 dark:text-[var(--text-muted)] leading-relaxed">
                    {ACNE_LANDING_COPY.different.columns.skinTone.body}
                  </p>
                </div>

                <div className="pt-2 space-y-2 border-t border-white/15">
                  <div className="font-headline text-5xl sm:text-6xl font-normal text-white dark:text-[var(--text)] tracking-tight tabular-nums">
                    {ACNE_LANDING_COPY.different.columns.skinTone.stat}
                  </div>
                  <p className="text-sm text-white/80 dark:text-[var(--text-muted)] leading-relaxed">
                    {ACNE_LANDING_COPY.different.columns.skinTone.statText}
                  </p>
                  <p className="text-[13px] text-white/60 dark:text-[var(--text-muted)] leading-relaxed">
                    <span className="underline underline-offset-2 decoration-white/35">
                      {ACNE_LANDING_COPY.different.columns.skinTone.statCitation}
                    </span>{' '}
                    {ACNE_LANDING_COPY.different.columns.skinTone.statNote}
                  </p>
                </div>
              </div>

              {/* Column 3 */}
              <div className="space-y-3">
                <h3 className="font-headline text-2xl font-normal text-white dark:text-[var(--text)]">
                  {ACNE_LANDING_COPY.different.columns.language.title}
                </h3>
                <p className="text-base text-white/75 dark:text-[var(--text-muted)] leading-relaxed">
                  {ACNE_LANDING_COPY.different.columns.language.body}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 6. REAL OUTPUT GALLERY (CLEAR TO SEVERE) ───────────────────── */}
        <section className="py-20 md:py-28 bg-[var(--background)]">
          <div className="container-master space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
                {ACNE_LANDING_COPY.gallery.eyebrow}
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.12]">
                {ACNE_LANDING_COPY.gallery.heading}
              </h2>
              <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
                {ACNE_LANDING_COPY.gallery.subtext}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {ACNE_SAMPLE_CASES.map((item) => (
                <article
                  key={item.id}
                  className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-card overflow-hidden shadow-level-1 flex flex-col justify-between"
                >
                  <div>
                    <AcneAnnotatedSample sample={item} variant="gallery" />

                    <div className="p-5 space-y-4">
                      {/* Overall Summary Row */}
                      <div className="flex items-end justify-between gap-2 pb-3 border-b border-black/8 dark:border-white/10">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                            {ACNE_LANDING_COPY.gallery.overall}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <SeverityDots level={item.overallLevel} />
                            <span className="text-base font-semibold text-[var(--text)]">
                              {item.overallLevel}
                            </span>
                          </div>
                        </div>

                        <div className="font-headline text-3xl font-normal text-[var(--text)] tabular-nums leading-none">
                          {item.overallScore}
                          <span className="text-sm text-[var(--text-muted)] font-sans">
                            /100
                          </span>
                        </div>
                      </div>

                      {/* Zone Breakdown List */}
                      <div className="divide-y divide-black/6 dark:divide-white/8 text-sm">
                        {item.zones.map((zone) => (
                          <div key={zone.name} className="py-2.5 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--text-muted)]">{zone.name}</span>
                              <div className="flex items-center gap-2 shrink-0">
                                <SeverityDots level={zone.level} />
                                <span className="font-semibold text-[var(--text)]">
                                  {zone.level}
                                </span>
                                <span className="tabular-nums text-[var(--text-muted)] w-6 text-right">
                                  {zone.score}
                                </span>
                              </div>
                            </div>
                            {zone.closestMatch && (
                              <p className="text-[12px] text-[var(--text-muted)]">
                                Closest match: {zone.closestMatch}
                              </p>
                            )}
                          </div>
                        ))}

                        <div className="py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[var(--text-muted)]">
                            {ACNE_LANDING_COPY.gallery.unscoredZones}
                          </span>
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            {ACNE_LANDING_COPY.gallery.notScored}
                          </span>
                        </div>

                        <div className="py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[var(--text-muted)]">
                            {ACNE_LANDING_COPY.gallery.spotsMarkedLabel}
                          </span>
                          <span className="font-semibold tabular-nums text-[var(--text)]">
                            {item.spotsMarked}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-black/8 dark:border-white/10 bg-[var(--background)]/40 dark:bg-black/15">
                    <p className="text-[12px] text-[var(--text-muted)]">
                      {ACNE_LANDING_COPY.gallery.shortCaption}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-3xl leading-relaxed">
              {ACNE_LANDING_COPY.gallery.note}
            </p>
          </div>
        </section>

        {/* ─── 7. HONEST LIMITS & SOURCES ──────────────────────────────────── */}
        <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/8 dark:border-white/10">
          <div className="container-master space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
                {ACNE_LANDING_COPY.limits.eyebrow}
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.12]">
                {ACNE_LANDING_COPY.limits.heading}
              </h2>
              <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
                {ACNE_LANDING_COPY.limits.subtext}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ACNE_LANDING_COPY.limits.items.map((limit) => (
                <div
                  key={limit.id}
                  className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-card p-6 sm:p-7 shadow-level-1 space-y-2.5"
                >
                  <h3 className="font-headline text-xl sm:text-2xl font-normal text-[var(--text)] leading-snug">
                    {limit.title}
                  </h3>
                  <p className="text-base text-[var(--text-muted)] leading-relaxed">
                    {limit.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start pt-2">
              <div className="bg-[var(--surface)] border-l-4 border-[var(--brand-green)] rounded-r-card p-6 border-y border-r border-black/8 dark:border-white/10 shadow-level-1">
                <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
                  {ACNE_LANDING_COPY.limits.disclaimer}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)]">
                  {ACNE_LANDING_COPY.limits.sourcesHeading}
                </p>
                <ol className="space-y-2 text-sm text-[var(--text-muted)] list-decimal pl-5 leading-relaxed">
                  {ACNE_LANDING_COPY.limits.sources.map((src) => (
                    <li key={src}>{src}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 8. PRICING ──────────────────────────────────────────────────── */}
        <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/8 dark:border-white/10">
          <div className="container-master">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)]">
                {ACNE_LANDING_COPY.price.eyebrow}
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.12]">
                {ACNE_LANDING_COPY.price.heading}
              </h2>
              <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
                {ACNE_LANDING_COPY.price.subtext}
              </p>
            </div>

            <div className="max-w-lg mx-auto bg-[var(--surface)] border border-black/10 dark:border-white/12 rounded-panel p-7 sm:p-10 shadow-level-2 space-y-6">
              <div className="space-y-2 border-b border-black/10 dark:border-white/10 pb-6">
                <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)]">
                  {ACNE_LANDING_COPY.price.cardLabel}
                </p>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-headline text-4xl sm:text-5xl font-normal text-[var(--text)] tabular-nums">
                    {ACNE_LANDING_COPY.price.amount}
                  </span>
                  <span className="text-sm sm:text-base text-[var(--text-muted)]">
                    {ACNE_LANDING_COPY.price.per}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  {ACNE_LANDING_COPY.price.terms}
                </p>
              </div>

              <ul className="space-y-3">
                {ACNE_LANDING_COPY.price.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base text-[var(--text)]">
                    <Check
                      className="w-5 h-5 shrink-0 text-[var(--brand-green)] mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 space-y-3 text-center">
                <GlassButton
                  asChild
                  variant="prominent"
                  size="lg"
                  fullWidth
                  className="min-h-[52px] text-base font-semibold gap-2"
                >
                  <Link href={routes.acneAnalyse}>
                    <span>{ACNE_LANDING_COPY.price.cta}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </GlassButton>
                <p className="text-[13px] text-[var(--text-muted)]">
                  {ACNE_LANDING_COPY.price.ctaNote}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 9. FAQ ──────────────────────────────────────────────────────── */}
        <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/8 dark:border-white/10">
          <div className="container-master">
            <div className="grid grid-cols-1 lg:grid-cols-[0.75fr_1.25fr] gap-10 lg:gap-16 items-start">
              <div>
                <h2 className="font-headline text-3xl sm:text-4xl font-normal tracking-tight text-[var(--text)] leading-[1.15]">
                  {ACNE_LANDING_COPY.faq.heading}
                </h2>
              </div>

              <div className="border-t border-mist">
                {ACNE_LANDING_COPY.faq.items.map((item) => (
                  <FaqDisclosure key={item.id} question={item.q}>
                    <p className="text-base leading-relaxed">{item.a}</p>
                  </FaqDisclosure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── 10. CLOSING CTA BAND ────────────────────────────────────────── */}
        <ClosingCtaBand
          heading={ACNE_LANDING_COPY.closing.heading}
          primary={{
            href: routes.acneAnalyse,
            label: ACNE_LANDING_COPY.closing.cta,
          }}
        />
      </div>
    </>
  );
}
