"use client";

// Bottom-left "Book a Demo" pill on the surgeon-facing marketing routes in ALLOWED_PATHS,
// revealed after 3 s or 150 px of scroll and dismissible for 7 days.

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CalendarDays, X } from "lucide-react";
import { openDemoModal } from "@/lib/analytics";
import { GlassButton } from "@/components/ui/GlassButton";

const DISMISS_KEY = "fl-demo-cta-dismissed-until";
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const REVEAL_AFTER_MS = 1500;
const REVEAL_AFTER_SCROLL_PX = 150;

// Routes where this CTA renders (removed from /pricing per design review #11).
const ALLOWED_PATHS = new Set([
    "/for-surgeons",
    "/for-surgeons/guide",
    "/technology",
    "/our-story",
    "/use-cases",
    "/faq",
    "/blog",
    "/partners",
    "/trust",
    "/gallery",
]);

function stripLocale(path: string): string {
    const m = path.match(/^\/(en|th|ko|pt|ja)(\/.*)?$/);
    if (m) return m[2] ?? "/";
    return path;
}

export default function FloatingDemoCTA() {
    const pathname = usePathname();
    const [revealed, setRevealed] = useState(false);
    const [dismissed, setDismissed] = useState(true);
    const [overFooter, setOverFooter] = useState(false);

    useEffect(() => {
        let dismissedNow = false;
        try {
            const raw = localStorage.getItem(DISMISS_KEY);
            const until = raw ? Number(raw) : 0;
            dismissedNow = Number.isFinite(until) && until > Date.now();
        } catch {
            dismissedNow = false;
        }
        const id = window.setTimeout(() => setDismissed(dismissedNow), 0);
        return () => window.clearTimeout(id);
    }, []);

    useEffect(() => {
        if (dismissed) return;
        const footer = document.querySelector("footer");
        if (!footer || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(
            ([entry]) => setOverFooter(Boolean(entry?.isIntersecting)),
            { threshold: 0.05 },
        );
        observer.observe(footer);
        return () => observer.disconnect();
    }, [dismissed, pathname]);

    useEffect(() => {
        if (dismissed) return;
        let cancelled = false;
        const timer = setTimeout(() => {
            if (!cancelled) setRevealed(true);
        }, REVEAL_AFTER_MS);
        const onScroll = () => {
            if (window.scrollY > REVEAL_AFTER_SCROLL_PX) {
                setRevealed(true);
                window.removeEventListener("scroll", onScroll);
            }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            cancelled = true;
            clearTimeout(timer);
            window.removeEventListener("scroll", onScroll);
        };
    }, [dismissed]);

    const stripped = stripLocale(pathname ?? "/");
    if (!ALLOWED_PATHS.has(stripped)) return null;
    if (dismissed) return null;

    function handleClick() {
        openDemoModal("floating_cta");
    }

    function handleDismiss(e: React.MouseEvent) {
        e.stopPropagation();
        try {
            localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DURATION_MS));
        } catch {
            /* ignore */
        }
        setDismissed(true);
    }

    return (
        <div
            className={`hidden lg:flex items-center gap-2 fixed right-6 bottom-6 z-[55] transition-all duration-500 ${
                revealed && !overFooter ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
            }`}
            role="region"
            aria-label="Book a demo"
        >
            <GlassButton
                type="button"
                variant="prominent"
                size="md"
                onClick={handleClick}
                className="pl-4 pr-5 py-3 text-sm font-bold ring-2 ring-[var(--surface)]/85"
            >
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
                <span>Book a Demo</span>
            </GlassButton>
            <GlassButton
                type="button"
                variant="surface"
                size="icon"
                onClick={handleDismiss}
                aria-label="Dismiss for 7 days"
                title="Dismiss"
                className="w-11 h-11 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
                <X className="w-4 h-4" aria-hidden="true" />
            </GlassButton>
        </div>
    );
}

