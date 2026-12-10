import { Link } from "@/i18n/routing";
import { ArrowRight, Tag } from "lucide-react";

interface ProcedureRelatedDealsProps {
  procedureSlug: string;
  procedureName: string;
  preferredCity?: string;
}

export default async function ProcedureRelatedDeals({
  procedureSlug,
  procedureName,
}: ProcedureRelatedDealsProps) {
  return (
    <section
      className="bg-[var(--surface)] py-14 md:py-20 border-y border-slate-200 dark:border-white/10"
      aria-labelledby="related-deals-heading"
    >
      <div className="container mx-auto px-5 md:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[13px] font-body font-semibold tracking-[0.15em] uppercase text-[var(--brand-green)] mb-2">
                Live deals
              </p>
              <h2
                id="related-deals-heading"
                className="text-2xl md:text-3xl font-headline font-normal text-[var(--text)] leading-tight"
              >
                {procedureName} deals from vetted clinics
              </h2>
            </div>
          </div>

          <div className="bg-[var(--surface-2)]/60 border border-[var(--brand-green)]/20 rounded-subcard p-8 md:p-12 text-center">
            <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-[var(--brand-green)]/15 border border-[var(--brand-green)]/25 flex items-center justify-center">
              <Tag className="w-6 h-6 text-[var(--brand-green)]" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-headline font-normal text-[var(--text)] mb-2">
              No live {procedureName.toLowerCase()} deals yet
            </h3>
            <p className="text-base text-[var(--text-muted)] font-body max-w-md mx-auto mb-6 leading-relaxed">
              Be the first {procedureName.toLowerCase()} clinic listed in your city; Pune founder cohort: 0% commission until 1 August 2026.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent("/onboarding?cohort=pune")}`}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold rounded-full transition-colors font-body shadow-sm"
              >
                Apply for cohort <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
