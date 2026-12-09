'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { PROCEDURES, PROCEDURE_CATEGORIES, getProcedureCounts, type ProcedureCategoryKey } from '@/data/procedures';
import { CONSULT_ONLY_SLUGS } from '@/lib/simulator-redirects';
import { useLanguage } from '@/context/LanguageContext';

const COUNTS = getProcedureCounts();
const HALF = Math.ceil(PROCEDURE_CATEGORIES.length / 2);
const COLUMNS = [PROCEDURE_CATEGORIES.slice(0, HALF), PROCEDURE_CATEGORIES.slice(HALF)];

const CATEGORY_DISPLAY_NAMES: Record<ProcedureCategoryKey, string> = {
  surgical: 'Surgical',
  'non-surgical': 'Non-Surgical',
  injectable: 'Injectable',
  dental: 'Dental',
  'body-contouring': 'Body Contouring',
  'hair-restoration': 'Hair Restoration',
};

type Status = 'live' | 'consult' | 'soon';

function statusOf(procedure: (typeof PROCEDURES)[number]): Status {
  if (CONSULT_ONLY_SLUGS.includes(procedure.slug)) return 'consult';
  if (procedure.comingSoon) return 'soon';
  return 'live';
}

const STATUS_RANK: Record<Status, number> = { live: 0, consult: 1, soon: 2 };

export default function ProcedureExplorer() {
  const { t } = useLanguage();
  const [openKey, setOpenKey] = useState<string>('');

  const statusLabel: Record<Status, string> = {
    live: t('Simulator'),
    consult: t('Consult guide'),
    soon: t('In development'),
  };

  return (
    <section className="bg-[var(--background)] py-20 md:py-28 border-t border-black/5 dark:border-white/10 relative">
      <div className="container-master">
        {/* Header matching Screenshot 1 */}
        <div className="max-w-2xl">
          <h2 className="text-balance text-3xl sm:text-4xl md:text-5xl font-normal text-[var(--text)] tracking-tight leading-[1.15]">
            {COUNTS.live} {t('simulators you can use today.')}
          </h2>
          <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-[var(--text-muted)] font-normal">
            {COUNTS.total} {t('procedures across')} {COUNTS.categories} {t('categories. Choose a category to see what is live and what is in development.')}
          </p>
        </div>

        {/* Two-Column Category Accordion List */}
        <div className="mt-10 md:mt-14 grid items-start md:grid-cols-2 md:gap-x-12">
          {COLUMNS.map((column, columnIndex) => (
            <ul
              key={columnIndex}
              className={`border-black/5 dark:border-white/10 ${columnIndex === 0 ? 'md:border-b' : 'border-b'}`}
            >
              {column.map((category) => {
                const isOpen = openKey === category.key;
                const bucket = COUNTS.byCategory[category.key];
                const panelId = `catalogue-${category.key}`;
                const items = PROCEDURES.filter((procedure) => procedure.category === category.key).sort(
                  (a, b) => STATUS_RANK[statusOf(a)] - STATUS_RANK[statusOf(b)] || a.order - b.order
                );
                const categoryName = t(CATEGORY_DISPLAY_NAMES[category.key] || category.label);

                return (
                  <li key={category.key} className="border-t border-black/10 dark:border-white/10">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenKey(isOpen ? '' : category.key)}
                      className="flex min-h-14 w-full items-center justify-between gap-4 py-4 md:py-5 text-left transition-colors group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <span className="font-serif text-xl sm:text-2xl font-normal text-[var(--text)] group-hover:text-[var(--brand-green)] transition-colors">
                        {categoryName}
                      </span>
                      <span className="flex items-center gap-4">
                        <span className="font-serif text-base sm:text-lg text-[var(--text-muted)] tabular-nums">
                          {bucket.live}/{bucket.total}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[var(--brand-green)] motion-safe:transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
                            }`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    {/* Collapsible procedures list */}
                    {isOpen && (
                      <ul id={panelId} className="pb-4 space-y-0.5">
                        {items.map((procedure) => {
                          const status = statusOf(procedure);
                          const isLive = status === 'live';
                          const href = isLive
                            ? `/simulate/${procedure.simulateSlug || procedure.slug}`
                            : `/procedures/${procedure.slug}`;

                          return (
                            <li
                              key={procedure.slug}
                              className="flex items-center justify-between gap-3 py-0.5 border-t border-black/[0.04] dark:border-white/[0.06]"
                            >
                              <Link
                                href={href}
                                className="inline-flex min-h-[44px] py-2 items-center text-base font-medium text-[var(--text)] underline decoration-black/15 dark:decoration-white/20 underline-offset-4 hover:decoration-[var(--action-link)] hover:text-[var(--action-link)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                              >
                                {t(procedure.shortName)}
                              </Link>
                              <span
                                className={`shrink-0 text-[13px] font-semibold uppercase tracking-wider ${isLive ? 'text-[var(--brand-green)]' : 'text-[var(--text-muted)]'
                                  }`}
                              >
                                {statusLabel[status]}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>

        {/* Footer Link */}
        <div className="mt-8 md:mt-10">
          <Link
            href="/procedures"
            className="min-h-[44px] inline-flex items-center gap-2 text-base font-semibold text-[var(--action-link)] hover:underline underline-offset-4 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2"
          >
            <span>{t('See all procedures')}</span>
            <ArrowRight className="w-4 h-4 text-[var(--action-link)] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
