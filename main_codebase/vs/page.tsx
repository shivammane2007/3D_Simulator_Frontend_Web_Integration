import type { Metadata } from "next";
import { buildAlternates } from "@/lib/seo/alternates";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { COMPETITORS, COMPETITOR_SLUGS, localizeCompetitor } from "./competitors";
import { useTranslations } from "next-intl";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const localePrefix = locale === "en" ? "" : `/${locale}`;
    return {
        title: "Faceify Labs vs Competitors: Honest Comparisons",
        description: "Compare Faceify Labs to Crisalix, Vectra, FaceTouchUp, AEDIT, and Arbrea. Head-to-head feature, pricing, and procedure-coverage breakdowns.",
        alternates: buildAlternates('/vs', locale),
        // Comparison pages drive high-intent commercial queries.
        // OG card matters for surgeons sharing "look at this comparison
        // page" in clinic Slacks / WhatsApp groups during evaluation.
        openGraph: {
            title: "Faceify Labs vs Competitors: Honest Comparisons",
            description: "Head-to-head feature, pricing, and procedure-coverage breakdowns vs Crisalix, Vectra, FaceTouchUp, AEDIT, Arbrea.",
            url: `https://www.faceifylabs.com${localePrefix}/vs`,
            type: "website",
            images: [
                {
                    url: "/opengraph-image",
                    width: 1200,
                    height: 630,
                    alt: "Faceify Labs vs Competitors",
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: "Faceify Labs vs Competitors",
            description: "Honest comparisons vs Crisalix, Vectra, FaceTouchUp, AEDIT, Arbrea.",
            images: ["/opengraph-image"],
        },
    };
}

export default function VsHubPage() {
    const t = useTranslations("VsHubPage");
    const tData = useTranslations("VsData");
    return (
        <div className="min-h-screen bg-warm">
            <section className="container mx-auto px-5 md:px-8 pt-28 pb-12">
                <div className="max-w-4xl mx-auto text-center">
                    <p className="text-xs uppercase tracking-wider text-sage font-semibold mb-3">
                        {t("comparisons")}
                    </p>
                    <h1 className="text-3xl md:text-5xl font-serif font-bold text-ink mb-5 leading-tight">
                        {t("faceifyLabsVsTheRest")}
                    </h1>
                    <p className="text-lg text-slate-600 mb-2 font-body">
                        {t("honestLineByLineComparisons")}
                    </p>
                </div>
            </section>

            <section className="container mx-auto px-5 md:px-8 py-8 pb-24">
                <div className="max-w-4xl mx-auto grid sm:grid-cols-2 gap-4">
                    {COMPETITOR_SLUGS.map((slug) => {
                        const c = localizeCompetitor(COMPETITORS[slug], (key) => tData(key as never));
                        return (
                            <Link
                                key={slug}
                                href={`/vs/${slug}`}
                                className="group bg-white border border-slate-200 hover:border-sage rounded-2xl p-6 transition-colors"
                            >
                                <h2 className="text-lg font-bold text-ink mb-2 group-hover:text-sage transition-colors font-serif">
                                    {t("faceifyLabsVs", { name: c.name })}
                                </h2>
                                <p className="text-sm text-slate-600 mb-4 font-body line-clamp-2">
                                    {c.tagline}
                                </p>
                                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-sage">
                                    {t("readComparison")}
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
