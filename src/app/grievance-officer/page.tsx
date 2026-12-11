import { Metadata } from 'next';
import Link from 'next/link';
import {
  Scale,
  Building2,
  ShieldCheck,
  Mail,
  MessageSquare,
  Clock,
} from 'lucide-react';
import { siteConfig } from '@/config/site';
import { routes } from '@/config/routes';
import { GlassButton } from '@/components/ui/GlassButton';

export const metadata: Metadata = {
  title: 'Grievance Officer & Data Redressal',
  description: 'Designated Grievance Officer details for Formir Technologies Private Limited.',
};

const SECTION = 'max-w-3xl mx-auto py-4';

export default function GrievanceOfficerPage() {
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
            Compliance &amp; Governance
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-headline font-normal tracking-tight text-[var(--text)] leading-[1.1]">
            Grievance{' '}
            <span className="italic font-medium text-[var(--brand-green)]">
              Officer
            </span>
          </h1>

          <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed max-w-2xl mx-auto font-normal">
            Statutory grievance and data privacy redressal contact for {siteConfig.legalName}.
          </p>

          <div className="pt-2 flex justify-center" aria-hidden="true">
            <div className="w-20 h-px bg-gradient-to-r from-transparent via-[var(--teal-decor)]/50 to-transparent" />
          </div>
        </header>

        {/* ── Redressal Officer Details Card ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] border-l-4 border-[var(--brand-green)] rounded-r-card p-6 sm:p-8 border-y border-r border-black/10 dark:border-white/10 shadow-level-1 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)] shrink-0">
                <Scale className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="inline-block text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)]">
                  01 / Statutory Redressal Contact
                </span>
                <h2 className="font-headline text-2xl sm:text-[26px] font-normal text-[var(--text)] leading-snug">
                  Redressal Officer Details
                </h2>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-[var(--surface-2)] border border-black/5 dark:border-white/10 rounded-subcard p-4 space-y-1">
                <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <Building2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" aria-hidden="true" />
                  <span>Entity</span>
                </div>
                <p className="text-base font-medium text-[var(--text)] break-words">
                  {siteConfig.legalName}
                </p>
              </div>

              <div className="bg-[var(--surface-2)] border border-black/5 dark:border-white/10 rounded-subcard p-4 space-y-1">
                <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--brand-green)] shrink-0" aria-hidden="true" />
                  <span>Brand</span>
                </div>
                <p className="text-base font-medium text-[var(--text)] break-words">
                  {siteConfig.operatingAs}
                </p>
              </div>

              <div className="bg-[var(--surface-2)] border border-black/5 dark:border-white/10 rounded-subcard p-4 space-y-1">
                <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <Mail className="w-4 h-4 text-[var(--brand-green)] shrink-0" aria-hidden="true" />
                  <span>Contact Email</span>
                </div>
                <a
                  href={`mailto:${siteConfig.email.ceo}`}
                  className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--action-link)] hover:underline underline-offset-4 break-all"
                >
                  {siteConfig.email.ceo}
                </a>
              </div>

              <div className="bg-[var(--surface-2)] border border-black/5 dark:border-white/10 rounded-subcard p-4 space-y-1">
                <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <Mail className="w-4 h-4 text-[var(--brand-green)] shrink-0" aria-hidden="true" />
                  <span>Grievance Escalations</span>
                </div>
                <a
                  href={`mailto:${siteConfig.email.partners}`}
                  className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--action-link)] hover:underline underline-offset-4 break-all"
                >
                  {siteConfig.email.partners}
                </a>
              </div>

              <div className="sm:col-span-2 bg-[var(--surface-2)] border border-black/5 dark:border-white/10 rounded-subcard p-4 space-y-1">
                <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <MessageSquare className="w-4 h-4 text-[var(--brand-green)] shrink-0" aria-hidden="true" />
                  <span>WhatsApp Support</span>
                </div>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--action-link)] hover:underline underline-offset-4"
                >
                  {siteConfig.whatsapp}
                </a>
              </div>
            </div>

            <div className="bg-[var(--surface-2)] border border-[var(--brand-green)]/20 rounded-subcard px-4 py-3.5 flex items-start gap-3">
              <Clock
                className="w-5 h-5 text-[var(--brand-green)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-sm sm:text-[15px] text-[var(--text)] leading-relaxed">
                All grievances or privacy redressal inquiries are acknowledged within 24 business
                hours and resolved pursuant to applicable information technology regulations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <GlassButton asChild variant="prominent" size="lg" className="px-5 text-[15px]">
                <a href={`mailto:${siteConfig.email.ceo}`}>
                  <Mail className="w-4 h-4" />
                  <span>Email Grievance Desk</span>
                </a>
              </GlassButton>

              <GlassButton asChild variant="surface" size="lg" className="px-5 text-[15px]">
                <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageSquare className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>WhatsApp Support</span>
                </a>
              </GlassButton>
            </div>
          </div>
        </section>

        {/* ── Cross-links Strip ── */}
        <section className={SECTION}>
          <div className="bg-[var(--surface)] rounded-card px-6 py-4 border border-black/10 dark:border-white/10 shadow-level-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[14px] text-[var(--text-muted)]">
            <span>Related:</span>
            <Link
              href={routes.privacy}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-[var(--text)] hover:text-[var(--action-link)] transition-colors"
            >
              Privacy Policy
            </Link>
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
          </div>
        </section>
      </div>
    </div>
  );
}
