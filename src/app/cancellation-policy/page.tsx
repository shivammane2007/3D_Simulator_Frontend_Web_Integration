import { Metadata } from 'next';
import Link from 'next/link';
import {
  CalendarX2,
  Mail,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { siteConfig } from '@/config/site';
import { routes } from '@/config/routes';
import { GlassButton } from '@/components/ui/GlassButton';

export const metadata: Metadata = {
  title: 'Cancellation Policy',
  description: 'Subscription cancellation terms for Faceify Labs.',
};

const SECTION = 'max-w-3xl mx-auto py-4';

export default function CancellationPolicyPage() {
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
            Billing Terms
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-headline font-normal tracking-tight text-[var(--text)] leading-[1.1]">
            Cancellation{' '}
            <span className="italic font-medium text-[var(--brand-green)]">
              Policy
            </span>
          </h1>

          <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed max-w-2xl mx-auto font-normal">
            {siteConfig.legalName} (operating as {siteConfig.operatingAs}).
          </p>

          <div className="pt-2 flex justify-center" aria-hidden="true">
            <div className="w-20 h-px bg-gradient-to-r from-transparent via-[var(--teal-decor)]/50 to-transparent" />
          </div>
        </header>

        {/* ── Cancelling Your Practice Plan Card ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] border-l-4 border-[var(--brand-green)] rounded-r-card p-6 sm:p-8 border-y border-r border-black/10 dark:border-white/10 shadow-level-1 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)] shrink-0">
                <CalendarX2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="inline-block text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)]">
                  01 / Subscription Control
                </span>
                <h2 className="font-headline text-2xl sm:text-[26px] font-normal text-[var(--text)] leading-snug">
                  Cancelling Your Practice Plan
                </h2>
              </div>
            </div>

            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed break-words">
              You can cancel your monthly or annual subscription at any time directly through your
              practice settings or by contacting{' '}
              <a
                href={`mailto:${siteConfig.email.ceo}`}
                className="font-semibold text-[var(--action-link)] hover:underline underline-offset-4 break-all"
              >
                {siteConfig.email.ceo}
              </a>
              . Your access will remain active through the end of your current paid billing period
              with no subsequent renewals.
            </p>

            <div className="bg-[var(--surface-2)] border border-[var(--brand-green)]/20 rounded-subcard px-4 py-3.5 flex items-start sm:items-center gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[var(--brand-green)] shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="text-base font-semibold text-[var(--text)] leading-snug">
                Access continues through the end of your paid billing period with zero auto-renewal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <GlassButton asChild variant="soft" size="lg" className="px-5 text-[15px]">
                <a href={`mailto:${siteConfig.email.ceo}`}>
                  <Mail className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>{siteConfig.email.ceo}</span>
                </a>
              </GlassButton>

              <GlassButton asChild variant="surface" size="lg" className="px-5 text-[15px]">
                <Link href={routes.refundPolicy}>
                  <span>Refund Policy</span>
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
              href={routes.refundPolicy}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Refund Policy
            </Link>
            <Link
              href={routes.terms}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href={routes.privacy}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Privacy Policy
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
