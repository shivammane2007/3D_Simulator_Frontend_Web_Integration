'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Globe,
  ChevronDown,
  User,
  LayoutDashboard,
  Settings,
  LogOut,
  Menu,
} from 'lucide-react';
import {
  getStoredUser,
  signOutClient,
  UserSession,
  DEFAULT_PATIENT_USER,
} from '@/lib/auth-client';
import { useLanguage, languages } from '@/context/LanguageContext';
import ThemeToggleButton from '@/components/ThemeToggleButton';
import PatientNotificationBell from './PatientNotificationBell';
import PatientSearchModal from './PatientSearchModal';
import { PortalSlideOver } from './PortalPrimitives';
import { PatientSidebarContent, SIDEBAR_ITEMS } from './PatientSidebar';

export default function PatientTopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage } = useLanguage();

  const [user, setUser] = useState<UserSession>(DEFAULT_PATIENT_USER);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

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
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSignOut = () => {
    setDropdownOpen(false);
    signOutClient();
    router.push('/login');
  };

  const activeScreen = SIDEBAR_ITEMS.find(
    (item) =>
      item.href !== '/patient/dashboard' &&
      (pathname === item.href || pathname?.startsWith(`${item.href}/`))
  );

  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : 'P';

  return (
    <header className="portal-embacado sticky top-0 z-30 flex h-[var(--portal-header)] items-center gap-2 px-4 sm:px-6 lg:relative lg:z-20 lg:h-[82px] lg:border-b lg:border-[var(--portal-outline)] lg:px-0 lg:before:hidden select-none">
      {/* Left: Mobile Drawer Trigger + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <PortalSlideOver
          side="left"
          title="Faceify Portal"
          note="Navigate your workspace"
          closeLabel="Close navigation drawer"
          open={mobileMenuOpen}
          onOpenChange={setMobileMenuOpen}
          trigger={
            <button
              type="button"
              aria-label="Open navigation menu"
              className="lg:hidden min-w-[44px] min-h-[44px] grid place-items-center rounded-full portal-raised text-[var(--text)] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          }
        >
          <div className="-mx-2 flex-1 min-h-0 flex flex-col">
            <PatientSidebarContent
              isDrawer
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </PortalSlideOver>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2.5 text-[13px] font-medium">
          {activeScreen ? (
            <>
              <Link
                href="/patient/dashboard"
                className="hidden sm:inline text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              >
                Dashboard
              </Link>
              <span aria-hidden className="hidden sm:inline text-[var(--text-muted)]">
                /
              </span>
              <Link
                href={activeScreen.href}
                aria-current="page"
                className="truncate font-semibold text-[var(--text)]"
              >
                {activeScreen.label}
              </Link>
            </>
          ) : (
            <span className="truncate font-semibold text-[var(--text)]">
              Dashboard
            </span>
          )}
        </nav>
      </div>

      {/* Right Utilities Cluster */}
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <PatientSearchModal />

        <ThemeToggleButton className="w-[44px] h-[44px] min-w-[44px] min-h-[44px] portal-raised shadow-none" />

        {/* Language Switcher */}
        <div className="relative" ref={langRef}>
          <button
            type="button"
            onClick={() => setLangOpen((prev) => !prev)}
            aria-label="Change display language"
            aria-expanded={langOpen}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-full portal-raised text-[13px] font-semibold text-[var(--text)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
            <span className="hidden sm:inline">{language.toUpperCase()}</span>
          </button>

          {langOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-[var(--surface)] border border-black/10 dark:border-white/15 rounded-subcard portal-pop p-1.5 z-50">
              {languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setLanguage(l.code);
                    setLangOpen(false);
                  }}
                  className={`w-full min-h-[44px] text-left px-3 py-2 rounded-compact text-[13px] transition-colors flex items-center justify-between cursor-pointer ${
                    language === l.code
                      ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)] font-semibold'
                      : 'text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <span>{l.name}</span>
                  <span className="text-[12px] uppercase opacity-75">{l.code}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Slide-Over Notification Drawer Trigger */}
        <PatientNotificationBell />

        {/* User Avatar & Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-1.5 px-1.5 rounded-full portal-raised transition-all cursor-pointer"
            aria-label="User profile menu"
            aria-expanded={dropdownOpen}
          >
            <div className="w-8 h-8 rounded-full bg-[var(--brand-green)] text-[var(--on-brand-green)] flex items-center justify-center font-semibold text-sm">
              {userInitial}
            </div>
            <ChevronDown
              className={`hidden sm:block w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-[var(--surface)] text-[var(--text)] rounded-card portal-pop border border-black/10 dark:border-white/15 p-3 z-50">
              <div className="pb-3 border-b border-black/8 dark:border-white/10">
                <p className="text-sm font-bold text-[var(--text)] truncate">
                  {user.name || 'Demo Patient'}
                </p>
                <p className="text-[13px] text-[var(--text-muted)] truncate mt-0.5">
                  {user.email || 'demo@faceifylabs.com'}
                </p>
              </div>

              <div className="pt-2 space-y-1">
                <Link
                  href="/patient/dashboard"
                  onClick={() => setDropdownOpen(false)}
                  className="min-h-[44px] flex items-center gap-2.5 px-2.5 py-2 rounded-control text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>Dashboard</span>
                </Link>

                <Link
                  href="/patient/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="min-h-[44px] flex items-center gap-2.5 px-2.5 py-2 rounded-control text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
                >
                  <User className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>My Profile</span>
                </Link>

                <Link
                  href="/patient/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="min-h-[44px] flex items-center gap-2.5 px-2.5 py-2 rounded-control text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
                >
                  <Settings className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>Settings</span>
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full min-h-[44px] flex items-center gap-2.5 px-2.5 py-2 rounded-control text-[13px] font-semibold text-[var(--action-link)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 text-[var(--action-link)]" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
