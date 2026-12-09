import { Link } from "@/i18n/routing";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "@/i18n/messages";

interface ProcedureSurgeonDirectoryProps {
  procedureSlug: string;
  procedureName: string;
  preferredCity?: string;
}

export default async function ProcedureSurgeonDirectory({
  procedureName,
}: ProcedureSurgeonDirectoryProps) {
  const t = await getTranslations("ProcedurePage");

  return (
    <section
      className="bg-warm py-12 md:py-16 border-y border-slate-200 dark:border-white/10"
      aria-labelledby="surgeon-directory-heading"
    >
      <div className="container mx-auto px-5 md:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[13px] font-body font-semibold tracking-[0.15em] uppercase text-[var(--brand-green)] mb-3">
            {t("surgeonDirectory.eyebrow")}
          </p>
          <h2
            id="surgeon-directory-heading"
            className="text-2xl md:text-3xl font-headline font-normal text-[var(--text)] mb-3"
          >
            {t("surgeonDirectory.headingEmpty", { procedure: procedureName.toLowerCase() })}
          </h2>
          <p className="text-base text-[var(--text-muted)] font-body mb-6 leading-relaxed">
            {t("surgeonDirectory.emptyBody", { procedure: procedureName.toLowerCase() })}
          </p>
          <Link
            href={`/login?callbackUrl=${encodeURIComponent("/onboarding?cohort=pune")}`}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold rounded-full transition-colors font-body shadow-sm"
          >
            {t("surgeonDirectory.applyToList")} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
