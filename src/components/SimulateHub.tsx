"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { PROCEDURES, PROCEDURE_CATEGORIES, type Procedure, type ProcedureCategoryKey } from "@/data/procedures";
import ProcedureIcon from "@/components/ProcedureIcon";
import PageHero from "@/components/marketing/PageHero";
import MarketingSection from "@/components/marketing/MarketingSection";
import ClinicalDisclaimer from "@/components/ClinicalDisclaimer";
import { useTranslations } from "@/i18n/messages";

const CATEGORY_COLORS: Record<ProcedureCategoryKey, { pill: string; border: string }> = {
    surgical: {
        pill: "bg-[var(--surface-2)] text-[var(--brand-green)] border-[var(--brand-green)]/25",
        border: "hover:border-[var(--brand-green)]/50",
    },
    "non-surgical": {
        pill: "bg-[var(--surface-2)] text-[var(--brand-green)] border-[var(--brand-green)]/25",
        border: "hover:border-[var(--brand-green)]/50",
    },
    injectable: {
        pill: "bg-[var(--surface-2)] text-[var(--brand-green)] border-[var(--brand-green)]/25",
        border: "hover:border-[var(--brand-green)]/50",
    },
    dental: {
        pill: "bg-[var(--text-muted)]/10 text-[var(--text-muted)] border-[var(--disabled-bg)]",
        border: "hover:border-[var(--brand-green)]/40",
    },
    "body-contouring": {
        pill: "bg-[var(--surface-2)] text-[var(--brand-green)] border-[var(--brand-green)]/25",
        border: "hover:border-[var(--brand-green)]/50",
    },
    "hair-restoration": {
        pill: "bg-[var(--surface-2)] text-[var(--brand-green)] border-[var(--brand-green)]/25",
        border: "hover:border-[var(--brand-green)]/50",
    },
};

const VISIBLE_CATEGORIES = PROCEDURE_CATEGORIES;

export interface HubProcedure {
    slug: string;
    simulateSlug: string;
    shortName: string;
    description: string;
    category: ProcedureCategoryKey;
    popularity?: 'high' | 'medium' | 'low';
    isNew?: boolean;
    comingSoon?: boolean;
    saleReady?: boolean;
}

function toHubProcedure(p: Procedure): HubProcedure {
    return {
        slug: p.slug,
        simulateSlug: p.simulateSlug,
        shortName: p.shortName,
        description: p.description,
        category: p.category,
        popularity: p.popularity,
        isNew: p.isNew,
        comingSoon: p.comingSoon,
        saleReady: p.saleReady,
    };
}

