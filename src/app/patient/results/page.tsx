'use client';

import Link from 'next/link';
import { 
  ImageIcon, 
  ScanFace, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function PatientResultsPage() {
  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-normal font-headline tracking-tight text-[var(--text)] mb-1">
          My Results
        </h1>
        <p className="text-base text-[var(--text-muted)] font-sans">
          View your AI simulation previews and consultation history.
        </p>
      </div>

      {/* Empty State Card */}
      <div className="bg-[var(--surface)] rounded-[24px] border border-[var(--disabled-bg)] dark:border-white/10 p-12 sm:p-20 text-center shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="w-7 h-7" />
        </div>

        <h2 className="text-2xl font-normal font-headline text-[var(--text)] mb-1">No results yet</h2>
        <p className="text-base text-[var(--text-muted)] font-sans max-w-sm mx-auto mb-6 leading-relaxed">
          Complete a consultation to see your AI-generated surgical previews here.
        </p>

        <Link
          href="/patient/consultation"
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold transition-all shadow-xs"
        >
          <ScanFace className="w-4 h-4" />
          <span>Start Consultation</span>
        </Link>
      </div>
    </div>
  );
}
