"use client";

import { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "@/i18n/messages";
import { Stethoscope, LayoutGrid, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { DirectoryFilters } from "./DirectoryFilters";
import { SurgeonCard, SurgeonCardData } from "./SurgeonCard";
import { PROCEDURES } from "@/data/procedures";
import { trackEvent } from "@/lib/analytics";
import { GlassButton } from "@/components/ui/GlassButton";

// Dynamically load the map component
const SurgeonLocator = dynamic(() => import("@/components/SurgeonLocator"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[500px] bg-slate-100 dark:bg-[var(--surface-2)] rounded-subcard animate-pulse flex items-center justify-center text-[var(--text-muted)] text-sm">
            Loading map…
        </div>
    ),
});

interface DirectoryClientProps {
    initialSurgeons: SurgeonCardData[];
    initialTotal: number;
    cities: string[];
    countries: string[];
}

const ALL_SPECIALTIES = PROCEDURES.map((p) => p.slug);

type ViewMode = "list" | "map";

function DirectoryClientInner({
    initialSurgeons,
    initialTotal,
    cities,
    countries,
}: DirectoryClientProps) {
    const t = useTranslations("Directory");
    const router = useRouter();
    const searchParams = useSearchParams();

    const [allSurgeons, setAllSurgeons] = useState<SurgeonCardData[]>(initialSurgeons);
    const [viewMode, setViewMode] = useState<ViewMode>("list");

    // Track directory page view once on mount
    useEffect(() => {
        trackEvent("directory_viewed");
    }, []);

    // Pre-select specialty from ?procedure= URL param
    useEffect(() => {
        const procedureParam = searchParams.get("procedure");
        const specialtyParam = searchParams.get("specialty");
        if (procedureParam && !specialtyParam) {
            const params = new URLSearchParams(searchParams.toString());
            params.set("specialty", procedureParam);
            params.delete("procedure");
            router.replace(`?${params.toString()}`);
        }
    }, [router, searchParams]);

    // Client-side filtering over surgeons list
    const filteredSurgeons = useMemo(() => {
        const q = searchParams.get("q")?.toLowerCase();
        const city = searchParams.get("city")?.toLowerCase();
        const country = searchParams.get("country")?.toLowerCase();
        const specialty = searchParams.get("specialty")?.toLowerCase();
        const tier = searchParams.get("tier")?.toLowerCase();

        return allSurgeons.filter((s) => {
            if (q) {
                const matchesName = s.name.toLowerCase().includes(q);
                const matchesClinic = s.clinicName?.toLowerCase().includes(q) ?? false;
                const matchesBio = s.bio?.toLowerCase().includes(q) ?? false;
                if (!matchesName && !matchesClinic && !matchesBio) return false;
            }
            if (city && s.city && !s.city.toLowerCase().includes(city)) return false;
            if (country && s.country && !s.country.toLowerCase().includes(country)) return false;
            if (specialty && !s.procedureSlugs?.some((p) => p.toLowerCase().includes(specialty))) return false;
            if (tier && s.tier.toLowerCase() !== tier) return false;
            return true;
        });
    }, [allSurgeons, searchParams]);

    const uniqueCountries = useMemo(() => {
        return new Set(filteredSurgeons.map((s) => s.country).filter(Boolean));
    }, [filteredSurgeons]);

    return (
        <div>
            {/* Filters row + view toggle */}
            <div className="flex flex-col gap-3 mb-6">
                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
                    {/* Filters take up available space */}
                    <div className="flex-1 w-full">
                        <DirectoryFilters
                            cities={cities}
                            countries={countries}
                            specialties={ALL_SPECIALTIES}
                        />
                    </div>

                    {/* View toggle */}
                    <div className="flex items-center gap-1 p-1 bg-[var(--surface)] border border-slate-200 dark:border-white/10 rounded-full shrink-0 self-start lg:self-auto shadow-sm">
                        <GlassButton
                            type="button"
                            variant="surface"
                            size="sm"
                            active={viewMode === "list"}
                            onClick={() => setViewMode("list")}
                            aria-label="List view"
                            className={`px-3.5 py-1.5 text-xs font-semibold font-body ${
                                viewMode !== "list" ? "text-[var(--text-muted)] hover:text-[var(--text)]" : ""
                            }`}
                        >
                            <LayoutGrid className="w-3.5 h-3.5" />
                            List
                        </GlassButton>
                        <GlassButton
                            type="button"
                            variant="surface"
                            size="sm"
                            active={viewMode === "map"}
                            onClick={() => setViewMode("map")}
                            aria-label="Map view"
                            className={`px-3.5 py-1.5 text-xs font-semibold font-body ${
                                viewMode !== "map" ? "text-[var(--text-muted)] hover:text-[var(--text)]" : ""
                            }`}
                        >
                            <MapPin className="w-3.5 h-3.5" />
                            Map
                        </GlassButton>
                    </div>
                </div>
            </div>

            {/* Count */}
            <div className="flex items-center gap-2 mb-6">
                <Stethoscope className="w-4 h-4 text-[var(--brand-green)]" />
                <p className="text-sm text-[var(--text-muted)] font-body">
                    {t("surgeonsCount", {
                        count: filteredSurgeons.length,
                        countries: uniqueCountries.size || 0,
                    }) || `${filteredSurgeons.length} surgeons across ${uniqueCountries.size || 0} countries`}
                </p>
            </div>

            {/* Map View */}
            {viewMode === "map" && (
                <SurgeonLocator surgeons={filteredSurgeons} />
            )}

            {/* List View */}
            {viewMode === "list" && (
                <>
                    {filteredSurgeons.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-5 max-w-5xl mx-auto">
                            {filteredSurgeons.map((surgeon, i) => (
                                <SurgeonCard key={surgeon.id} surgeon={surgeon} index={i} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 max-w-md mx-auto">
                            <div className="w-16 h-16 rounded-full bg-[var(--surface-2)] flex items-center justify-center mx-auto mb-4">
                                <Users className="w-7 h-7 text-[var(--brand-green)]" />
                            </div>
                            <h3 className="text-xl font-serif text-[var(--text)] mb-2">Directory launching soon</h3>
                            <p className="text-sm text-[var(--text-muted)] mb-6 leading-relaxed font-body">
                                We are onboarding verified surgeons and clinics. Check back soon or join as a provider.
                            </p>
                            <GlassButton asChild variant="prominent" size="sm" className="px-6 py-2.5 text-sm">
                                <Link href="/for-surgeons">
                                    Join as a Surgeon
                                </Link>
                            </GlassButton>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export function DirectoryClient(props: DirectoryClientProps) {
    return (
        <Suspense fallback={<div className="py-16 text-center text-[var(--text-muted)]">Loading...</div>}>
            <DirectoryClientInner {...props} />
        </Suspense>
    );
}

export default DirectoryClient;

