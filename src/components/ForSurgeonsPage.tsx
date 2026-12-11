"use client";

import MarketingReveal from "@/components/marketing/MarketingReveal";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "@/i18n/messages";
import { Link } from "@/i18n/routing";
import { openDemoModal, trackEvent } from "@/lib/analytics";
import { GlassButton } from "@/components/ui/GlassButton";
import {
    Monitor,
    ShieldCheck,
    Zap,
    Users,
    ArrowRight,
    CheckCircle2,
    XCircle,
    Minus,
    Upload,
    Sparkles,
    ScanFace,
    Layers,
    Gauge,
    Globe,
    Lock,
    Laptop,
    TrendingUp,
    Star,
    Share2,
    type LucideIcon,
} from "lucide-react";
import SurgeonTestimonials from "@/components/SurgeonTestimonials";
import PageHero from "@/components/marketing/PageHero";
import MarketingSection from "@/components/marketing/MarketingSection";
import SectionHeading from "@/components/marketing/SectionHeading";
import MarketingCard from "@/components/marketing/MarketingCard";
import DemoGuide from "@/components/marketing/DemoGuide";

// ---------------------------------------------------------------------------
// Icon maps
// ---------------------------------------------------------------------------

const SOLUTION_ICONS: LucideIcon[] = [Monitor, Lock, Layers, Laptop, Zap, ShieldCheck];

const STEP_ICONS: LucideIcon[] = [Upload, Sparkles, ScanFace];

