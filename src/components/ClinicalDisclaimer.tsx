"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "@/i18n/messages";
import { usePathname } from "next/navigation";

const emptySubscribe = () => () => {};

const DISMISS_KEY = "faceify-clinical-disclaimer-dismissed";

export default function ClinicalDisclaimer() {
    const t = useTranslations("ClinicalDisclaimer");
    const pathname = usePathname();
    const barRef = useRef<HTMLDivElement>(null);

    const isIndividualSimulatorPage = /\/simulate\/[^/]/.test(pathname || "");

    const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
    const [isVisible, setIsVisible] = useState(() => {
        if (typeof window === "undefined") return false;
        return !sessionStorage.getItem(DISMISS_KEY);
    });

    const [expanded, setExpanded] = useState(false);
    const showing = !isIndividualSimulatorPage && isVisible && mounted;

    if (!showing) return null;

    return createPortal(
        <AnimatePresence>
            <motion.div
                ref={barRef}
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="fixed bottom-0 left-0 right-0 z-50 w-full max-w-full overflow-x-clip bg-[var(--dark-surface)]/95 backdrop-blur-md border-t border-white/15 px-3 py-1.5 sm:p-3 shadow-2xl"
            >
                <div className="container mx-auto px-1 sm:px-4 flex items-center justify-between gap-2 sm:gap-4">
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                        className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 min-h-[44px] sm:min-h-0 text-left sm:cursor-default"
                    >
                        <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--dark-brand-green)] shrink-0" aria-hidden="true" />
                        <p className={`text-[11px] sm:text-xs text-[var(--dark-text)] font-mono leading-tight min-w-0 ${expanded ? "" : "truncate sm:whitespace-normal"}`}>
                            <strong className="text-[var(--dark-brand-green)] uppercase">{t("noticeLabel") || "CLINICAL NOTICE"}:</strong>{" "}
                            {t("noticeBody") || "For Patient Consultation Purposes Only. Not a Medical Device. The anatomical mesh provided by Faceify Labs is for illustrative consultation visualisation and does not replace in person clinical examination by a qualified surgeon."}
                        </p>
                    </button>
                    <button
                        type="button"
                        onClick={() => { sessionStorage.setItem(DISMISS_KEY, "1"); setIsVisible(false); }}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--dark-text-muted)] hover:text-white transition-colors shrink-0 cursor-pointer"
                        aria-label={t("dismiss") || "Dismiss"}
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
}

