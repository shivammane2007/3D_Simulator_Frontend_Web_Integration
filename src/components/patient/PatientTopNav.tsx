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
  X,
  Sparkles,
  BookOpen,
  MapPin
} from 'lucide-react';
import { routes } from '@/config/routes';
import { getStoredUser, signOutClient, UserSession, DEFAULT_PATIENT_USER } from '@/lib/auth-client';
import { useLanguage, languages } from '@/context/LanguageContext';
import ThemeToggleButton from '@/components/ThemeToggleButton';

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

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    signOutClient();
    router.push('/login');
  };

  const navLinks = [
    { label: 'Dashboard', href: '/patient/dashboard' },
    { label: 'Try Simulators', href: routes.simulate },
    { label: 'Procedure Guides', href: routes.procedures },
    { label: 'Find a Surgeon', href: routes.directory },
  ];

  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : 'P';

  return (
    <header className="sticky top-0 z-50 bg-[var(--surface)]/95 backdrop-blur-md text-[var(--text)] border-b border-[var(--disabled-bg)] dark:border-white/10 select-none">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-3">
        
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6 lg:gap-8 min-w-0">
          <Link 
            href={routes.home} 
            aria-label="Faceify Labs Homepage"
            className="flex items-center shrink-0 min-h-[44px] group transition-transform hover:scale-105"
          >
            <img
              src="/logo-light.svg"
              alt="Faceify Labs"
              className="h-11 sm:h-12 w-auto object-contain dark:hidden"
            />
            <img
              src="/logo-dark.svg"
              alt="Faceify Labs"
              className="hidden dark:block h-11 sm:h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/patient/dashboard' && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`min-h-[44px] inline-flex items-center px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive 
                      ? 'text-[var(--brand-green)] bg-[var(--surface-2)] font-semibold' 
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Theme Toggle, Language & User Avatar */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggleButton className="w-[44px] h-[44px] min-w-[44px] min-h-[44px] bg-[var(--surface-2)] hover:bg-[var(--disabled-bg)] border border-black/5 dark:border-white/10 shadow-none" />
          
          {/* Language Switcher */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen(!langOpen)}
              className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-full bg-[var(--surface-2)] hover:bg-[var(--disabled-bg)] text-[13px] font-semibold text-[var(--text)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
              <span>{language.toUpperCase()}</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-[var(--surface)] border border-[var(--disabled-bg)] dark:border-white/15 rounded-subcard shadow-xl p-1.5 z-50">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLanguage(l.code);
                      setLangOpen(false);
                    }}
                    className={`w-full min-h-[44px] text-left px-3 py-2 rounded-compact text-[13px] transition-colors flex items-center justify-between cursor-pointer ${
                      language === l.code ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)] font-semibold' : 'text-[var(--text)] hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <span>{l.name}</span>
                    <span className="text-[13px] uppercase opacity-75">{l.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Avatar & Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-1.5 px-1.5 rounded-full hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
              aria-label="User profile menu"
            >
              <div className="w-8 h-8 rounded-full bg-[var(--brand-green)] text-[var(--on-brand-green)] flex items-center justify-center font-semibold text-sm shadow-inner">
                {userInitial}
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-[var(--surface)] text-[var(--text)] rounded-card shadow-xl border border-[var(--disabled-bg)] dark:border-white/15 p-3 z-50">
                <div className="pb-3 border-b border-[var(--disabled-bg)] dark:border-white/10">
                  <p className="text-sm font-bold text-[var(--text)] truncate">{user.name || 'Patient Demo'}</p>
                  <p className="text-[13px] text-[var(--text-muted)] truncate mt-0.5">{user.email || 'demo@faceifylabs.com'}</p>
                </div>

                <div className="pt-2 space-y-1">
                  <Link
                    href="/patient/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="min-h-[44px] flex items-center gap-2.5 px-2.5 py-2 rounded-control text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <User className="w-4 h-4 text-[var(--brand-green)]" />
                    <span>Dashboard</span>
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

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text)] hover:bg-[var(--disabled-bg)] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[var(--surface)] border-b border-[var(--disabled-bg)] dark:border-white/10 px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] flex items-center px-3.5 py-2.5 rounded-control text-base text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