export default function SimulateHub({ procedures }: { procedures?: HubProcedure[] } = {}) {
    const t = useTranslations("Simulate");
    const tCats = useTranslations("procedureCategories");
    const [activeCategory, setActiveCategory] = useState<ProcedureCategoryKey | "all">("all");
    const [query, setQuery] = useState("");
    const chipsScrollerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollArrows = useCallback(() => {
        const el = chipsScrollerRef.current;
        if (!el) return;
        const { scrollLeft, scrollWidth, clientWidth } = el;
        setCanScrollLeft(scrollLeft > 4);
        setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    }, []);

    useEffect(() => {
        updateScrollArrows();
        const el = chipsScrollerRef.current;
        if (!el) return;
        const ro = new ResizeObserver(updateScrollArrows);
        ro.observe(el);
        return () => ro.disconnect();
    }, [updateScrollArrows, query]);

    const scrollChipsBy = (delta: number) => {
        chipsScrollerRef.current?.scrollBy({ left: delta, behavior: "smooth" });
    };

    // Localized list from the server page, or the catalogue as a floor.
    const allProcedures = procedures ?? PROCEDURES.map(toHubProcedure);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const q = query.trim().toLowerCase();
    const searched = q
        ? allProcedures.filter(
            (p) =>
                p.shortName.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q),
        )
        : allProcedures;

    const filtered = activeCategory === "all"
        ? searched
        : searched.filter((p) => p.category === activeCategory);

    const grouped = activeCategory === "all"
        ? VISIBLE_CATEGORIES.map((cat) => ({
            ...cat,
            procedures: searched.filter((p) => p.category === cat.key),
        })).filter((group) => group.procedures.length > 0)
        : null;

    const hasResults = filtered.length > 0;

    return (
        <div className="bg-warm min-h-screen font-body pb-24 overflow-x-clip">
            <PageHero
                label={t("heroLabel") || "Simulation Tools"}
                title={
                    <>
                        Preview any procedure,<br className="hidden sm:inline" />{" "}
                        <em className="font-serif not-italic italic text-[var(--brand-green)] inline-block whitespace-nowrap">
                            in seconds.
                        </em>
                    </>
                }
                subtitle={t("heroSubtitle", { count: allProcedures.length }) || `Upload a photo and explore AI visualizations. Choose from ${allProcedures.length} simulators powered by our 468-point facial mesh.`}
            />

            {/* Search */}
            <div className="bg-warm px-5 md:px-12 pb-4">
                <div className="max-w-md mx-auto">
                    <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                        <input
                            type="text"
                            aria-label={t("searchLabel") || "Search simulators..."}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t("searchPlaceholder") || "Search simulators..."}
                            className="w-full min-h-[46px] pl-10 pr-4 py-3 border border-[var(--disabled-bg)] dark:border-white/15 bg-[var(--surface)] rounded-control text-base text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/30 focus:border-[var(--focus-ring)] transition-all shadow-xs"
                        />
                    </div>
                </div>
            </div>

            {/* Category Filter Tabs - single horizontal scrollable row */}
            <div className="bg-warm border-b border-black/5 dark:border-white/10 px-4 sm:px-6 md:px-10 py-3 mb-4">
                <div className="max-w-7xl mx-auto relative flex items-center">
                    {canScrollLeft && (
                        <button
                            type="button"
                            onClick={() => scrollChipsBy(-240)}
                            aria-label="Scroll categories left"
                            className="hidden sm:inline-flex items-center justify-center shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] mr-1 rounded-full bg-[var(--surface)] border border-[var(--disabled-bg)] dark:border-white/15 text-[var(--text)] hover:border-[var(--brand-green)] hover:text-[var(--brand-green)] shadow-xs transition-colors cursor-pointer z-10"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                    )}

                    <div
                        ref={chipsScrollerRef}
                        onScroll={updateScrollArrows}
                        className="w-full overflow-x-auto scrollbar-none py-0.5"
                        role="group"
                        aria-label="Filter procedures by category"
                    >
                        <div className="flex w-max min-w-full items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={(e) => {
                                    setActiveCategory("all");
                                    e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
                                }}
                                aria-label={`Filter by ${t("all") || "All"}${activeCategory === "all" ? " (active)" : ""}`}
                                aria-pressed={activeCategory === "all"}
                                className={`shrink-0 whitespace-nowrap min-h-[44px] px-4 py-2 inline-flex items-center rounded-full text-sm font-semibold transition-all font-body cursor-pointer ${activeCategory === "all"
                                    ? "bg-[var(--brand-green)] text-[var(--on-brand-green)] shadow-xs"
                                    : "bg-[var(--surface)] border border-[var(--disabled-bg)] dark:border-white/10 text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--brand-green)]/50"
                                    }`}
                            >
                                {t("all") || "All"}
                                <span className="ml-1.5 text-[13px] opacity-80">({searched.length})</span>
                            </button>
                            {VISIBLE_CATEGORIES.map((cat) => (
                                <button
                                    type="button"
                                    key={cat.key}
                                    onClick={(e) => {
                                        setActiveCategory(cat.key);
                                        e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
                                    }}
                                    aria-label={`Filter by ${tCats(cat.key) || cat.label}${activeCategory === cat.key ? " (active)" : ""}`}
                                    aria-pressed={activeCategory === cat.key}
                                    className={`shrink-0 whitespace-nowrap min-h-[44px] px-4 py-2 inline-flex items-center rounded-full text-sm font-semibold transition-all font-body cursor-pointer ${activeCategory === cat.key
                                        ? "bg-[var(--brand-green)] text-[var(--on-brand-green)] shadow-xs"
                                        : "bg-[var(--surface)] border border-[var(--disabled-bg)] dark:border-white/10 text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--brand-green)]/50"
                                        }`}
                                >
                                    <span className="mr-1.5">{cat.icon}</span> {tCats(cat.key) || cat.label}
                                    <span className="ml-1.5 text-[13px] opacity-80">
                                        ({searched.filter((p) => p.category === cat.key).length})
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {canScrollRight && (
                        <button
                            type="button"
                            onClick={() => scrollChipsBy(240)}
                            aria-label="Scroll categories right"
                            className="hidden sm:inline-flex items-center justify-center shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] ml-1 rounded-full bg-[var(--surface)] border border-[var(--disabled-bg)] dark:border-white/15 text-[var(--text)] hover:border-[var(--brand-green)] hover:text-[var(--brand-green)] shadow-xs transition-colors cursor-pointer z-10"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            <MarketingSection variant="warm" className="!pt-4" noFade>

                {/* Grid */}
                <div className="max-w-5xl mx-auto">
                    {!hasResults ? (
                        <p className="text-center text-[var(--text-muted)] py-16 font-body" role="status">
                            {t("noResults", { query: query.trim() }) || `No simulators matching "${query.trim()}"`}
                        </p>
                    ) : grouped ? (
                        grouped.map((group) => (
                            <div key={group.key} className="mb-12">
                                <h2 className="text-2xl font-headline text-ink mb-5 flex items-center gap-2">
                                    <span>{group.icon}</span>
                                    {tCats(group.key) || group.label}
                                    <span className="text-sm font-body font-normal text-[var(--text-muted)]">
                                        ({group.procedures.length})
                                    </span>
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                                    {group.procedures.map((proc) => (
                                        <SimulatorCard key={proc.slug} procedure={proc} />
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                            {filtered.map((proc) => (
                                <SimulatorCard key={proc.slug} procedure={proc} />
                            ))}
                        </div>
                    )}
                </div>
            </MarketingSection>

            {/* Bottom clinical notice overlay */}
            <ClinicalDisclaimer />

            <style>{`
                @keyframes simulator-card-enter {
                    from { opacity: 0; transform: translateY(16px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .simulator-card-enter {
                    animation: simulator-card-enter 250ms ease-out both;
                }
                @media (prefers-reduced-motion: reduce) {
                    .simulator-card-enter { animation: none !important; }
                }
                .simulator-card-cv {
                    content-visibility: auto;
                    contain-intrinsic-size: auto 232px;
                }
            `}</style>
        </div>
    );
}

function SimulatorCard({
    procedure,
}: {
    procedure: HubProcedure;
}) {
    const t = useTranslations("Simulate");
    const colors = CATEGORY_COLORS[procedure.category] || { pill: "bg-[var(--surface-2)]", border: "hover:border-[var(--brand-green)]/40" };
    const isComingSoon = procedure.comingSoon;
    const isWorkInProgress = procedure.saleReady === false;

    const cardBody = (
        <>
            <div className="flex items-start justify-between mb-4">
                <ProcedureIcon slug={procedure.slug} size={40} category={procedure.category} />
                <div className="flex items-center gap-2">
                    {procedure.popularity === 'high' && !isComingSoon && (
                        <span className="px-2.5 py-0.5 text-[13px] font-semibold rounded-full bg-[var(--surface-2)] text-[var(--brand-green)] border border-[var(--brand-green)]/25 font-body">
                            Popular
                        </span>
                    )}
                    {procedure.isNew && (
                        <span className="px-2.5 py-0.5 text-[13px] font-semibold rounded-full bg-[var(--brand-green)]/10 text-[var(--brand-green)] border border-[var(--brand-green)]/25 font-body">
                            New
                        </span>
                    )}
                    {isComingSoon && (
                        <span className="px-2.5 py-0.5 text-[13px] font-semibold rounded-full bg-[var(--surface-2)] text-[var(--text-muted)] border border-[var(--disabled-bg)] dark:border-white/10 font-body">
                            {t("comingSoon") || "Coming Soon"}
                        </span>
                    )}
                    {isWorkInProgress && !isComingSoon && (
                        <span
                            title={t("workInProgressTitle") || "Work in Progress"}
                            className="px-2.5 py-0.5 text-[13px] font-semibold rounded-full bg-[var(--surface-2)] text-[var(--text-muted)] border border-[var(--disabled-bg)] dark:border-white/10 font-body cursor-help"
                        >
                            {t("workInProgress") || "Preview"}
                        </span>
                    )}
                </div>
            </div>

            <h3 className={`text-lg font-medium mb-2 transition-colors font-headline ${isComingSoon ? "text-[var(--text-muted)]" : "text-[var(--text)] group-hover/card:text-[var(--brand-green)]"
                }`}>
                {procedure.shortName} {t("simulator") || "Simulator"}
            </h3>

            <p className="text-base text-[var(--text-muted)] leading-relaxed line-clamp-2 font-body">
                {procedure.description}
            </p>

            <div className="flex items-center justify-between mt-auto pt-4">
                <span className={`inline-flex items-center gap-1.5 text-base font-semibold transition-all font-body ${isComingSoon
                    ? "text-[var(--text-muted)]"
                    : isWorkInProgress
                        ? "text-[var(--text-muted)] group-hover/card:gap-2.5"
                        : "text-[var(--action-link)] group-hover/card:underline underline-offset-4 group-hover/card:gap-2.5"
                    }`}>
                    {isComingSoon
                        ? (t("comingSoonLabel") || "Coming Soon")
                        : isWorkInProgress
                            ? (t("workInProgressCta") || "Preview only")
                            : "Try"}{" "}
                    {!isComingSoon && <ArrowRight className="w-4 h-4" />}
                </span>
            </div>
        </>
    );

    if (isComingSoon) {
        return (
            <div
                aria-disabled="true"
                title={t("comingSoonTitle") || "Coming Soon"}
                className="simulator-card-enter simulator-card-cv bg-[var(--surface)]/60 rounded-card border border-[var(--disabled-bg)] dark:border-white/10 p-6 opacity-70 h-full cursor-not-allowed flex flex-col"
            >
                {cardBody}
            </div>
        );
    }

    return (
        <Link
            href={`/simulate/${procedure.simulateSlug}`}
            aria-label={
                isWorkInProgress
                    ? `${procedure.shortName} ${t("simulator") || "Simulator"}: ${t("workInProgress") || "Work in Progress"}`
                    : `${procedure.shortName} ${t("simulator") || "Simulator"}`
            }
            className={`simulator-card-enter simulator-card-cv group/card relative bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/10 p-6 hover:shadow-lg hover:shadow-brand-green/5 dark:hover:shadow-brand-green/10 hover:-translate-y-1 transition-all duration-200 h-full min-h-[160px] flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${colors.border}`}
        >
            {cardBody}
        </Link>
    );
}

