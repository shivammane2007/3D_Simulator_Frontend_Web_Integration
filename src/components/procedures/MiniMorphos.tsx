"use client";

import { motion } from "framer-motion";
import { Link } from "@/i18n/routing";

export default function MiniMorphos({ slug }: { slug?: string }) {
    return (
        <section className="py-16 bg-[var(--surface-2)] border-y border-black/10 dark:border-white/10">
            <div className="container mx-auto px-4 text-center max-w-2xl">
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3 }}
                >
                    <p className="text-[13px] font-bold tracking-wider uppercase text-[var(--brand-green)] mb-3">
                        Try It Now
                    </p>
                    <h2 className="text-2xl md:text-3xl font-headline font-normal text-[var(--text)] mb-4">
                        Preview Results in Real-Time
                    </h2>
                    <p className="text-[var(--text-muted)] text-base leading-relaxed mb-8">
                        Upload a patient photo and explore surgical outcomes with our browser-based simulation engine.
                        No downloads, no uploads. Everything runs locally.
                    </p>
                    <Link
                        href={slug ? `/simulate/${slug}` : "/simulate"}
                        className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold rounded-full transition-colors shadow-sm"
                    >
                        Launch Simulator
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}
