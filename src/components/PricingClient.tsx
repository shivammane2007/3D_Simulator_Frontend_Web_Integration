"use client";

import { useState, useEffect } from "react";
import { Link } from "@/i18n/routing";
import { useTranslations, useLocale } from "@/i18n/messages";
import {
    Check,
    ArrowRight,
    Building2,
    ChevronDown,
    MessageCircle,
    Star,
    Sparkles,
    Award,
    Megaphone,
    Mail,
    Search,
    Globe,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { openDemoModal } from "@/lib/analytics";
import PageHero from "@/components/marketing/PageHero";
import MarketingSection from "@/components/marketing/MarketingSection";
import SectionHeading from "@/components/marketing/SectionHeading";
import ROICalculator from "@/components/ROICalculator";
import {
    CREDIT_UNIT_PRICE_MINOR,
    FOUNDING_PARTNER_CAP,
    formatCreditPrice,
    resolveCreditCurrency,
} from "@/lib/billing/pricing";
import { getSurgeonPlanPrice, resolveZone } from "@/lib/billing/surgeon-plans";
import IntendedUseNotice from "@/components/IntendedUseNotice";

// 1 credit = 24h access to one simulator. The displayed price is derived at
// render time from CREDIT_UNIT_PRICE_MINOR (lib/billing/pricing.ts) in the
// visitor's checkout currency, the same table checkout charges from. Never
// hardcode it here.
const patientTierMeta = [
    {
        id: "patient_pass",
        sims: null, // unlimited simulations within the 24h window
        icon: Sparkles,
        featureCount: 6,
    },
];

// ─── Add-on metadata ──────────────────────────────────────────────────────────
const addOnMeta = [
    { id: "directoryPlacement", icon: Globe },
    { id: "homepageBanner", icon: Megaphone },
    { id: "sponsoredTile", icon: Award },
    { id: "searchBoost", icon: Search },
    { id: "emailSpotlight", icon: Mail },
    { id: "embedWidget", icon: Globe },
] as const;

const faceTouchUpPrice = `custom (~${new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
}).format(195)}/mo)`;

// ─── Sub-components ─────────────────────────────────────────────────────────

function FAQItem({ q, a, id }: { q: string; a: string; id: string }) {
    const [open, setOpen] = useState(false);
    const panelId = `pricing-panel-${id}`;
    const buttonId = `pricing-btn-${id}`;
    return (
        <div className="border border-slate-200 dark:border-white/10 rounded-subcard overflow-hidden">
            <button id={buttonId} className="w-full min-h-[52px] flex items-center justify-between px-6 py-4 text-left hover:bg-warm transition-colors cursor-pointer" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={panelId}>
                <span className="font-body font-semibold text-ink text-base pr-4">{q}</span>
                <ChevronDown className={`w-4 h-4 text-sage shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div id={panelId} role="region" aria-labelledby={buttonId} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                        <p className="px-6 pb-4 text-base text-[var(--text-muted)] font-body leading-relaxed">{a}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── Main Component ─────────────────────────────────────────────────────────

interface PricingClientProps {
    /** ISO 3166 country (e.g. "IN" from x-vercel-ip-country). */
    country?: string | null;
    /** Live DB count of surgeons with foundingPartner = true. */
    foundingPartnerCount?: number;
    /** Spots remaining until cap of 100. */
    foundingPartnerSpotsRemaining?: number;
    /** Live DB count of Pune Founding Partner surgeons (cap=5). */
    puneCount?: number;
}

export default function PricingClient({
    country = null,
    foundingPartnerCount = 0,
    foundingPartnerSpotsRemaining = FOUNDING_PARTNER_CAP,
}: PricingClientProps = {}) {
    const [clientCountry, setClientCountry] = useState<string | null>(country ?? null);

    useEffect(() => {
        if (!clientCountry && typeof window !== "undefined") {
            try {
                const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
                if (tz.includes("Calcutta") || tz.includes("Kolkata") || tz.includes("India")) {
                    setClientCountry("IN");
                }
            } catch {}
        }
    }, [clientCountry]);

    const effectiveCountry = clientCountry ?? country;
    const t = useTranslations("Pricing");
    const tc = useTranslations("Credits");
    const tb = useTranslations("Billing");
    const tClinic = useTranslations("ClinicCheckout");
    const locale = useLocale();
    const zone = resolveZone(effectiveCountry) || "A";
    const annualPrice = getSurgeonPlanPrice(zone, "annual");
    const annualPriceLabel = new Intl.NumberFormat(locale, { style: "currency", currency: annualPrice.currency, maximumFractionDigits: 0 }).format(annualPrice.amountMinor / 100);
    const creditCurrency = resolveCreditCurrency(effectiveCountry || "IN");
    const creditPrice = formatCreditPrice(CREDIT_UNIT_PRICE_MINOR[creditCurrency], creditCurrency);

    const isCohortFull = foundingPartnerSpotsRemaining <= 0;
    // foundingPartnerCount is used in the banner to show taken spots
    void foundingPartnerCount;

    // Build patientTiers array from translations
    const patientTiers = patientTierMeta.map((meta, i) => ({
        ...meta,
        name: t(`patientTiers.${i}.name`),
        badge: t(`patientTiers.${i}.badge`, { price: creditPrice }),
        description: t(`patientTiers.${i}.description`),
        features: Array.from({ length: meta.featureCount }, (_, j) => t(`patientTiers.${i}.features.${j}`)),
    }));

    // Build faqs array from translations
    const faqs = Array.from({ length: 6 }, (_, i) => ({
        q: t(`faqs.${i}.q`),
        a: t(`faqs.${i}.a`),
    }));

    // Build testimonials array from translations
    const testimonials = Array.from({ length: 3 }, (_, i) => ({
        quote: t(`testimonials.${i}.quote`),
        name: t(`testimonials.${i}.name`),
        title: t(`testimonials.${i}.title`),
        stars: 5,
    }));

    return (
        <div className="bg-warm font-body overflow-x-clip">
            {/* Hero */}
            <PageHero
                label={t("hero.label")}
                title={t.rich("hero.title", {
                    em: (chunks: React.ReactNode) => <em className="font-headline text-[var(--brand-green)] italic">{chunks}</em>,
                })}
                subtitle={t("hero.subtitle")}
            >
                <p className="text-[13px] text-[var(--text-muted)] mt-1 font-body">{t("billing.annualNote")}</p>
            </PageHero>

            {/* Patient Credits First — Personal 24h Simulator Pass */}
            <MarketingSection variant="warm" className="!pt-4 !pb-10">
                <div className="max-w-3xl mx-auto">
                    <SectionHeading
                        label={t("patientSection.label")}
                        title={t("patientSection.title")}
                        subtitle={t("patientSection.subtitleCredits", {
                            price: creditPrice,
                            explainer: tc("creditExplainer"),
                        })}
                    />
                    <IntendedUseNotice className="justify-center mb-6 max-w-md mx-auto" />
                    <div className="grid sm:grid-cols-1 gap-6 max-w-md mx-auto">
                        {patientTiers.map((tier, index) => (
                            <motion.div
                                key={tier.id}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.4 }}
                                className="relative bg-[var(--brand-tint-subtle)] text-[var(--text)] border-2 border-[var(--brand-green)] rounded-card shadow-md transition-shadow"
                            >
                                <div className="p-7 sm:p-8 flex flex-col">
                                    {tier.badge && (
                                        <span className="self-start inline-flex items-center px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--brand-green)]/25 text-[var(--brand-green)] text-[13px] font-semibold font-body mb-4">
                                            {tier.badge}
                                        </span>
                                    )}
                                    <div className="mb-5">
                                        <div className="w-11 h-11 rounded-min bg-[var(--surface)] border border-black/5 dark:border-white/10 flex items-center justify-center mb-4">
                                            <tier.icon className="w-5 h-5 text-[var(--brand-green)]" />
                                        </div>
                                        <h3 className="text-2xl font-medium mb-1.5 font-headline text-[var(--text)]">{tier.name}</h3>
                                        <p className="text-base text-[var(--text-muted)] font-body">{tier.description}</p>
                                    </div>

                                    <div className="mb-6">
                                        {/* Day Pass is the only patient SKU and is always paid */}
                                        <div className="flex items-end gap-1.5">
                                            <span className="text-4xl font-headline text-[var(--brand-green)]">{creditPrice}</span>
                                            <span className="text-base mb-1 font-body text-[var(--text-muted)]">{t("patientPrice.oneTime")}</span>
                                        </div>
                                        <p className="text-[13px] mt-1 font-body text-[var(--text-muted)]">
                                            {t("patientPrice.unlimited")}
                                        </p>
                                    </div>

                                    <ul className="space-y-3 mb-7 flex-grow">
                                        {tier.features.map((f) => (
                                            <li key={f} className="flex items-start gap-2.5 text-base font-body">
                                                <Check className="w-4 h-4 mt-1 shrink-0 text-[var(--brand-green)]" />
                                                <span className="text-[var(--text-muted)]">{f}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <Link
                                        href="/day-pass"
                                        className="w-full min-h-[48px] py-3.5 px-6 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white font-semibold rounded-full text-base transition-all flex items-center justify-center gap-2 font-body shadow-sm"
                                    >
                                        {t("patientCta.getStarted")} <ArrowRight className="w-4 h-4" />
                                    </Link>
                                    <Link
                                        href="/simulate"
                                        className="w-full min-h-[48px] mt-3 py-3 px-6 text-center bg-[var(--surface)] text-[var(--brand-green)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] hover:border-[var(--brand-green)] font-semibold rounded-full text-base transition-all font-body inline-flex items-center justify-center gap-1.5"
                                    >
                                        {t("patientCta.explore")}
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </MarketingSection>

            {/* General Founding Partner cohort banner (Surgeon Plans Follow Patient Credits) */}
            <MarketingSection variant="white" className="!pt-10 !pb-0" noFade>
                <div className="max-w-3xl mx-auto mb-8 text-center">
                    <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)] mb-2 font-body">
                        {t("hero.label")}
                    </p>
                    <h2 className="font-headline text-3xl sm:text-4xl font-normal text-[var(--text)]">
                        Plans for surgeons &amp; aesthetic practices
                    </h2>
                </div>
                <div
                    data-testid="founding-partner-banner"
                    className="max-w-3xl mx-auto rounded-card bg-[var(--surface-2)] border border-[var(--brand-green)]/25 px-6 py-5 sm:p-7"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <p className="text-[13px] font-body font-semibold text-[var(--brand-green)] uppercase tracking-wider mb-1">
                                {t("foundingPartner.cohortLabel")}
                            </p>
                            <p className="text-base font-body text-[var(--text)] max-w-lg leading-relaxed">
                                {t("foundingPartner.perks")}
                            </p>
                            <ul className="mt-2.5 space-y-1">
                                {(["perksPricelock", "perksInstagram", "perksRoadmap", "perksPage"] as const).map((key) => (
                                    <li key={key} className="flex items-center gap-2 text-[13px] sm:text-sm font-body text-[var(--text-muted)]">
                                        <Check className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0" />
                                        {t(`foundingPartner.${key}`)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div
                            data-testid="founding-partner-counter"
                            className="shrink-0 text-center sm:text-right"
                        >
                            {isCohortFull ? (
                                <p className="text-base font-body font-semibold text-[var(--brand-green)]">
                                    {t("foundingPartner.spotsLabelFull")}
                                </p>
                            ) : (
                                <>
                                    <p className="text-3xl font-headline text-[var(--brand-green)] font-bold">
                                        {foundingPartnerSpotsRemaining}
                                    </p>
                                    <p className="text-[13px] font-body text-[var(--text-muted)]">
                                        {t("foundingPartner.spotsLabel", { spots: foundingPartnerSpotsRemaining })}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </MarketingSection>

            {/* Surgeon Pricing Cards — Unified Card Style */}
            <MarketingSection variant="white" className="!pt-6 !pb-12" noFade>
                <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-6 items-start">
                    <div data-testid="pricing-card-annual" className="rounded-card bg-[var(--brand-tint-subtle)] border-2 border-[var(--brand-green)] text-[var(--text)] p-7 shadow-md">
                        {!isCohortFull && <p data-testid="founding-partner-badge" className="text-[13px] font-semibold text-[var(--brand-green)] mb-3">{t("foundingPartner.badgeLabel")}</p>}
                        <Sparkles className="w-8 h-8 text-[var(--brand-green)] mb-4" />
                        <h3 className="text-2xl font-medium font-headline text-[var(--text)] mb-2">{tb("annualSeatName")}</h3>
                        <p className="text-base text-[var(--text-muted)] mb-5 leading-relaxed">{tb("annualSeatDescription")}</p>
                        <p className="text-3xl font-headline text-[var(--brand-green)] mb-2">
                            {annualPriceLabel ? tClinic("annualPrice", { price: annualPriceLabel }) : t("seat.signInForPrice")}
                        </p>
                        <p className="text-[13px] text-[var(--text-muted)] mb-4">{t("seat.priceNotice")}</p>
                        <p className="text-base text-[var(--text-muted)] mb-6">{tb("annualSeatProcedures")}</p>
                        <Link href="/surgeon/settings#billing" className="w-full min-h-[48px] py-3 px-6 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white rounded-full font-semibold text-base flex items-center justify-center gap-2 transition-colors shadow-sm">
                            {t("seat.viewPlan")} <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div data-testid="pricing-card-clinic-setup" className="rounded-card bg-[var(--surface)] border border-black/10 dark:border-white/10 p-7 shadow-sm">
                        <Building2 className="w-8 h-8 text-[var(--brand-green)] mb-4" />
                        <h3 className="text-2xl font-medium font-headline text-[var(--text)] mb-2">{t("seat.clinicTitle")}</h3>
                        <p className="text-base text-[var(--text-muted)] mb-6 leading-relaxed">{t("seat.clinicDescription")}</p>
                        <Link href="/clinic/onboard" className="w-full min-h-[48px] py-3 px-6 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white rounded-full font-semibold text-base flex items-center justify-center gap-2 transition-colors shadow-sm">
                            {t("seat.setupClinic")} <ArrowRight className="w-4 h-4" />
                        </Link>
                        <a href="mailto:partners@faceifylabs.com" className="w-full min-h-[48px] mt-3 py-3 px-6 rounded-full bg-[var(--surface)] text-[var(--brand-green)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] hover:border-[var(--brand-green)] inline-flex items-center justify-center text-center text-base font-semibold transition-colors">{t("seat.contactSales")}</a>
                    </div>
                </div>

                {/* Trust strip */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] sm:text-sm text-[var(--text-muted)] font-body">
                    <span className="inline-flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[var(--brand-green)]" /> No contracts
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[var(--brand-green)]" /> Cancel anytime
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[var(--brand-green)]" /> No future charges after cancellation
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[var(--brand-green)]" /> No setup fee
                    </span>
                </div>

                <p className="text-center text-base text-[var(--text-muted)] mt-5 max-w-xl mx-auto font-body">
                    {t("footer.allPlansNote")}{" "}
                    <Link href="/faq" className="min-h-[44px] inline-flex items-center text-[var(--action-link)] hover:underline underline-offset-4 font-semibold">{t("footer.seeFaq")}</Link>{" "}{t("footer.or")}{" "}
                    <button type="button" onClick={() => openDemoModal("pricing_footer_chat")} className="min-h-[44px] inline-flex items-center text-[var(--action-link)] hover:underline underline-offset-4 font-semibold cursor-pointer">{t("footer.chatWithUs")}</button>.
                </p>
            </MarketingSection>

            {/* Add-on Packages Section */}
            <MarketingSection variant="warm" className="!py-14">
                <div className="max-w-5xl mx-auto">
                    <SectionHeading
                        label={t("addOns.sectionLabel")}
                        title={t("addOns.sectionTitle")}
                        subtitle={t("addOns.sectionSubtitle")}
                    />
                    <div
                        data-testid="add-ons-section"
                        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
                    >
                        {addOnMeta.map((addon, index) => {
                            const Icon = addon.icon;
                            const name = t(`addOns.items.${addon.id}.name`);
                            const description = t(`addOns.items.${addon.id}.description`);
                            const inventory = t(`addOns.items.${addon.id}.inventory`);
                            return (
                                <motion.div
                                    key={addon.id}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.06, duration: 0.35 }}
                                    className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-card p-6 hover:shadow-md transition-shadow"
                                >
                                    <div className="w-10 h-10 rounded-min bg-[var(--surface-2)] flex items-center justify-center mb-3">
                                        <Icon className="w-4.5 h-4.5 text-[var(--brand-green)]" />
                                    </div>
                                    <h4 className="text-base font-semibold text-[var(--text)] font-body mb-1.5">{name}</h4>
                                    <p className="text-base text-[var(--text-muted)] font-body leading-relaxed mb-3">{description}</p>
                                    <p className="text-[13px] text-[var(--text-muted)] font-body italic">{t("addOns.availabilityLabel")}: {inventory}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                    <p className="text-center text-base text-[var(--text-muted)] font-body mt-6">
                        All placement add-ons are subject to inventory availability. Redemption is self-serve via surgeon dashboard.{" "}
                        <button type="button" onClick={() => openDemoModal("pricing_addons_learn_more")} className="min-h-[44px] inline-flex items-center text-[var(--action-link)] hover:underline underline-offset-4 font-semibold cursor-pointer">
                            Learn more
                        </button>
                    </p>
                </div>
            </MarketingSection>

            {/* Competitor comparison */}
            <MarketingSection variant="white" className="!py-14">
                <div className="max-w-5xl mx-auto">
                    <SectionHeading
                        label="How we compare"
                        title="60–95% less than the legacy stack"
                        subtitle={t("seat.comparisonSubtitle")}
                    />

                    {/* Desktop table */}
                    <div className="hidden md:block">
                        <div className="overflow-x-auto bg-[var(--surface)] rounded-card border border-black/10 dark:border-white/10">
                            <table className="w-full text-sm sm:text-[15px]">
                            <thead>
                                <tr className="border-b border-black/10 dark:border-white/10 bg-warm/40">
                                    <th className="text-left px-5 py-4 font-body text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider w-[28%]">Vendor</th>
                                    <th className="text-left px-4 py-4 font-body text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider w-[18%]">Price (per surgeon)</th>
                                    <th className="text-center px-3 py-4 font-body text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Browser-only</th>
                                    <th className="text-center px-3 py-4 font-body text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">On-device privacy</th>
                                    <th className="text-center px-3 py-4 font-body text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Marketplace</th>
                                    <th className="text-center px-3 py-4 font-body text-[13px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Multi-language</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="bg-sage/5 dark:bg-sage/10 border-b border-sage/20">
                                    <td className="px-5 py-3.5 font-bold text-sage">Faceify Labs</td>
                                    <td className="px-4 py-3.5"><span className="text-ink font-bold">{t("seat.comparisonPrice")}</span><span className="block text-[13px] text-[var(--text-muted)]">{t("billing.annualNote")}</span></td>
                                    <td className="px-3 py-3.5 text-center text-sage">&#10003;</td>
                                    <td className="px-3 py-3.5 text-center text-sage">&#10003;</td>
                                    <td className="px-3 py-3.5 text-center text-sage">&#10003;</td>
                                    <td className="px-3 py-3.5 text-center text-sage">5 languages</td>
                                </tr>
                                {[
                                    { name: "Crisalix", price: "up to $20,000/yr", notes: ["-", "-", "-", "English"] },
                                    { name: "Canfield Vectra", price: "$9,500+ upfront", priceNote: "+ hardware", notes: ["-", "-", "-", "English"] },
                                    { name: "QuantifiCare", price: "$15–19k upfront", notes: ["-", "-", "-", "English"] },
                                    { name: "Arbrea Labs", price: "~$399/mo", notes: ["-", "-", "-", "English"] },
                                    { name: "TouchMD", price: "$250–450/mo", priceNote: "+ setup fee", notes: ["-", "-", "-", "English"] },
                                    { name: "FaceTouchUp", price: faceTouchUpPrice, priceNote: "demo to get price", notes: ["✓", "-", "-", "English"] },
                                ].map((c) => (
                                    <tr key={c.name} className="border-b border-slate-100 dark:border-white/10 hover:bg-slate-50/50 dark:hover:bg-white/[0.04] transition-colors">
                                        <td className="px-5 py-3.5 text-[var(--text)]">{c.name}</td>
                                        <td className="px-4 py-3.5 text-[var(--text-muted)]">{c.price}{c.priceNote && <span className="block text-[13px] text-[var(--text-muted)]">{c.priceNote}</span>}</td>
                                        {c.notes.map((n, ni) => <td key={ni} className="px-3 py-3.5 text-center text-[var(--text-muted)]">{n}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                        <p className="text-[13px] text-[var(--text-muted)] mt-3 text-center font-body">
                            Competitor pricing as of May 2026, sourced from public pricing pages + sales-confirmed quotes. Refresh annually.
                        </p>
                    </div>

                    {/* Mobile compact view */}
                    <div className="md:hidden space-y-2.5">
                        <div className="bg-[var(--brand-tint-subtle)] border-2 border-[var(--brand-green)] rounded-subcard p-4">
                            <div className="flex items-baseline justify-between">
                                <span className="font-bold text-base text-[var(--brand-green)]">Faceify Labs</span>
                                <span className="font-bold text-base text-ink">{t("seat.comparisonPrice")}</span>
                            </div>
                            <p className="text-[13px] text-[var(--text-muted)] mt-1">No contract · 5 languages · marketplace · on-device privacy</p>
                        </div>
                        {[
                            { name: "Crisalix", price: "up to $20,000/yr" },
                            { name: "Canfield Vectra", price: "$9,500+ upfront + hardware" },
                            { name: "QuantifiCare", price: "$15–19k upfront" },
                            { name: "Arbrea Labs", price: "~$399/mo" },
                            { name: "TouchMD", price: "$250–450/mo + setup" },
                            { name: "FaceTouchUp", price: faceTouchUpPrice },
                        ].map((c) => (
                            <div key={c.name} className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-subcard p-4 flex items-baseline justify-between">
                                <span className="text-[var(--text)] text-base">{c.name}</span>
                                <span className="text-[var(--text-muted)] text-sm text-right">{c.price}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </MarketingSection>

            {/* ROI Calculator */}
            <MarketingSection variant="white">
                <div className="max-w-5xl mx-auto">
                    <SectionHeading label={t("roi.sectionLabel")} title={t("roi.sectionTitle")} subtitle={t("roi.sectionSubtitle")} />
                    <ROICalculator country={effectiveCountry} />
                </div>
            </MarketingSection>

            {/* Testimonials */}
            <MarketingSection variant="warm">
                <div className="max-w-5xl mx-auto">
                    <SectionHeading title={t("testimonials.sectionTitle")} />
                    <div className="grid md:grid-cols-3 gap-6">
                        {testimonials.map((testimonial, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                                className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-card p-6"
                            >
                                <div className="flex gap-0.5 mb-3">
                                    {Array.from({ length: testimonial.stars }).map((_, j) => (
                                        <Star key={j} className="w-4 h-4 fill-[var(--brand-green)] text-[var(--brand-green)]" />
                                    ))}
                                </div>
                                <p className="text-base text-[var(--text)]/90 font-body leading-relaxed mb-4">&ldquo;{testimonial.quote}&rdquo;</p>
                                <div>
                                    <p className="text-base font-semibold text-ink font-body">{testimonial.name}</p>
                                    <p className="text-[13px] text-[var(--text-muted)] font-body">{testimonial.title}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </MarketingSection>

            {/* FAQ */}
            <MarketingSection variant="white">
                <div className="max-w-3xl mx-auto">
                    <SectionHeading title={t("faqs.sectionTitle")} />
                    <div className="space-y-3">
                        {faqs.map((faq, i) => <FAQItem key={faq.q} id={String(i)} q={faq.q} a={faq.a} />)}
                    </div>
                </div>
            </MarketingSection>

            {/* Bottom CTA */}
            <MarketingSection variant="sage">
                <div className="text-center">
                    <MessageCircle className="w-8 h-8 text-white mx-auto mb-4" />
                    <h2 className="text-3xl font-serif text-white mb-3">{t("bottomCta.heading")}</h2>
                    <p className="text-white/85 mb-8 max-w-md mx-auto font-body">
                        {t("bottomCta.body")}
                    </p>
                    <button
                        type="button"
                        onClick={() => openDemoModal("pricing_bottom_cta")}
                        className="inline-flex min-h-[52px] items-center gap-2 px-8 py-3.5 bg-white text-[var(--brand-panel-btn-text)] hover:bg-[var(--brand-panel-btn-hover-bg)] hover:text-[var(--brand-panel-btn-hover-text)] font-semibold rounded-full text-base transition-all font-body cursor-pointer shadow-sm"
                    >
                        {t("bottomCta.button")} <ArrowRight className="w-4 h-4" />
                    </button>
                    <p className="text-white/85 text-[13px] mt-3 font-body">{t("bottomCta.note")}</p>
                </div>
            </MarketingSection>
        </div>
    );
}
