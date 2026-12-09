"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  PROCEDURES,
  PROCEDURE_CATEGORIES,
  isProcedureSaleReady,
  type ProcedureCategoryKey,
  type Procedure,
} from "@/data/procedures";
import ProcedureIcon from "@/components/ProcedureIcon";

const CATEGORY_COLORS: Record<ProcedureCategoryKey, { bg: string; text: string }> = {
  surgical: { bg: "bg-[var(--surface-2)]", text: "text-[var(--brand-green)]" },
  "non-surgical": { bg: "bg-[var(--surface-2)]", text: "text-[var(--brand-green)]" },
  injectable: { bg: "bg-[var(--surface-2)]", text: "text-[var(--brand-green)]" },
  dental: { bg: "bg-[var(--surface-2)]", text: "text-[var(--text-muted)]" },
  "body-contouring": { bg: "bg-[var(--surface-2)]", text: "text-[var(--brand-green)]" },
  "hair-restoration": { bg: "bg-[var(--surface-2)]", text: "text-[var(--brand-green)]" },
};

const CATEGORY_LABELS: Record<ProcedureCategoryKey, string> = {
  surgical: "Surgical",
  "non-surgical": "Non-Surgical",
  injectable: "Injectable",
  dental: "Dental",
  "body-contouring": "Body Contouring",
  "hair-restoration": "Hair Restoration",
};

function ProcedureCard({ procedure }: { procedure: Procedure }) {
  const colors = CATEGORY_COLORS[procedure.category] || CATEGORY_COLORS.surgical;
  const isDemoOnly = !isProcedureSaleReady(procedure.slug);
  const categoryLabel = CATEGORY_LABELS[procedure.category] || procedure.categoryLabel;

  return (
    <Link href={`/procedures/${procedure.slug}`} className="group block h-full">
      <motion.div
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        className="bg-[var(--surface)] rounded-[20px] border border-black/5 dark:border-white/10 p-6 hover:-translate-y-1 hover:shadow-level-2 hover:border-[var(--brand-green)]/40 transition-all duration-300 h-full flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center gap-2 mb-3">
            {/* Preserving exact anatomical icon component untouched */}
            <ProcedureIcon slug={procedure.slug} size={40} />
            {procedure.isNew && (
              <span className="text-[13px] font-semibold bg-[var(--brand-green)] text-[var(--on-brand-green)] px-2.5 py-0.5 rounded-full tracking-wide">
                New
              </span>
            )}
            {isDemoOnly && (
              <span className="text-[13px] font-semibold bg-[var(--surface-2)] text-[var(--text-muted)] px-2.5 py-0.5 rounded-full tracking-wide">
                Demo
              </span>
            )}
          </div>
          <span
            className={`inline-block text-[13px] font-semibold tracking-wide px-3 py-0.5 rounded-full mb-3 ${colors.bg} ${colors.text}`}
          >
            {categoryLabel}
          </span>
          <h3 className="font-headline font-normal text-[var(--text)] text-xl mb-1.5 group-hover:text-[var(--brand-green)] transition-colors">
            {procedure.shortName}
          </h3>
          <p className="text-base text-[var(--text-muted)] leading-relaxed line-clamp-2">
            {procedure.description}
          </p>
        </div>
        <div className="pt-4 mt-auto">
          <span className="inline-flex items-center gap-1.5 text-base font-semibold text-[var(--action-link)] group-hover:underline underline-offset-4">
            <span>View guide</span>
            <ArrowRight className="w-4 h-4 translate-x-0 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </motion.div>
    </Link>
  );
}

export default function ProceduresPage() {
  const [activeCategory, setActiveCategory] = useState<ProcedureCategoryKey | "all">("all");
  const filtered =
    activeCategory === "all"
      ? PROCEDURES
      : PROCEDURES.filter((p) => p.category === activeCategory);

  return (
    <div className="bg-[var(--background)] min-h-screen">
      {/* Hero Header */}
      <section className="pt-14 md:pt-20 pb-10 px-5 md:px-12 text-center">
        <div className="max-w-[780px] mx-auto">
          <h1 className="font-serif text-[clamp(2.5rem,5vw,3.75rem)] font-normal tracking-tight text-[var(--text)] leading-[1.1]">
            <em className="italic font-serif not-italic">85+ procedures.</em> One platform.
          </h1>
          <p className="mt-4 text-base md:text-lg text-[var(--text-muted)] font-normal max-w-[540px] mx-auto leading-relaxed">
            Explore 85+ aesthetic procedures powered by AI simulation.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="pb-24 px-5 md:px-12">
        <div className="max-w-[1140px] mx-auto">
          {/* Category Filter Pills — single scrollable row on phone */}
          <div className="flex flex-nowrap sm:flex-wrap sm:justify-center gap-2 overflow-x-auto scrollbar-none pb-2 mb-10">
            <button
              onClick={() => setActiveCategory("all")}
              className={`shrink-0 whitespace-nowrap min-h-[44px] px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer inline-flex items-center ${
                activeCategory === "all"
                  ? "bg-[var(--brand-green)] text-[var(--on-brand-green)] shadow-level-1"
                  : "bg-[var(--surface)] border border-black/5 dark:border-white/10 text-[var(--text-muted)] hover:text-[var(--text)] hover:border-black/15 dark:hover:border-white/25 shadow-sm"
              }`}
            >
              All <span className="ml-1.5 text-[13px] opacity-80">({PROCEDURES.length})</span>
            </button>
            {PROCEDURE_CATEGORIES.map((cat) => {
              const count = PROCEDURES.filter((p) => p.category === cat.key).length;
              const displayLabel = CATEGORY_LABELS[cat.key] || cat.label;
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`shrink-0 whitespace-nowrap min-h-[44px] px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer inline-flex items-center ${
                    isActive
                      ? "bg-[var(--brand-green)] text-[var(--on-brand-green)] shadow-level-1"
                      : "bg-[var(--surface)] border border-black/5 dark:border-white/10 text-[var(--text-muted)] hover:text-[var(--text)] hover:border-black/15 dark:hover:border-white/25 shadow-sm"
                  }`}
                >
                  {cat.icon} {displayLabel}{" "}
                  <span className={`ml-1.5 text-[13px] ${isActive ? "opacity-80" : "text-[var(--text-muted)]"}`}>({count})</span>
                </button>
              );
            })}
          </div>

          {/* Catalog Grid View */}
          <AnimatePresence mode="wait">
            {activeCategory === "all" ? (
              <motion.div
                key="all"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {PROCEDURE_CATEGORIES.map((cat, idx) => {
                  const catProcedures = PROCEDURES.filter((p) => p.category === cat.key);
                  if (catProcedures.length === 0) return null;
                  const displayLabel = CATEGORY_LABELS[cat.key] || cat.label;
                  return (
                    <div key={cat.key}>
                      {idx > 0 && <hr className="border-black/5 dark:border-white/10 my-10" />}
                      <div className="flex items-center gap-2 mb-6">
                        <span className="text-xl" aria-hidden="true">
                          {cat.icon}
                        </span>
                        <h2 className="font-headline font-normal text-[var(--text)] text-2xl">
                          {displayLabel}
                        </h2>
                        <span className="text-[13px] text-[var(--text-muted)]">
                          ({catProcedures.length})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {catProcedures.map((p) => (
                          <ProcedureCard key={p.slug} procedure={p} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filtered.map((p) => (
                  <ProcedureCard key={p.slug} procedure={p} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
