import { connection } from "next/server";
import type { Metadata } from "next";
import { buildAlternates } from "@/lib/seo/alternates";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, X, Minus, ExternalLink } from "lucide-react";
import { COMPETITORS, COMPETITOR_SLUGS, localizeCompetitor, type ComparisonRow } from "../competitors";
import { routing } from '@/i18n/config';
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";

// Every locale, not just the slug. Returning only the slug leaves [locale]
// unenumerated, and Next then prerenders this route with an opaque locale
// param. connection() throws during that prerender, and the throw escapes as
// a DYNAMIC_SERVER_USAGE 500 instead of marking the route dynamic.
const LOCALES = routing.locales;

export function generateStaticParams() {
    return LOCALES.flatMap((locale) => COMPETITOR_SLUGS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata(
    { params }: { params: Promise<{ slug: string; locale: string }> }
): Promise<Metadata> {
    const { slug, locale } = await params;
    if (!COMPETITORS[slug]) return { title: "Comparison Not Found" };
    const tData = await getTranslations({ locale, namespace: "VsData" });
    const c = localizeCompetitor(COMPETITORS[slug], (key) => tData(key as never));

    const description = `${c.name} vs Faceify Labs: head-to-head comparison of features, pricing, procedure count, and patient privacy. ${c.tagline}.`;
    return {
        title: `Faceify Labs vs ${c.name}: Honest Comparison`,
        description,
        alternates: buildAlternates(`/vs/${slug}`, locale),
        openGraph: {
            title: `Faceify Labs vs ${c.name}`,
            description: c.summary.slice(0, 160),
            type: "article",
            images: [
                {
                    url: "/opengraph-image",
                    width: 1200,
                    height: 630,
                    alt: `Faceify Labs vs ${c.name} comparison`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: `Faceify Labs vs ${c.name}`,
            description: c.summary.slice(0, 160),
            images: ["/opengraph-image"],
        },
    };
}

function VerdictIcon({ verdict }: { verdict: ComparisonRow["verdict"] }) {
    const t = useTranslations("VerdictIcon");
    if (verdict === "win") return <Check className="w-4 h-4 text-emerald-400" aria-label={t("faceifyWins")} />;
    if (verdict === "lose") return <X className="w-4 h-4 text-amber-400" aria-label={t("competitorWins")} />;
    return <Minus className="w-4 h-4 text-slate-400" aria-label={t("neutral")} />;
}

// connection() makes the render dynamic so the CSP nonce exists. A prerender
// has no request, so proxy.ts's nonce plus 'strict-dynamic' blocks every script.
export default async function VsPage({
    params,
}: {
    params: Promise<{ slug: string; locale: string }>;
}) {
    const tUi = await getTranslations("VsPage");
    await connection();
    const { slug } = await params;
    if (!COMPETITORS[slug]) notFound();
    const tData = await getTranslations("VsData");
    const c = localizeCompetitor(COMPETITORS[slug], (key) => tData(key as never));

    // FAQPage JSON-LD: AI engines lift these into "X vs Y" answers.
    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
            {
                "@type": "Question",
                name: `What's the difference between ${c.name} and Faceify Labs?`,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: c.summary,
                },
            },
            {
                "@type": "Question",
                name: `When should I choose ${c.name} over Faceify Labs?`,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: c.whenToChooseThem.join(" "),
                },
            },
            {
                "@type": "Question",
                name: `When is Faceify Labs the better choice over ${c.name}?`,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: c.whenToChooseFaceify.join(" "),
                },
            },
            {
                "@type": "Question",
                name: `How much does Faceify Labs cost compared to ${c.name}?`,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: `Faceify Labs is an annual surgeon seat priced by country, with no hardware and no setup. Compare to ${c.name}: ${c.rows.find((r) => r.feature.toLowerCase().includes("price") || r.feature.toLowerCase().includes("cost"))?.competitor ?? "see vendor for current pricing"}.`,
                },
            },
        ],
    };

    return (
        <div className="min-h-screen bg-warm">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />

            {/* Hero */}
            <section className="container mx-auto px-5 md:px-8 pt-28 pb-12">
                <div className="max-w-4xl mx-auto">
                    <p className="text-xs uppercase tracking-wider text-sage font-semibold mb-3">
                        {tUi("comparison")}
                    </p>
                    <h1 className="text-3xl md:text-5xl font-serif font-bold text-ink mb-5 leading-tight">
                        {tUi.rich("headingRich", { name: c.name, vs: (chunks) => <span className="text-slate-400 font-normal">{chunks}</span> })}
                    </h1>
                    <p className="text-lg text-slate-600 mb-2 font-body">{c.tagline}</p>
                    <p className="text-base text-slate-700 leading-relaxed font-body">
                        {c.summary}
                    </p>
                    <div className="flex items-center gap-3 mt-6 text-xs text-slate-500">
                        <a
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="inline-flex items-center gap-1.5 hover:text-sage transition-colors"
                        >
                            {tUi("visit", { name: c.name })}
                            <ExternalLink className="w-3 h-3" />
                        </a>
                        <span>·</span>
                        <span>{tUi("lastUpdated202605")}</span>
                    </div>
                </div>
            </section>

            {/* Comparison table */}
            <section className="container mx-auto px-5 md:px-8 py-8">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-2xl font-bold text-ink mb-6 font-serif">
                        {tUi("headToHead")}
                    </h2>
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                        <div className="grid grid-cols-12 gap-2 px-4 md:px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                            <div className="col-span-4">{tUi("feature")}</div>
                            <div className="col-span-4">{c.name}</div>
                            <div className="col-span-4 text-sage">{tUi("faceifyLabs")}</div>
                        </div>
                        {c.rows.map((row, i) => (
                            <div
                                key={i}
                                className={`grid grid-cols-12 gap-2 px-4 md:px-6 py-4 text-sm font-body ${
                                    i < c.rows.length - 1 ? "border-b border-slate-100" : ""
                                }`}
                            >
                                <div className="col-span-4 font-semibold text-ink">{row.feature}</div>
                                <div className="col-span-4 text-slate-600">{row.competitor}</div>
                                <div className="col-span-4 text-slate-700 flex items-start gap-2">
                                    <VerdictIcon verdict={row.verdict} />
                                    <span>{row.faceify}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* When to choose each */}
            <section className="container mx-auto px-5 md:px-8 py-12">
                <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
                    <div className="bg-white border border-slate-200 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-ink mb-4 font-serif">
                            {tUi("chooseWhen", { name: c.name })}
                        </h3>
                        <ul className="space-y-3 text-sm text-slate-700 font-body">
                            {c.whenToChooseThem.map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="text-slate-400 shrink-0 mt-0.5">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="bg-sage/5 border border-sage/30 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-sage mb-4 font-serif">
                            {tUi("chooseFaceifyLabsWhen")}
                        </h3>
                        <ul className="space-y-3 text-sm text-slate-700 font-body">
                            {c.whenToChooseFaceify.map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <Check className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* CTAs */}
            <section className="container mx-auto px-5 md:px-8 py-16">
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-2xl md:text-3xl font-bold text-ink mb-4 font-serif">
                        {tUi("tryFaceifyLabsInYour")}
                    </h2>
                    <p className="text-base text-slate-600 mb-8 font-body">
                        {tUi("t85ProcedureSimulatorsNoSignup")}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link
                            href={`/demo`}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-sage hover:bg-sage-light text-white font-bold text-sm transition-colors"
                        >
                            {tUi("tryTheSimulatorsFree")}
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href={`/for-surgeons?source=vs&competitor=${slug}`}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-slate-300 hover:border-sage text-ink hover:text-sage font-bold text-sm transition-colors"
                        >
                            {tUi("forMyPractice")}
                        </Link>
                    </div>
                </div>
            </section>

            {/* Other comparisons */}
            <section className="container mx-auto px-5 md:px-8 py-12 border-t border-slate-200">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
                        {tUi("otherComparisons")}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {COMPETITOR_SLUGS.filter((s) => s !== slug).map((s) => (
                            <Link
                                key={s}
                                href={`/vs/${s}`}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 hover:border-sage hover:text-sage text-sm text-slate-700 font-body transition-colors"
                            >
                                {tUi("vs2", { name: COMPETITORS[s].name })}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
