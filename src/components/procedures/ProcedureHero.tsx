"use client";

import { motion } from "framer-motion";
import type { Procedure_Legacy as Procedure } from "@/data/procedures";

interface ProcedureHeroProps {
    procedure: Procedure;
}

export default function ProcedureHero({ procedure }: ProcedureHeroProps) {
    return (
        <section className="relative py-16 md:py-24 overflow-x-clip bg-[var(--background)]">
            <div className="relative container mx-auto px-4">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="max-w-3xl"
                >
                    <p className="text-[var(--brand-green)] text-[13px] font-bold tracking-wider uppercase mb-4">
                        468-Point Facial Mesh
                    </p>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-normal text-[var(--text)] mb-6 leading-tight">
                        {procedure.title}
                    </h1>
                    <p className="text-base sm:text-lg md:text-xl text-[var(--text-muted)] leading-relaxed max-w-2xl">
                        {procedure.description}
                    </p>

                    {/* Landmark tags */}
                    <div className="flex flex-wrap gap-2 mt-8">
                        {procedure.landmarks?.map((lm) => (
                            <span
                                key={lm}
                                className="px-3 py-1.5 bg-[var(--surface-2)] border border-[var(--brand-green)]/25 rounded-compact text-[13px] text-[var(--brand-green)] font-medium"
                            >
                                {lm}
                            </span>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