// Boolean/partial values for comparison rows that cannot come from i18n
type CompValue = true | false | "partial";
const COMPARISON_VALUES: { faceify: CompValue | null; legacy: CompValue | null; cloud: CompValue | null }[] = [
    { faceify: null, legacy: null, cloud: null },        // 0: text values from i18n
    { faceify: null, legacy: null, cloud: null },        // 1: text values from i18n
    { faceify: null, legacy: null, cloud: null },        // 2: text values from i18n
    { faceify: true, legacy: true, cloud: false },       // 3: Patient data privacy
    { faceify: true, legacy: false, cloud: "partial" },  // 4: Works on iPad / phone
    { faceify: true, legacy: true, cloud: false },       // 5: Anatomical mesh model
    { faceify: null, legacy: null, cloud: null },        // 6: text values from i18n
    { faceify: true, legacy: "partial", cloud: false },  // 7: Real-time adjustments
    { faceify: true, legacy: false, cloud: "partial" },  // 8: Patient take-home link
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function CompCell({ value }: { value: string | boolean | "partial" }) {
    // Visible icons + sr-only text for screen readers / static scrapers /
    // SEO crawlers. Without the sr-only label, the table reads as empty
    // cells to anyone not rendering SVG (Comet QA P1-4 false-positive).
    if (value === true) return (
        <span className="inline-flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-[var(--brand-green)]" aria-hidden="true" />
            <span className="sr-only">Yes</span>
        </span>
    );
    if (value === false) return (
        <span className="inline-flex items-center justify-center">
            <XCircle className="w-5 h-5 text-red-400" aria-hidden="true" />
            <span className="sr-only">No</span>
        </span>
    );
    if (value === "partial") return (
        <span className="inline-flex items-center justify-center">
            <Minus className="w-5 h-5 text-[#9A6428]" aria-hidden="true" />
            <span className="sr-only">Partial</span>
        </span>
    );
    return <span>{value}</span>;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ForSurgeonsPage() {
    const t = useTranslations("ForSurgeons");
    const searchParams = useSearchParams();

    // Attribute /for-surgeons traffic that came from /demo so PostHog can
    // build the demo→signup funnel. Fires once on mount when the URL
    // carries the source/procedure tags written by the demo CTAs.
    // Guard against null searchParams (test env without Next.js routing
    // context) so component tests still render cleanly.
    useEffect(() => {
        if (!searchParams) return;
        const source = searchParams.get("source");
        const procedure = searchParams.get("procedure");
        if (source) {
            trackEvent("for_surgeons_visited_from_source", {
                source,
                procedure: procedure ?? undefined,
            });
        }
        // Mount-only: searchParams ref is stable for the duration of one
        // page view; we don't want to re-fire on push/replace navigations.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const solutionPoints = [0, 1, 2, 3, 4, 5].map((i) => ({
        icon: SOLUTION_ICONS[i],
        title: t(`solutionPoints.${i}.title`),
        desc: t(`solutionPoints.${i}.desc`),
    }));

    const roiMetrics = [0, 1, 2, 3].map((i) => ({
        value: t(`roiMetrics.${i}.value`),
        label: t(`roiMetrics.${i}.label`),
        sub: t(`roiMetrics.${i}.sub`),
    }));

    const steps = [0, 1, 2].map((i) => ({
        num: t(`steps.${i}.num`),
        icon: STEP_ICONS[i],
        title: t(`steps.${i}.title`),
        desc: t(`steps.${i}.desc`),
    }));

    const comparisonRows = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const vals = COMPARISON_VALUES[i];
        const hasFaceifyText = vals.faceify === null;
        return {
            feature: t(`comparisonRows.${i}.feature`),
            faceify: hasFaceifyText ? t(`comparisonRows.${i}.faceify` as Parameters<typeof t>[0]) : (vals.faceify as CompValue),
            legacy: hasFaceifyText ? t(`comparisonRows.${i}.legacy` as Parameters<typeof t>[0]) : (vals.legacy as CompValue),
            cloud: hasFaceifyText ? t(`comparisonRows.${i}.cloud` as Parameters<typeof t>[0]) : (vals.cloud as CompValue),
        };
    });

    return (
        <div className="bg-warm font-body overflow-x-clip">
            <PageHero
                label={t("hero.label")}
                title={t.rich("hero.title", {
                    em: (chunks: React.ReactNode) => <em className="font-headline text-[var(--brand-green)] not-italic italic">{chunks}</em>,
                })}
                subtitle={t("hero.subtitle")}
            />

            {/* Hero CTAs */}
            <MarketingSection variant="warm" className="!pt-0 !pb-12" noFade>
                <div className="flex flex-wrap flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
                    <GlassButton
                        asChild
                        variant="prominent"
                        size="lg"
                        className="editorial-button px-8 font-body"
                    >
                        <Link
                            href="/founding-partners"
                            data-testid="founding-partner-cta"
                        >
                            <Star className="w-4 h-4" />
                            {t("cta.foundingPartnerCta")}
                        </Link>
                    </GlassButton>
                    <GlassButton
                        asChild
                        variant="soft"
                        size="lg"
                        className="editorial-button px-8 text-[15px] font-body"
                    >
                        <Link
                            href={`/login?callbackUrl=${encodeURIComponent("/onboarding")}`}
                            data-testid="free-embed-widget-cta"
                        >
                            {t("cta.getStarted")} <ArrowRight className="w-4 h-4" />
                        </Link>
                    </GlassButton>
                    <GlassButton
                        type="button"
                        variant="soft"
                        size="lg"
                        onClick={() => openDemoModal("for_surgeons_hero")}
                        className="editorial-button px-8 text-[15px] font-body"
                    >
                        {t("cta.bookDemo")}
                    </GlassButton>
                </div>
                <p className="text-[13px] sm:text-sm text-[var(--text-muted)] mt-4 text-center font-body">
                    {t("cta.noCreditCard")}
                </p>
            </MarketingSection>

            <DemoGuide defaultTab="surgeon" />

            {/* The Solution */}
            <MarketingSection variant="white">
                <SectionHeading label={t("solution.label")} title={t("solution.title")} />
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-5 max-w-5xl mx-auto">
                    {solutionPoints.map((s, i) => (
                        <MarketingReveal
                            key={s.title}
                            delay={Math.min(i * 0.04, 0.16)}
                            className="h-full [&>div]:h-full"
                        >
                            <MarketingCard hover className="h-full flex flex-col">
                                <div className="w-11 h-11 rounded-min bg-[var(--brand-green)]/10 flex items-center justify-center mb-4">
                                    <s.icon className="w-5 h-5 text-[var(--brand-green)]" />
                                </div>
                                <h3 className="text-xl font-normal text-ink mb-1.5 font-headline">{s.title}</h3>
                                <p className="text-base text-slate-hp leading-relaxed font-body">{s.desc}</p>
                            </MarketingCard>
                        </MarketingReveal>
                    ))}
                </div>
            </MarketingSection>

            {/* ROI Metrics */}
            <MarketingSection variant="cream">
                <SectionHeading label={t("roi.label")} title={t("roi.title")} />
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 auto-rows-fr gap-5 max-w-5xl mx-auto">
                    {roiMetrics.map((m, i) => (
                        <MarketingReveal
                            key={m.label}
                            delay={Math.min(i * 0.04, 0.16)}
                            className="h-full [&>div]:h-full"
                        >
                            <MarketingCard variant="white" className="h-full flex flex-col">
                                <p className="text-5xl font-headline tabular-nums text-[var(--brand-green)] mb-2">{m.value}</p>
                                <p className="text-base font-semibold text-[var(--text)] mb-1 font-body">{m.label}</p>
                                <p className="text-[13px] text-[var(--text-muted)] font-body">{m.sub}</p>
                            </MarketingCard>
                        </MarketingReveal>
                    ))}
                </div>
                <p className="text-[13px] text-[var(--text-muted)] text-center mt-6 max-w-2xl mx-auto font-body">
                    {t("roi.disclaimer")}
                </p>
            </MarketingSection>

            {/* Founding Partner Section */}
            <MarketingSection variant="warm">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center gap-3 mb-5">
                        <span className="text-[13px] font-semibold tracking-[0.12em] uppercase text-[var(--brand-green)] font-body">
                            {t("foundingPartner.label")}
                        </span>
                    </div>
                    <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 items-start">
                        <div>
                            <h2 className="text-balance font-headline text-[clamp(2rem,4vw,2.8rem)] font-normal text-ink mb-4 leading-tight">
                                {t("foundingPartner.title")}
                            </h2>
                            <p className="text-base sm:text-[17px] text-slate-hp font-body font-normal mb-6 leading-relaxed">
                                {t("foundingPartner.subtitle")}
                            </p>
                            <div className="flex flex-wrap gap-3 mt-4">
                                <GlassButton
                                    asChild
                                    variant="prominent"
                                    size="lg"
                                    className="editorial-button px-7 py-3 text-[15px] font-body"
                                >
                                    <Link
                                        href="/founding-partners"
                                        data-testid="founding-partner-link"
                                    >
                                        <Star className="w-4 h-4" />
                                        {t("foundingPartner.ctaBecome")}
                                    </Link>
                                </GlassButton>
                                <GlassButton
                                    asChild
                                    variant="soft"
                                    size="lg"
                                    className="editorial-button px-7 py-3 text-[15px] font-body"
                                >
                                    <Link href="/founding-partners">
                                        {t("foundingPartner.ctaView")} <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </GlassButton>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-4">
                            {([0, 1, 2, 3] as const).map((i) => {
                                const key = String(i) as "0" | "1" | "2" | "3";
                                const icons = [Star, Share2, TrendingUp, Users];
                                const Icon = icons[i];
                                return (
                                    <MarketingReveal
                                        key={key}
                                        delay={Math.min(i * 0.04, 0.16)}
                                        className="h-full bg-[var(--surface)] border border-mist dark:border-white/10 rounded-control p-5"
                                    >
                                        <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 flex items-center justify-center mb-3">
                                            <Icon className="w-4 h-4 text-[var(--brand-green)]" />
                                        </div>
                                        <h3 className="text-xl font-normal text-ink mb-1 font-headline">
                                            {t(`foundingPartner.perk${key}Title` as Parameters<typeof t>[0])}
                                        </h3>
                                        <p className="text-base text-slate-hp font-body leading-relaxed">
                                            {t(`foundingPartner.perk${key}Desc` as Parameters<typeof t>[0])}
                                        </p>
                                    </MarketingReveal>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </MarketingSection>

            {/* Free Embed Widget Section */}
            <MarketingSection variant="white">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center gap-3 mb-5">
                        <span className="text-[13px] font-semibold tracking-[0.12em] uppercase text-[var(--brand-green)] font-body">
                            {t("freeWidget.label")}
                        </span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        <div>
                            <h2 className="text-balance font-headline text-[clamp(1.8rem,3.5vw,2.4rem)] font-normal text-ink mb-4 leading-tight">
                                {t("freeWidget.title")}
                            </h2>
                            <p className="text-base sm:text-[17px] text-slate-hp font-body font-normal mb-6 leading-relaxed">
                                {t("freeWidget.desc")}
                            </p>
                            <GlassButton
                                asChild
                                variant="prominent"
                                size="lg"
                                className="editorial-button px-7 py-3 text-[15px] font-body"
                            >
                                <Link
                                    href={`/login?callbackUrl=${encodeURIComponent("/onboarding")}`}
                                    data-testid="free-widget-link"
                                >
                                    {t("freeWidget.cta")} <ArrowRight className="w-4 h-4" />
                                </Link>
                            </GlassButton>
                        </div>
                        <div className="bg-warm rounded-subcard border border-mist dark:border-white/10 p-6">
                            <p className="text-[13px] font-semibold text-slate-hp font-body mb-3 uppercase tracking-wider">
                                {t("freeWidget.label")}
                            </p>
                            <div className="space-y-3">
                                {[
                                    { icon: ScanFace, text: t("freeWidget.bullets.bioLink") },
                                    { icon: Zap, text: t("freeWidget.bullets.embed") },
                                    { icon: Lock, text: t("freeWidget.bullets.noContract") },
                                    { icon: Globe, text: t("freeWidget.bullets.languages") },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-min bg-[var(--brand-green)]/10 flex items-center justify-center shrink-0">
                                            <item.icon className="w-4 h-4 text-[var(--brand-green)]" />
                                        </div>
                                        <span className="text-base text-ink font-body">{item.text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </MarketingSection>

            {/* How It Works */}
            <MarketingSection variant="warm">
                <SectionHeading label={t("howItWorks.label")} title={t("howItWorks.title")} />
                <div className="grid lg:grid-cols-3 auto-rows-fr gap-6 lg:gap-8 max-w-5xl mx-auto">
                    {steps.map((s, i) => (
                        <MarketingReveal key={s.num} className="relative h-full [&>div]:h-full" delay={Math.min(i * 0.04, 0.16)}>
                            <MarketingCard hover className="h-full flex flex-col">
                                <span className="text-[13px] font-body font-semibold text-[var(--brand-green)] tracking-widest uppercase mb-4 block">
                                    {t("howItWorks.stepPrefix")} {s.num}
                                </span>
                                <div className="w-12 h-12 rounded-min bg-[var(--brand-green)]/10 flex items-center justify-center mb-5">
                                    <s.icon className="w-6 h-6 text-[var(--brand-green)]" />
                                </div>
                                <h3 className="text-xl font-normal text-ink mb-2 font-headline">{s.title}</h3>
                                <p className="text-base text-slate-hp leading-relaxed font-body">{s.desc}</p>
                            </MarketingCard>

                            {i < steps.length - 1 && (
                                <div className="hidden lg:flex absolute top-1/2 left-full z-10 w-8 items-center justify-center -translate-y-1/2 pointer-events-none">
                                    <ArrowRight className="w-4 h-4 text-[var(--brand-green)]" />
                                </div>
                            )}
                        </MarketingReveal>
                    ))}
                </div>

                <MarketingReveal className="flex flex-wrap items-center justify-center gap-6 mt-10">
                    <Link
                        href="/for-surgeons/guide"
                        className="min-h-[44px] inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--action-link)] hover:text-[var(--action-hover)] hover:underline transition-colors font-body"
                    >
                        {t("howItWorks.guideLink")}
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                        href="/gallery"
                        className="min-h-[44px] inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--action-link)] hover:text-[var(--action-hover)] hover:underline transition-colors font-body"
                    >
                        {t("procedures.viewGallery")}
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </MarketingReveal>
            </MarketingSection>

            {/* Testimonials */}
            <MarketingSection variant="white">
                <SurgeonTestimonials
                    heading={t("testimonials.heading")}
                    label={t("testimonials.label")}
                />
            </MarketingSection>

            {/* Comparison Table */}
            <MarketingSection variant="warm">
                <SectionHeading label={t("comparison.label")} title={t("comparison.title")} />
                <MarketingReveal className="max-w-4xl mx-auto">
                    <ul className="md:hidden space-y-3 list-none">
                        {comparisonRows.map((row) => (
                            <li key={row.feature} className="bg-[var(--surface)] rounded-subcard border border-mist dark:border-white/10 p-4">
                                <p className="text-sm font-body font-semibold text-ink mb-2.5">{row.feature}</p>
                                <dl className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-4 border-t border-mist dark:border-white/10 pt-1.5">
                                        <dt className="text-[13px] font-body font-semibold text-[var(--brand-green)]">
                                            {t("comparison.faceifyHeader")}
                                        </dt>
                                        <dd className="text-[13px] font-body font-bold text-[var(--brand-green)] text-right">
                                            <CompCell value={row.faceify} />
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-4 border-t border-mist dark:border-white/10 pt-1.5">
                                        <dt className="text-[13px] font-body font-medium text-slate-hp">
                                            {t("comparison.legacyHeader")}
                                        </dt>
                                        <dd className="text-[13px] font-body text-slate-hp text-right">
                                            <CompCell value={row.legacy} />
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-4 border-t border-mist dark:border-white/10 pt-1.5">
                                        <dt className="text-[13px] font-body font-medium text-slate-hp">
                                            {t("comparison.cloudHeader")}
                                        </dt>
                                        <dd className="text-[13px] font-body text-slate-hp text-right">
                                            <CompCell value={row.cloud} />
                                        </dd>
                                    </div>
                                </dl>
                            </li>
                        ))}
                    </ul>
                    <div className="hidden md:block bg-[var(--surface)] rounded-card border border-mist dark:border-white/10 overflow-hidden">
                        <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-mist dark:border-white/10">
                                <th className="text-left py-4 px-5 text-[13px] font-body font-semibold text-slate-hp uppercase tracking-wider w-[35%]">
                                    {t("comparison.featureHeader")}
                                </th>
                                <th className="py-4 px-4 text-center">
                                    <span className="text-[13px] font-bold text-[var(--brand-green)] bg-[var(--brand-green)]/10 px-3 py-1 rounded-full font-body">
                                        {t("comparison.faceifyHeader")}
                                    </span>
                                </th>
                                <th className="py-4 px-4 text-center">
                                    <span className="text-[13px] font-semibold text-slate-hp font-body">
                                        {t("comparison.legacyHeader")}
                                    </span>
                                </th>
                                <th className="py-4 px-4 text-center">
                                    <span className="text-[13px] font-semibold text-slate-hp font-body">
                                        {t("comparison.cloudHeader")}
                                    </span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {comparisonRows.map((row) => (
                                <tr key={row.feature} className="border-b border-mist dark:border-white/10 last:border-0 hover:bg-warm/50 transition-colors">
                                    <td className="py-3.5 px-5 text-sm font-medium text-ink font-body">
                                        {row.feature}
                                    </td>
                                    <td className="py-3.5 px-4 text-center text-sm font-bold text-[var(--brand-green)] font-body">
                                        <CompCell value={row.faceify} />
                                    </td>
                                    <td className="py-3.5 px-4 text-center text-sm text-slate-hp font-body">
                                        <CompCell value={row.legacy} />
                                    </td>
                                    <td className="py-3.5 px-4 text-center text-sm text-slate-hp font-body">
                                        <CompCell value={row.cloud} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                </MarketingReveal>
            </MarketingSection>

            {/* Final CTA — solid green brand panel with white/green primary CTA (no violet on green) */}
            <MarketingSection variant="white">
                <MarketingReveal
                    className="max-w-3xl mx-auto text-center bg-[var(--brand-panel)] dark:border dark:border-white/10 rounded-card p-6 sm:p-12 lg:p-16 relative overflow-hidden"
                >
                    <div className="relative z-10">
                        <Gauge className="w-10 h-10 text-white/90 mx-auto mb-5" />
                        <h2 className="text-balance text-3xl sm:text-4xl font-headline text-white mb-4">
                            {t("finalCta.title")}
                        </h2>
                        <p className="text-base text-white/85 mb-8 max-w-lg mx-auto leading-relaxed font-body">
                            {t("finalCta.body")}
                        </p>

                        <div className="flex flex-wrap flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
                            <GlassButton
                                asChild
                                variant="panelPrimary"
                                size="lg"
                                className="editorial-button px-8 font-body"
                            >
                                <Link
                                    href="/founding-partners"
                                    data-testid="final-founding-partner-cta"
                                >
                                    <Star className="w-4 h-4" />
                                    {t("cta.foundingPartnerCta")}
                                </Link>
                            </GlassButton>
                            <GlassButton
                                asChild
                                variant="panelOutline"
                                size="lg"
                                className="editorial-button px-8 text-[15px] font-body"
                            >
                                <Link href={`/login?callbackUrl=${encodeURIComponent("/onboarding")}`}>
                                    {t("cta.getStarted")} <ArrowRight className="w-4 h-4" />
                                </Link>
                            </GlassButton>
                            <GlassButton
                                type="button"
                                variant="panelOutline"
                                size="lg"
                                onClick={() => openDemoModal("for_surgeons_cta")}
                                className="editorial-button px-8 text-[15px] font-body"
                            >
                                {t("cta.bookDemoFinal")}
                            </GlassButton>
                        </div>

                        <p className="text-[13px] text-white/85 mt-6 font-body">
                            {t("cta.noCreditCardFinal")}
                        </p>
                    </div>
                </MarketingReveal>
            </MarketingSection>
        </div>
    );
}
