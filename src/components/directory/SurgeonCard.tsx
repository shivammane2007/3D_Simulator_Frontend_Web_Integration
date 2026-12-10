"use client";

import { motion } from "framer-motion";
import { ShieldCheck, MapPin, ArrowRight, Phone, MessageCircle, Globe, Star } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useTranslations } from "@/i18n/messages";
import { trackEvent } from "@/lib/analytics";
import Image from "next/image";

export interface SurgeonCardData {
    id: string;
    slug: string | null;
    name: string;
    clinicName?: string | null;
    city?: string | null;
    country?: string | null;
    countryCode?: string | null;
    avatarUrl?: string | null;
    verified: boolean;
    tier: string;
    procedureSlugs: string[];
    profileCompletePct: number;
    bio?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    phone?: string | null;
    whatsapp?: string | null;
    bookingUrl?: string | null;
    websiteUrl?: string | null;
    foundingPartner?: boolean | null;
    foundingPartnerCohort?: number | null;
    _count?: { achievements: number };
}

/** Map SurgeonTier enum values to human-readable labels. */
const TIER_LABELS: Record<string, string> = {
    starter: "Starter",
    pro: "Pro",
    clinic: "Clinic",
};

function getCountryFlag(countryCode?: string | null): string {
    if (!countryCode || countryCode.length !== 2) return "";
    const codePoints = countryCode
        .toUpperCase()
        .split("")
        .map((c) => 127397 + c.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
}

function getInitials(name: string): string {
    return name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

export function SurgeonCard({ surgeon, index }: { surgeon: SurgeonCardData; index: number }) {
    const t = useTranslations("Directory");

    return (
        <motion.div
            className="bg-[var(--surface)] border border-slate-200 dark:border-white/10 rounded-card overflow-hidden hover:border-[var(--brand-green)]/50 hover:shadow-md transition-all"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: index * 0.07, ease: "easeOut" }}
        >
            <div className="p-6">
                {/* Header */}
                <div className="flex items-start gap-3 mb-4">
                    {surgeon.avatarUrl ? (
                        <div className="relative w-12 h-12 rounded-min overflow-hidden shrink-0">
                            <Image
                                src={surgeon.avatarUrl}
                                alt={surgeon.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                            />
                        </div>
                    ) : (
                        <div className="w-12 h-12 rounded-min bg-[var(--surface-2)] border border-[var(--brand-green)]/25 flex items-center justify-center text-[var(--brand-green)] font-semibold text-sm shrink-0">
                            {getInitials(surgeon.name)}
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-lg font-normal text-[var(--text)] font-headline truncate">
                                {surgeon.name}
                            </h3>
                            {surgeon.verified && (
                                <ShieldCheck className="w-4 h-4 text-[var(--brand-green)] shrink-0" aria-label={t("verified")} />
                            )}
                            {surgeon.foundingPartner && (
                                <span
                                    className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--brand-green)] border border-[var(--brand-green)]/25"
                                    aria-label="Founding Partner"
                                    title={surgeon.foundingPartnerCohort != null ? `Founding Partner #${surgeon.foundingPartnerCohort}` : "Founding Partner"}
                                >
                                    <Star className="w-2.5 h-2.5" />
                                    Founding
                                </span>
                            )}
                            {TIER_LABELS[surgeon.tier] && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--text-muted)] border border-slate-200 dark:border-white/10">
                                    {TIER_LABELS[surgeon.tier]}
                                </span>
                            )}
                        </div>
                        {surgeon.clinicName && (
                            <p className="text-xs text-[var(--text-muted)] font-body truncate mt-0.5">
                                {surgeon.clinicName}
                            </p>
                        )}
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-body mt-1">
                            {(surgeon.city || surgeon.country) && (
                                <span className="inline-flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {[surgeon.city, surgeon.country].filter(Boolean).join(", ")}
                                    {getCountryFlag(surgeon.countryCode)}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bio snippet */}
                {surgeon.bio && (
                    <p className="text-xs text-[var(--text-muted)] font-body line-clamp-2 mb-4 leading-relaxed">
                        {surgeon.bio}
                    </p>
                )}

                {/* Procedures */}
                {surgeon.procedureSlugs && surgeon.procedureSlugs.length > 0 && (
                    <div className="mb-4">
                        <div className="flex flex-wrap gap-1.5">
                            {surgeon.procedureSlugs.slice(0, 4).map((slug) => (
                                <span
                                    key={slug}
                                    className="text-[11px] font-medium text-[var(--text-muted)] bg-warm border border-slate-200 dark:border-white/10 px-2.5 py-1 rounded-min font-body capitalize"
                                >
                                    {slug.replace(/-/g, " ")}
                                </span>
                            ))}
                            {surgeon.procedureSlugs.length > 4 && (
                                <span className="text-[11px] font-medium text-[var(--text-muted)] bg-warm border border-slate-200 dark:border-white/10 px-2.5 py-1 rounded-min font-body">
                                    +{surgeon.procedureSlugs.length - 4}
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-black/10 dark:border-white/10">
                    {surgeon.slug ? (
                        <Link
                            href={`/directory/${surgeon.slug}`}
                            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-4 bg-warm hover:bg-[var(--surface-2)] text-[var(--action-link)] text-sm font-semibold rounded-min border border-[var(--disabled-bg)] dark:border-white/10 transition-colors"
                            onClick={() => trackEvent("surgeon_profile_clicked", { surgeon_id: surgeon.id, surgeon_city: surgeon.city || "" })}
                        >
                            {t("viewProfile")}
                            <ArrowRight className="w-4 h-4 text-[var(--action-link)]" />
                        </Link>
                    ) : surgeon.websiteUrl ? (
                        <a
                            href={surgeon.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-4 bg-warm hover:bg-[var(--surface-2)] text-[var(--action-link)] text-sm font-semibold rounded-min border border-[var(--disabled-bg)] dark:border-white/10 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Globe className="w-4 h-4 text-[var(--action-link)]" />
                            {t("visitWebsite")}
                        </a>
                    ) : (
                        <span className="flex-1 min-h-[44px] flex items-center justify-center py-2.5 px-4 text-[13px] text-[var(--text-muted)] border border-dashed border-black/15 dark:border-white/15 rounded-min cursor-default">
                            {t("profileComingSoon")}
                        </span>
                    )}

                    {surgeon.phone && (
                        <a
                            href={`tel:${surgeon.phone}`}
                            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-[var(--action-link)] hover:bg-[var(--surface-2)] border border-[var(--disabled-bg)] dark:border-white/10 rounded-min transition-colors"
                            aria-label="Call clinic"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Phone className="w-4 h-4" />
                        </a>
                    )}
                    {surgeon.whatsapp && (
                        <a
                            href={`https://wa.me/${surgeon.whatsapp.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-[var(--action-link)] hover:bg-[var(--surface-2)] border border-[var(--disabled-bg)] dark:border-white/10 rounded-min transition-colors"
                            aria-label="WhatsApp"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <MessageCircle className="w-4 h-4" />
                        </a>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

export default SurgeonCard;

