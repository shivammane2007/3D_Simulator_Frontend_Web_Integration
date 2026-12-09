"use client";

import { motion } from "framer-motion";
import type { Procedure_Legacy as Procedure } from "@/data/procedures";

interface PrecisionTableProps {
    procedure: Procedure;
}

export default function PrecisionTable({ procedure }: PrecisionTableProps) {
    return (
        <section className="py-16 bg-[var(--surface-2)] border-y border-black/5 dark:border-white/10">
            <div className="container mx-auto px-4 max-w-4xl">
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3 }}
                >
                    <h2 className="text-3xl md:text-4xl font-normal font-headline text-[var(--text)] mb-8">
                        Recovery &amp; Cost
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Recovery */}
                        <div className="rounded-[24px] bg-[var(--surface)] border border-black/10 dark:border-white/10 p-6 shadow-level-1">
                            <h3 className="text-[13px] font-bold tracking-wider uppercase text-[var(--brand-green)] mb-4">
                                Recovery Timeline
                            </h3>
                            <dl className="space-y-3">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-[var(--text-muted)] text-base">Downtime</dt>
                                    <dd className="text-[var(--text)] text-base font-medium text-right">{procedure.recovery?.downtime ?? "N/A"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-[var(--text-muted)] text-base">Swelling Duration</dt>
                                    <dd className="text-[var(--text)] text-base font-medium text-right">{procedure.recovery?.swelling ?? "N/A"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-[var(--text-muted)] text-base">Pain Level</dt>
                                    <dd className="text-[var(--text)] text-base font-medium text-right">{procedure.recovery?.pain ?? "N/A"}</dd>
                                </div>
                            </dl>
                        </div>

                        {/* Cost */}
                        <div className="rounded-[24px] bg-[var(--surface)] border border-black/10 dark:border-white/10 p-6 shadow-level-1">
                            <h3 className="text-[13px] font-bold tracking-wider uppercase text-[var(--brand-green)] mb-4">
                                Estimated Cost Range
                            </h3>
                            <dl className="space-y-3">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-[var(--text-muted)] text-base">USD</dt>
                                    <dd className="text-[var(--text)] text-base font-medium text-right">{procedure.cost?.usd ?? "N/A"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-[var(--text-muted)] text-base">THB</dt>
                                    <dd className="text-[var(--text)] text-base font-medium text-right">{procedure.cost?.thb ?? "N/A"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-[var(--text-muted)] text-base">KRW</dt>
                                    <dd className="text-[var(--text)] text-base font-medium text-right">{procedure.cost?.krw ?? "N/A"}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
