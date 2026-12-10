'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  User,
  Sparkles,
  BookOpen,
  MapPin,
  Calendar,
  FileImage,
  Settings,
  Menu,
  Plus,
  ChevronRight,
  CreditCard,
  LogOut,
} from 'lucide-react';
import { routes } from '@/config/routes';
import {
  DEFAULT_PATIENT_USER,
  getStoredUser,
  signOutClient,
  type UserSession,
} from '@/lib/auth-client';
import { cn } from '@/lib/utils';

export interface PortalNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SIDEBAR_ITEMS: PortalNavItem[] = [
  { label: 'Dashboard', href: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', href: '/patient/profile', icon: User },
  { label: 'Simulate', href: routes.simulate, icon: Sparkles },
  { label: 'Procedure Guides', href: routes.procedures, icon: BookOpen },
  { label: 'Find a Specialist', href: routes.directory, icon: MapPin },
  { label: 'My Consultation', href: '/patient/consultation', icon: Calendar },
  { label: 'My Results', href: '/patient/results', icon: FileImage },
  { label: 'Settings', href: '/patient/settings', icon: Settings },
];

const SLIDE_STEPS = [
  0, 0.16, 0.367, 0.545, 0.681, 0.775, 0.847, 0.897, 0.93, 0.955, 0.971, 0.982,
  0.99, 0.994, 0.997, 0.999, 1,
];

function isRouteActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  if (href === '/patient/dashboard') return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`) || pathname.startsWith(href);
}

function useSlidingPill(activeHref: string | undefined) {
  const navRef = useRef<HTMLElement>(null);
  const prevTopRef = useRef<number | null>(null);

  const measureTop = () => {
    const navEl = navRef.current;
    const pill = navEl?.querySelector<HTMLElement>('[data-pilula]');
    if (!navEl || !pill) return null;
    return pill.getBoundingClientRect().top - navEl.getBoundingClientRect().top;
  };

  useLayoutEffect(() => {
    const navEl = navRef.current;
    const pill = navEl?.querySelector<HTMLElement>('[data-pilula]');
    const fromTop = prevTopRef.current;
    const toTop = measureTop();
    prevTopRef.current = toTop;

    if (
      !pill ||
      fromTop == null ||
      toTop == null ||
      Math.abs(fromTop - toTop) < 1 ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    pill.animate(
      SLIDE_STEPS.map((p) => ({
        transform: `translateY(${(fromTop - toTop) * (1 - p)}px)`,
      })),
      (SLIDE_STEPS.length - 1) * (1000 / 60)
    );
  }, [activeHref]);

  const rememberPosition = () => {
    const pos = measureTop();
    if (pos != null) prevTopRef.current = pos;
  };

  return [navRef, rememberPosition] as const;
}

export function PatientSidebarContent({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  isDrawer = false,
}: {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  isDrawer?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserSession>(DEFAULT_PATIENT_USER);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    const syncUser = () => {
      const stored = getStoredUser();
      if (stored) setUser(stored);
    };
    syncUser();
    window.addEventListener('fl_auth_changed', syncUser);
    return () => window.removeEventListener('fl_auth_changed', syncUser);
  }, []);

  useEffect(() => {
    if (!pendingHref) return;
    const reset = window.setTimeout(() => setPendingHref(null), 5000);
    return () => window.clearTimeout(reset);
  }, [pendingHref]);

  const activeItem = SIDEBAR_ITEMS.find((item) =>
    isRouteActive(item.href, pendingHref ?? pathname)
  );
  const [navRef, rememberPosition] = useSlidingPill(activeItem?.href);

  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : 'P';

  const handleSignOut = () => {
    signOutClient();
    onNavigate?.();
    router.push('/login');
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header Row (Hidden in mobile drawer since PortalSlideOver supplies its own title bar) */}
      {!isDrawer && (
        <div
          className={cn(
            'mb-3 flex items-center justify-between gap-2 pl-1',
            collapsed && 'flex-col gap-2.5 pl-0'
          )}
        >
          <Link
            href={routes.home}
            aria-label="Faceify Labs Homepage"
            className="flex shrink-0 items-center min-h-[44px]"
          >
            {collapsed ? (
              <img
                src="/icon.png"
                alt="Faceify Labs"
                className="size-9 rounded-min object-contain shrink-0"
              />
            ) : (
              <>
                <img
                  src="/logo-light.svg"
                  alt="Faceify Labs"
                  className="h-12 w-auto object-contain dark:hidden shrink-0"
                />
                <img
                  src="/logo-dark.svg"
                  alt="Faceify Labs"
                  className="hidden dark:block h-12 w-auto object-contain shrink-0"
                />
              </>
            )}
          </Link>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar menu' : 'Collapse sidebar menu'}
              title={collapsed ? 'Expand sidebar menu' : 'Collapse sidebar menu'}
              className="portal-raised grid size-9 shrink-0 place-items-center rounded-full text-[var(--text)] transition-transform active:scale-95 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Compact Patient Space Card */}
      <Link
        href="/patient/profile"
        onClick={onNavigate}
        title={user.name || 'Patient Portal'}
        className={cn(
          'flex min-h-[50px] items-center gap-2.5 rounded-subcard border border-black/8 dark:border-white/10 bg-[var(--surface)]/75 p-2 transition-colors hover:bg-[var(--surface)] whitespace-nowrap overflow-hidden',
          collapsed && 'justify-center border-transparent bg-transparent p-0 hover:bg-transparent'
        )}
      >
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-min border border-black/8 dark:border-white/10 bg-[var(--surface-2)] font-headline text-base font-medium text-[var(--brand-green)]"
        >
          {userInitial}
        </span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-xs font-semibold text-[var(--text)]">
                Patient Portal
              </strong>
              <span className="block truncate text-[11px] text-[var(--text-muted)]">
                {user.city ? `${user.city} · Private` : 'On-device session'}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
          </>
        )}
      </Link>

      {/* Primary Action Pill CTA (Violet) */}
      <Link
        href={routes.simulate}
        onClick={onNavigate}
        title="Try a Simulation"
        className={cn(
          'mt-3 flex min-h-[44px] h-11 shrink-0 items-center gap-2.5 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white px-4 text-sm font-semibold whitespace-nowrap transition-colors shadow-sm overflow-hidden',
          collapsed && 'justify-center px-0'
        )}
      >
        <Plus className="w-4 h-4 shrink-0" />
        {!collapsed && <span>Try a Simulation</span>}
      </Link>

      {/* Navigation List */}
      <div className="-mx-2 mt-3 min-h-0 flex-1 overflow-y-auto px-2 pt-0.5 pb-3 scrollbar-hide">
        <nav ref={navRef} aria-label="Patient Portal Navigation" className="grid grid-cols-1 gap-0.5">
          <p
            className={cn(
              'px-2.5 pb-1 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--text-muted)]',
              collapsed && 'sr-only'
            )}
          >
            PORTAL
          </p>

          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href, pendingHref ?? pathname);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  rememberPosition();
                  setPendingHref(item.href);
                  onNavigate?.();
                }}
                className={cn(
                  'portal-nav-item flex min-h-[44px] items-center gap-2.5 rounded-control pr-2 pl-1 text-sm whitespace-nowrap',
                  collapsed && 'justify-center px-0',
                  active
                    ? 'font-semibold text-[var(--text)]'
                    : 'font-medium text-[var(--text-muted)] hover:text-[var(--text)]'
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'relative isolate grid size-8 shrink-0 place-items-center',
                    active && 'text-[var(--on-brand-green)]'
                  )}
                >
                  {active && (
                    <span
                      data-pilula
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--brand-green)] shadow-xs"
                    />
                  )}
                  <Icon className="w-4 h-4 shrink-0" />
                </span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sticky Credits & User Footer */}
      <div className="mt-auto grid grid-cols-1 gap-2.5 pt-2.5 border-t border-black/8 dark:border-white/10">
        <Link
          href="/day-pass"
          onClick={onNavigate}
          title="Simulation Credits — 0 credits"
          className={cn(
            'portal-raised flex min-h-[54px] items-center gap-3 rounded-subcard px-3 py-2 transition-all',
            collapsed && 'justify-center px-0'
          )}
        >
          <CreditCard className="w-4 h-4 shrink-0 text-[var(--brand-green)]" />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <strong className="block text-sm leading-5 font-semibold text-[var(--text)] tabular-nums">
                  0 credits
                </strong>
                <span className="block text-[11px] text-[var(--text-muted)]">Get credits</span>
              </span>
              <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
            </>
          )}
        </Link>

        <div
          className={cn(
            'flex items-center gap-2.5 px-1',
            collapsed && 'flex-col gap-2 px-0'
          )}
        >
          <Link
            href="/patient/profile"
            onClick={onNavigate}
            className="w-8 h-8 rounded-full bg-[var(--brand-green)] text-[var(--on-brand-green)] flex items-center justify-center font-semibold text-xs shrink-0"
            title="View Profile"
          >
            {userInitial}
          </Link>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[var(--text)]">
                {user.name || 'Demo Patient'}
              </p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                Patient account
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="min-w-[40px] min-h-[40px] grid place-items-center rounded-full text-[var(--text-muted)] hover:text-[var(--action-link)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PatientSidebar() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('fl_portal_menu');
      if (saved === 'collapsed') {
        document.documentElement.dataset.portalMenu = 'collapsed';
        window.requestAnimationFrame(() => setCollapsed(true));
      }
    } catch {
      // Non-fatal
    }
  }, []);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.dataset.portalMenu = 'collapsed';
      } else {
        delete document.documentElement.dataset.portalMenu;
      }
      try {
        localStorage.setItem('fl_portal_menu', next ? 'collapsed' : 'expanded');
      } catch {
        // Non-fatal
      }
      return next;
    });
  };

  return (
    <aside className="portal-rail hidden lg:fixed lg:inset-y-[32px] lg:left-[32px] lg:z-40 lg:flex w-[var(--portal-sidebar)] flex-col rounded-card px-3.5 pt-4 pb-3.5 overflow-hidden transition-[width] duration-200 ease-[var(--portal-ease)] will-change-[width]">
      <PatientSidebarContent
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
      />
    </aside>
  );
}
