import { Metadata } from 'next';
import Link from 'next/link';
import { Mail, ArrowRight, Award, ShieldCheck, Stethoscope } from 'lucide-react';
import { Section, Container } from '@/components/layout/Container';
import { Eyebrow, Heading, Prose } from '@/components/ui/Typography';
import { routes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { GlassButton } from '@/components/ui/GlassButton';

export const metadata: Metadata = {
  title: 'Virendra Ghaisas: Executive Director',
  description:
    'Executive Director profile for Virendra Ghaisas at Faceify Labs (Formir Technologies Private Limited).',
};

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function ExecutiveDirectorPage() {
  return (
    <div className="pt-8 pb-20">
      {/* Header */}
      <Section background="default" className="py-16 md:py-24 border-b border-[var(--border)]">
        <Container>
          <div className="grid md:grid-cols-[280px_1fr] gap-12 items-center">
            {/* Avatar / Portrait */}
            <div className="space-y-4 text-center">
              <div className="w-52 h-52 mx-auto rounded-card bg-gradient-to-br from-[var(--accent-soft)] to-[var(--surface-muted)] border-2 border-[var(--border)] flex items-center justify-center text-4xl font-black font-display text-[var(--accent)] shadow-sm">
                VG
              </div>
              <div>
                <h3 className="text-2xl font-normal font-headline text-[var(--text)]">
                  Virendra Ghaisas
                </h3>
                <p className="text-[13px] text-[var(--brand-green)] font-bold uppercase tracking-wider mt-0.5">
                  Executive Director
                </p>
                <p className="text-[13px] text-[var(--text-muted)]">
                  {siteConfig.legalName}
                </p>
              </div>
            </div>

            {/* Biography */}
            <div className="space-y-6">
              <Eyebrow>Leadership</Eyebrow>
              <Heading level="h1" size="h1">
                Executive Leadership &amp; Medical Strategy
              </Heading>
              <div className="space-y-4 text-base text-[var(--text-muted)] leading-relaxed">
                <p>
                  Virendra Ghaisas serves as Executive Director at Formir Technologies Private Limited (operating as Faceify Labs), guiding international clinic partnerships, regulatory standards adherence, and clinical adoption of browser-native visualization systems.
                </p>
                <p>
                  Under his leadership, Faceify Labs has expanded partnerships across plastic surgery institutions and private aesthetic clinics in India, Thailand, South Korea, and Singapore, and joined the NVIDIA Inception program.
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <GlassButton asChild variant="prominent" size="lg" className="px-6 py-3 text-base">
                  <a href={routes.external.emailCeo}>
                    <Mail className="w-4 h-4" />
                    <span>Contact Executive Office</span>
                  </a>
                </GlassButton>
                <GlassButton asChild variant="surface" size="icon" className="w-11 h-11 text-[var(--text-muted)]">
                  <a
                    href={siteConfig.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Virendra Ghaisas on LinkedIn"
                  >
                    <LinkedinIcon className="w-4 h-4" />
                  </a>
                </GlassButton>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
