'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Search,
  Sparkles,
  BookOpen,
  MapPin,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import { SIDEBAR_ITEMS } from './PatientSidebar';
import { routes } from '@/config/routes';
import { cn } from '@/lib/utils';

interface SearchEntry {
  id: string;
  label: string;
  group: 'Portal Pages' | 'Quick Simulate' | 'Resources';
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SEARCH_ENTRIES: SearchEntry[] = [
  ...SIDEBAR_ITEMS.map((item) => ({
    id: `nav-${item.href}`,
    label: item.label,
    group: 'Portal Pages' as const,
    href: item.href,
    icon: item.icon,
  })),
  {
    id: 'sim-rhinoplasty',
    label: 'Rhinoplasty 3D Simulator',
    group: 'Quick Simulate',
    href: '/simulate/rhinoplasty',
    icon: Sparkles,
  },
  {
    id: 'sim-blepharoplasty',
    label: 'Blepharoplasty 3D Simulator',
    group: 'Quick Simulate',
    href: '/simulate/blepharoplasty',
    icon: Sparkles,
  },
  {
    id: 'sim-fillers',
    label: 'Dermal Fillers Simulator',
    group: 'Quick Simulate',
    href: '/simulate/dermal-fillers',
    icon: Sparkles,
  },
  {
    id: 'sim-chin',
    label: 'Chin Augmentation Simulator',
    group: 'Quick Simulate',
    href: '/simulate/chin-augmentation',
    icon: Sparkles,
  },
  {
    id: 'sim-thread',
    label: 'Thread Lift Simulator',
    group: 'Quick Simulate',
    href: '/simulate/thread-lift',
    icon: Sparkles,
  },
  {
    id: 'sim-lip',
    label: 'Lip Lift Simulator',
    group: 'Quick Simulate',
    href: '/simulate/lip-lift',
    icon: Sparkles,
  },
  {
    id: 'res-credits',
    label: 'Get Simulation Credits',
    group: 'Resources',
    href: '/day-pass',
    icon: CreditCard,
  },
  {
    id: 'res-procedures',
    label: 'Browse All Procedures',
    group: 'Resources',
    href: routes.procedures,
    icon: BookOpen,
  },
  {
    id: 'res-directory',
    label: 'Find a Certified Clinic',
    group: 'Resources',
    href: routes.directory,
    icon: MapPin,
  },
];

export default function PatientSearchModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key?.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_ENTRIES;
    return SEARCH_ENTRIES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  const grouped = useMemo(() => {
    const groups: { title: string; items: SearchEntry[] }[] = [];
    for (const title of ['Portal Pages', 'Quick Simulate', 'Resources'] as const) {
      const items = filtered.filter((item) => item.group === title);
      if (items.length > 0) groups.push({ title, items });
    }
    return groups;
  }, [filtered]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery('');
      setActiveIndex(0);
    }
  };

  const navigateTo = (href: string) => {
    handleOpenChange(false);
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filtered.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex] ?? filtered[0];
      if (target) navigateTo(target.href);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Search portal"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center sm:justify-start gap-2.5 rounded-full px-2.5 sm:px-3.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]/80 transition-colors cursor-pointer sm:w-48"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline truncate">Search portal</span>
          <kbd className="ml-auto hidden sm:inline whitespace-nowrap rounded-min border border-black/8 dark:border-white/10 bg-[var(--surface)]/90 px-1.5 py-0.5 font-sans text-[11px] leading-none tracking-wide text-[var(--text-muted)]">
            ⌘ K
          </kbd>
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/40 dark:bg-black/65 backdrop-blur-sm animate-[portal-fade_140ms]" />
        <Dialog.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed inset-x-4 top-[12vh] z-[75] mx-auto max-w-lg animate-[portal-pop_200ms_var(--portal-ease)] overflow-hidden rounded-card border border-black/10 dark:border-white/15 bg-[var(--surface)] text-[var(--text)] shadow-level-3 focus:outline-none"
        >
          <Dialog.Title className="sr-only">Search patient portal</Dialog.Title>
          <Dialog.Description className="sr-only">
            Jump to portal screens, simulators, or specialist resources.
          </Dialog.Description>

          <div className="flex items-center gap-3 border-b border-black/8 dark:border-white/10 px-4">
            <Search aria-hidden className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder="Search screens, procedures, and tools…"
              className="h-14 flex-1 bg-transparent text-base text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none"
            />
          </div>

          <div className="max-h-[52vh] overflow-y-auto p-2.5">
            {grouped.length === 0 ? (
              <p className="p-4 text-sm text-[var(--text-muted)]">
                Nothing found. Try another keyword.
              </p>
            ) : (
              grouped.map((group) => (
                <div key={group.title} className="mb-3 last:mb-0">
                  <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                    {group.title}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const flatIdx = filtered.findIndex((x) => x.id === item.id);
                      const isSelected = flatIdx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => navigateTo(item.href)}
                          className={cn(
                            'w-full min-h-[44px] flex items-center gap-3 rounded-full px-4 text-sm font-medium transition-colors cursor-pointer text-left',
                            isSelected
                              ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)] font-semibold'
                              : 'text-[var(--text)] hover:bg-[var(--surface-2)]'
                          )}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="flex-1 truncate">{item.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-70 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
