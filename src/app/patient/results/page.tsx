'use client';

import Link from 'next/link';
import { ImageIcon, ScanFace } from 'lucide-react';
import {
  PortalPageHeader,
  PortalSheet,
} from '@/components/patient/PortalPrimitives';
import { GlassButton } from '@/components/ui/GlassButton';

export default function PatientResultsPage() {
  return (
    <div className="portal-stagger space-y-6 pb-12 font-sans">
      <PortalPageHeader
        eyebrow="RESULTS"
        title="My Results"
        subtitle="View your AI simulation previews and consultation history."
        className="mb-2"
      />

      <PortalSheet className="p-10 sm:p-16 text-center">
        <div className="w-14 h-14 rounded-min bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="w-7 h-7" />
        </div>

        <h2 className="text-2xl font-normal font-headline text-[var(--text)] mb-1">
          No results yet
        </h2>
        <p className="text-base text-[var(--text-muted)] font-sans max-w-sm mx-auto mb-6 leading-relaxed">
          Complete a consultation to see your AI-generated surgical previews here.
        </p>

        <GlassButton
          asChild
          variant="prominent"
          size="md"
          className="min-h-[48px] gap-2 px-7 text-base"
        >
          <Link href="/patient/consultation">
            <ScanFace className="w-4 h-4" />
            <span>Start Consultation</span>
          </Link>
        </GlassButton>
      </PortalSheet>
    </div>
  );
}
