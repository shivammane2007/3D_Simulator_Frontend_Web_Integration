'use client';

import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ─── Workspace Section Header (Topo equivalent) ─────────────── */

interface PortalPageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function PortalPageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: PortalPageHeaderProps) {
  return (
    <header
      className={cn(
        'mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-5',
        className
      )}
    >
      <div className="min-w-0">
        <p className="mb-2.5 text-[13px] font-bold tracking-[0.12em] uppercase text-[var(--brand-green)]">
          {eyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1] font-normal font-headline tracking-[-0.02em] text-[var(--text)]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 max-w-2xl text-base text-[var(--text-muted)] leading-relaxed font-sans">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>
      )}
    </header>
  );
}

/* ─── Frosted Glass Sheet & Notice ───────────────────────────── */

interface PortalSheetProps extends React.HTMLAttributes<HTMLElement> {
  clear?: boolean;
}

export function PortalSheet({
  clear = false,
  className,
  children,
  ...props
}: PortalSheetProps) {
  return (
    <section
      className={cn(
        'min-w-0 rounded-card p-5 sm:p-6',
        clear ? 'portal-glass-clear' : 'portal-glass',
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}

/* ─── Animated Counter (Sobe equivalent) ─────────────────────── */

export function PortalCountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      !visible ||
      value === 0 ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      const id = window.requestAnimationFrame(() => setDisplayValue(value));
      return () => window.cancelAnimationFrame(id);
    }

    let rafId = 0;
    let startTime = 0;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min(1, (ts - startTime) / 850);
      const eased = 1 - (1 - progress) ** 4;
      setDisplayValue(Math.round(value * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, value]);

  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">{value.toLocaleString()}</span>
      <span aria-hidden>{displayValue.toLocaleString()}</span>
    </span>
  );
}

/* ─── Radial Percentage Ring Meter (Anel equivalent) ─────────── */

export function PortalRingMeter({
  label,
  value,
  max,
  className,
}: {
  label: string;
  value: number;
  max: number;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={`${value} of ${max}`}
      className={cn(
        'relative grid size-11 shrink-0 place-items-center text-[11px] font-semibold tabular-nums',
        className
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 44 44"
        className="absolute inset-0 -rotate-90"
        fill="none"
        strokeWidth="4"
      >
        <circle cx="22" cy="22" r="19" stroke="currentColor" strokeOpacity="0.22" />
        <circle
          cx="22"
          cy="22"
          r="19"
          stroke="currentColor"
          pathLength="100"
          className="portal-risca"
          style={{ strokeDasharray: `${pct} 100` }}
        />
      </svg>
      {pct}%
    </span>
  );
}

/* ─── Slide-Over Drawer / Centered Modal (Radix Dialog) ──────── */

interface PortalSlideOverProps {
  trigger?: ReactNode;
  title: string;
  note?: string;
  side?: 'left' | 'right' | 'center';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeLabel?: string;
  titleClassName?: string;
  children: ReactNode;
}

export function PortalSlideOver({
  trigger,
  title,
  note,
  side = 'right',
  open,
  onOpenChange,
  closeLabel = 'Close panel',
  titleClassName,
  children,
}: PortalSlideOverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const handleOpenChange = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const positionClasses =
    side === 'right'
      ? 'inset-y-3 right-3 w-[calc(100%-1.5rem)] max-w-sm rounded-card'
      : side === 'left'
      ? 'inset-y-3 left-3 w-[calc(100%-1.5rem)] max-w-72 rounded-card'
      : 'inset-x-4 top-[8vh] mx-auto max-h-[84vh] max-w-lg rounded-card';

  const initialVariant =
    side === 'right'
      ? { x: '100%', opacity: 0.96 }
      : side === 'left'
      ? { x: '-100%', opacity: 0.96 }
      : { y: 12, scale: 0.98, opacity: 0 };

  const animateVariant =
    side === 'center'
      ? { y: 0, scale: 1, opacity: 1 }
      : { x: 0, opacity: 1 };

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-0 z-[70] bg-black/35 dark:bg-black/60 backdrop-blur-[6px]"
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              aria-describedby={note ? undefined : undefined}
            >
              <motion.div
                initial={initialVariant}
                animate={animateVariant}
                exit={initialVariant}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
                className={cn(
                  'fixed z-[75] flex flex-col overflow-y-auto bg-[var(--surface)] border border-black/10 dark:border-white/15 p-6 text-[var(--text)] shadow-level-3 focus:outline-none',
                  positionClasses
                )}
              >
                <div className="mb-5 flex items-start justify-between gap-4 shrink-0">
                  <div className="min-w-0">
                    <Dialog.Title
                      className={cn(
                        'text-xl sm:text-2xl font-normal font-headline tracking-tight text-[var(--text)]',
                        titleClassName
                      )}
                    >
                      {title}
                    </Dialog.Title>
                    {note && (
                      <Dialog.Description className="text-[13px] text-[var(--text-muted)] mt-0.5 font-sans">
                        {note}
                      </Dialog.Description>
                    )}
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label={closeLabel}
                      className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 grid place-items-center rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </Dialog.Close>
                </div>
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/* ─── Horizontal Pill Tabs (Radix Tabs) ──────────────────────── */

export interface PortalTabItem {
  value: string;
  label: string;
  content: ReactNode;
}

export function PortalTabs({
  label,
  items,
  defaultValue,
}: {
  label: string;
  items: PortalTabItem[];
  defaultValue?: string;
}) {
  return (
    <Tabs.Root defaultValue={defaultValue ?? items[0]?.value}>
      <Tabs.List
        aria-label={label}
        className="-m-1 mb-6 flex max-w-[calc(100%+0.5rem)] gap-2 overflow-x-auto p-1 scrollbar-hide"
      >
        {items.map((item) => (
          <Tabs.Trigger
            key={item.value}
            value={item.value}
            className="min-h-[44px] shrink-0 inline-flex items-center justify-center rounded-full border border-black/10 dark:border-white/15 bg-[var(--surface-2)]/90 px-5 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] transition-all cursor-pointer data-[state=active]:bg-[var(--brand-green)] data-[state=active]:text-[var(--on-brand-green)] data-[state=active]:border-transparent data-[state=active]:shadow-xs data-[state=active]:font-semibold"
          >
            {item.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {items.map((item) => (
        <Tabs.Content
          key={item.value}
          value={item.value}
          className="focus:outline-none"
        >
          {item.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
