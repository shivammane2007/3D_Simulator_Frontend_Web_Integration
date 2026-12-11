import { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Lock, Globe, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { routes } from '@/config/routes';
import { GlassButton } from '@/components/ui/GlassButton';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Comprehensive privacy policy covering on-device data processing, GDPR/PDPA alignment, and zero-training commitments.',
};

const SECTION = 'max-w-3xl mx-auto py-4';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] pt-10 sm:pt-12 md:pt-14 pb-20 font-sans selection:bg-[var(--brand-green)]/15 selection:text-[var(--text)] relative overflow-hidden">
      {/* ── Background Trajectory Curve (decorative teal) ── */}
      <svg
        className="absolute inset-0 w-full h-[640px] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-100 460 C 350 590, 850 130, 1600 240"
          stroke="var(--teal-decor)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          opacity="0.35"
        />
        <circle cx="1020" cy="210" r="3.5" fill="var(--teal-decor)" opacity="0.4" />
      </svg>

      <div className="container-master relative z-10 px-4 md:px-8">
        {/* ── Hero Header ── */}
        <header className="max-w-3xl mx-auto text-center space-y-4 pb-8 sm:pb-10">
          <p className="text-eyebrow-master text-eyebrow-dot justify-center">
            Legal &amp; Privacy
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-headline font-normal tracking-tight text-[var(--text)] leading-[1.1]">
            Privacy{' '}
            <span className="italic font-medium text-[var(--brand-green)]">
              Policy
            </span>
          </h1>

          <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed max-w-2xl mx-auto font-normal">
            Effective Date: January 1, 2026 &middot; {siteConfig.legalName} (operating as{' '}
            {siteConfig.operatingAs}).
          </p>

          <div className="pt-2 flex justify-center" aria-hidden="true">
            <div className="w-20 h-px bg-gradient-to-r from-transparent via-[var(--teal-decor)]/50 to-transparent" />
          </div>
        </header>

        {/* ── 1. Core Architectural Privacy Commitment (Highlight Callout) ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] border-l-4 border-[var(--brand-green)] rounded-r-card p-6 sm:p-8 border-y border-r border-black/10 dark:border-white/10 shadow-level-1">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
              <div className="w-12 h-12 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)] shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-3">
                <span className="inline-block text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)]">
                  01 / Architecture Commitment
                </span>
                <h2 className="font-headline text-2xl sm:text-[26px] font-normal text-[var(--text)] leading-snug">
                  1. Core Architectural Privacy Commitment
                </h2>
                <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
                  {siteConfig.compliance.statement} Real-time facial landmark localization (
                  {siteConfig.stats.landmarks} points) and mesh rendering execute client-side inside
                  the user&apos;s web browser. Facial photos are not uploaded to our servers during
                  real-time simulation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Data We Never Collect ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] rounded-card p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-level-1 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)] shrink-0 mt-0.5">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="inline-block text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)]">
                  02 / Zero Data Harvesting
                </span>
                <h2 className="font-headline text-2xl sm:text-[26px] font-normal text-[var(--text)] leading-snug">
                  2. Data We Never Collect
                </h2>
              </div>
            </div>

            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
              We do not collect, store, or sell unencrypted patient facial imagery. We maintain a
              permanent corporate commitment:
            </p>

            <div className="bg-[var(--surface-2)] border border-[var(--brand-green)]/20 rounded-subcard px-4 py-3.5 flex items-start sm:items-center gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[var(--brand-green)] shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="text-base font-semibold text-[var(--text)] leading-snug">
                {siteConfig.compliance.noTraining}
              </p>
            </div>
          </div>
        </section>

        {/* ── 3. International Data Protection Alignment ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] rounded-card p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-level-1 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)] shrink-0 mt-0.5">
                <Globe className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="inline-block text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)]">
                  03 / Global Frameworks
                </span>
                <h2 className="font-headline text-2xl sm:text-[26px] font-normal text-[var(--text)] leading-snug">
                  3. International Data Protection Alignment
                </h2>
              </div>
            </div>

            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
              Our data practices are designed in alignment with regional data privacy frameworks
              including the General Data Protection Regulation (GDPR - EU), Thailand Personal Data
              Protection Act (PDPA), South Korea Personal Information Protection Act (PIPA),
              Singapore Personal Data Protection Act, and the Digital Personal Data Protection Act
              (India).
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {siteConfig.compliance.frameworks.map((framework) => (
                <span
                  key={framework}
                  className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[var(--surface-2)] border border-[var(--brand-green)]/15 text-[13px] font-semibold text-[var(--brand-green)]"
                >
                  {framework}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. Contact and Inquiries ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] rounded-card p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-level-1 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)] shrink-0 mt-0.5">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="inline-block text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)]">
                  04 / Data Protection Inquiries
                </span>
                <h2 className="font-headline text-2xl sm:text-[26px] font-normal text-[var(--text)] leading-snug">
                  4. Contact and Inquiries
                </h2>
              </div>
            </div>

            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed break-words">
              For privacy questions or data protection officer inquiries, please contact:{' '}
              <a
                href={`mailto:${siteConfig.email.ceo}`}
                className="font-semibold text-[var(--action-link)] hover:underline underline-offset-4 break-all"
              >
                {siteConfig.email.ceo}
              </a>
              .
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <GlassButton asChild variant="soft" size="lg" className="px-5 text-[15px]">
                <a href={`mailto:${siteConfig.email.ceo}`}>
                  <Mail className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>{siteConfig.email.ceo}</span>
                </a>
              </GlassButton>

              <GlassButton asChild variant="surface" size="lg" className="px-5 text-[15px]">
                <Link href={routes.trust}>
                  <span>Trust &amp; Privacy Architecture</span>
                  <ArrowRight className="w-4 h-4 text-[var(--brand-green)]" />
                </Link>
              </GlassButton>
            </div>
          </div>
        </section>

        {/* ── Cross-links Strip ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] rounded-card px-6 py-4 border border-black/10 dark:border-white/10 shadow-level-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[14px] text-[var(--text-muted)]">
            <span>Related:</span>
            <Link
              href={routes.trust}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Trust &amp; Privacy Architecture
            </Link>
            <Link
              href={routes.clinicalSafety}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Clinical Safety &amp; Ethics
            </Link>
            <Link
              href={routes.terms}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href={routes.grievanceOfficer}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Grievance Officer
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
