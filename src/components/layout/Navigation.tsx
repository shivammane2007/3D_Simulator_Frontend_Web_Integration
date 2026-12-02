'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, Search, ArrowRight, Globe, Check, User, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { routes } from '@/config/routes';
import { mainNav, type NavDropdown } from '@/data/navigation';
import { getStoredUser, signOutClient, UserSession } from '@/lib/auth-client';

import { useLanguage, languages } from '@/context/LanguageContext';

function isDropdown(item: (typeof mainNav)[0]): item is NavDropdown & { isDropdown: true } {
  return 'isDropdown' in item && item.isDropdown === true;
}

export default function Navigation() {
  const { language, setLanguage, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSectionOpen, setMobileSectionOpen] = useState<string | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [user, setUser] = useState<UserSession | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const langContainerRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  // Sync authentication state across tabs & events
  useEffect(() => {
    const syncUser = () => {
      setUser(getStoredUser());
    };
    syncUser();
    window.addEventListener('fl_auth_changed', syncUser);
    return () => window.removeEventListener('fl_auth_changed', syncUser);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 16);

      if (currentScrollY <= 20) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY.current && currentScrollY - lastScrollY.current > 5) {
        // Scrolling down -> hide navbar
        setVisible(false);
      } else if (currentScrollY < lastScrollY.current && lastScrollY.current - currentScrollY > 5) {
        // Scrolling up -> show navbar
        setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!visible) {
      setActiveDropdown(null);
      setLangOpen(false);
      setUserMenuOpen(false);
    }
  }, [visible]);

  useEffect(() => {
    setMobileOpen(false);
    setMobileSectionOpen(null);
    setActiveDropdown(null);
    setLangOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  // Click outside to close dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navContainerRef.current && !navContainerRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
      if (langContainerRef.current && !langContainerRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveDropdown(null);
        setLangOpen(false);
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleDropdown = (label: string) => {
    setActiveDropdown(activeDropdown === label ? null : label);
  };

  const handleSignOut = () => {
    signOutClient();
    setUser(null);
    setUserMenuOpen(false);
    window.location.href = routes.login;
  };

  // Hide floating marketing navbar on patient portal routes
  if (pathname === '/patient' || pathname?.startsWith('/patient')) {
    return null;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-5 focus:py-2.5 focus:bg-[#141413] focus:text-[#F3F0EE] focus:rounded-[20px] focus:text-xs focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Floating Nav Pill Container */}
      <motion.header
        initial={{ y: 0 }}
        animate={{ y: visible && !mobileOpen ? 0 : -120 }}
        transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
        className="fixed top-3 sm:top-4 md:top-6 inset-x-0 z-50 pointer-events-none flex justify-center px-3 sm:px-4 w-full max-w-full overflow-x-clip"
      >
        {/* Mobile & Tablet Unified Pill Header (< lg) — strictly mobile/tablet only */}
        <div className="flex lg:hidden w-full max-w-2xl min-w-0 items-center justify-between gap-2 pointer-events-auto bg-white/95 backdrop-blur-md rounded-full border border-black/5 shadow-level-1 pl-3.5 pr-1.5 py-1 transition-all duration-200">
          <Link
            href={routes.home}
            aria-label="Faceify Labs homepage"
            onClick={() => setMobileOpen(false)}
            className="flex items-center group shrink-0 min-h-[44px]"
          >
            <img
              src="/logo-light.svg"
              alt="Faceify Labs Logo"
              className="h-10 sm:h-11 w-auto max-w-[120px] transition-transform group-hover:scale-105"
            />
          </Link>

          <button
            type="button"
            className="min-w-[44px] min-h-[44px] px-3.5 flex items-center justify-center gap-2 rounded-full bg-[#F3F0EE] hover:bg-[#EBE7E3] text-[#141413] text-xs font-semibold transition-colors cursor-pointer shrink-0"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label="Open menu"
          >
            <Menu className="w-4 h-4" />
            <span>{t('Menu')}</span>
          </button>
        </div>

        {/* Desktop 3-Column Layout (lg+) — untouched desktop experience */}
        <div className="hidden lg:grid w-full max-w-6xl min-w-0 grid-cols-[1fr_auto_1fr] items-center">
          {/* Logo Mark (Outside Left) */}
          <div className="flex justify-start min-w-0">
            <Link
              href={routes.home}
              aria-label="Faceify Labs homepage"
              className="flex items-center gap-2 group shrink-0 pointer-events-auto pl-4 min-h-[44px]"
            >
              <img src="/logo-light.svg" alt="Faceify Labs Logo" className="h-[76px] w-auto transition-transform group-hover:scale-105" />
            </Link>
          </div>

          <nav
            ref={navContainerRef}
            className={cn(
              'pointer-events-auto shrink-0 bg-white/95 backdrop-blur-md rounded-full border border-black/5 shadow-level-1 transition-all duration-200 px-5 py-1.5 flex items-center gap-4',
              scrolled && 'shadow-level-2 bg-white'
            )}
            aria-label="Main navigation"
          >

            {/* Desktop Center Links */}
            <div className="flex items-center gap-1">
              {mainNav.map((item) => {
                if (isDropdown(item)) {
                  const isOpen = activeDropdown === item.label;
                  return (
                    <div
                      key={item.label}
                      className="relative"
                      onMouseEnter={() => setActiveDropdown(item.label)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      <button
                        onClick={() => toggleDropdown(item.label)}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full text-sm font-medium tracking-[-0.01em] text-[#141413] hover:text-[#CF4500] hover:bg-[#F3F0EE] transition-all cursor-pointer',
                          isOpen && 'bg-[#F3F0EE] text-[#141413]'
                        )}
                        aria-expanded={isOpen}
                        aria-haspopup="menu"
                      >
                        <span>{t(item.label)}</span>
                        <ChevronDown
                          className={cn('w-3.5 h-3.5 transition-transform duration-200 text-[#696969]', isOpen && 'rotate-180 text-[#141413]')}
                        />
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.98 }}
                            transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
                            className={cn(
                              'absolute top-full mt-2.5 min-w-[200px] w-52 bg-white rounded-[20px] shadow-level-2 border border-black/5 p-2 space-y-0.5 z-50',
                              item.label === 'For Surgeons' ? 'left-0' : 'right-0'
                            )}
                            role="menu"
                          >
                            {item.items.map((subItem) => (
                              <Link
                                key={subItem.label + subItem.href}
                                href={subItem.href}
                                onClick={() => setActiveDropdown(null)}
                                role="menuitem"
                                className={cn(
                                  'flex items-center px-4 min-h-[44px] py-2.5 rounded-[14px] text-sm font-medium text-[#141413] hover:text-[#CF4500] hover:bg-[#F3F0EE] transition-colors',
                                  pathname === subItem.href && 'bg-[#F3F0EE] text-[#CF4500] font-semibold'
                                )}
                              >
                                {t(subItem.label)}
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center px-3 py-2 min-h-[44px] rounded-full text-sm font-medium tracking-[-0.01em] text-[#141413] hover:text-[#CF4500] hover:bg-[#F3F0EE] transition-all',
                      pathname === item.href && 'text-[#141413] bg-[#F3F0EE] font-semibold'
                    )}
                  >
                    {t(item.label)}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Desktop Right CTA (Outside Right) */}
          <div className="hidden lg:flex items-center justify-end gap-3 pointer-events-auto pr-2 sm:pr-4">
            {/* Language Selector Dropdown */}
            <div className="relative" ref={langContainerRef}>
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                aria-expanded={langOpen}
                aria-haspopup="listbox"
                aria-label="Select language"
                className={cn(
                  'flex items-center gap-1.5 px-3.5 min-h-[44px] py-2 rounded-full bg-white/95 backdrop-blur-md hover:bg-white text-xs font-bold text-[#141413] border border-black/5 shadow-level-1 transition-all cursor-pointer',
                  langOpen && 'ring-1 ring-black/10'
                )}
              >
                <Globe className="w-3.5 h-3.5 text-[#141413]" />
                <span className="tracking-wide">{language}</span>
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
                    className="absolute top-full right-0 mt-2.5 w-40 bg-white rounded-[24px] shadow-level-2 border border-black/5 p-2 space-y-0.5 z-50"
                    role="listbox"
                  >
                    {languages.map((lang) => {
                      const isSelected = language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            setLanguage(lang.code);
                            setLangOpen(false);
                          }}
                          role="option"
                          aria-selected={isSelected}
                          className={cn(
                            'w-full flex items-center justify-between px-3.5 py-2 rounded-[16px] text-xs transition-colors cursor-pointer text-left',
                            isSelected
                              ? 'bg-[#F3F0EE] font-bold text-[#141413]'
                              : 'text-[#141413] hover:bg-[#F3F0EE]'
                          )}
                        >
                          <span className={cn(isSelected ? 'font-bold' : 'font-medium')}>{lang.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#141413]" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {user ? (
              /* Logged In: Avatar with Dropdown matching Screenshots */
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 px-1.5 min-w-[44px] min-h-[44px] rounded-full hover:opacity-90 transition-opacity cursor-pointer"
                  aria-label="Account menu"
                  aria-expanded={userMenuOpen}
                >
                  <div className="w-8 h-8 rounded-full bg-[#2D5548] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                  </div>
                  <ChevronDown className={cn("w-3 h-3 text-slate-500 transition-transform duration-200", userMenuOpen && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
                      className="absolute top-full right-0 mt-2.5 w-60 bg-white rounded-2xl shadow-level-2 border border-black/10 p-3 z-50 text-left"
                      role="menu"
                    >
                      {/* User Info Header */}
                      <div className="pb-3 border-b border-slate-100">
                        <p className="text-sm font-bold text-ink truncate">
                          {user.name || 'Shivam Mane'}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {user.email || 'shivammane2007@gmail.com'}
                        </p>
                      </div>

                      {/* Menu Items */}
                      <div className="pt-2 space-y-1">
                        <Link
                          href="/patient/dashboard"
                          onClick={() => setUserMenuOpen(false)}
                          role="menuitem"
                          className="flex items-center gap-2.5 px-2.5 min-h-[44px] py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-ink transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          <span>Dashboard</span>
                        </Link>

                        <Link
                          href="/patient/settings"
                          onClick={() => setUserMenuOpen(false)}
                          role="menuitem"
                          className="flex items-center gap-2.5 px-2.5 min-h-[44px] py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-ink transition-colors"
                        >
                          <Settings className="w-4 h-4 text-slate-500" />
                          <span>Settings</span>
                        </Link>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-2.5 min-h-[44px] py-2 rounded-xl text-xs font-semibold text-[#CF4500] hover:bg-orange-50 transition-colors cursor-pointer text-left"
                        >
                          <LogOut className="w-4 h-4 text-[#CF4500]" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              /* Logged Out: Sign In & Try Your Face */
              <>
                <Link
                  href={routes.login}
                  className="text-xs font-medium text-[#141413] hover:text-[#CF4500] transition-colors px-3 min-h-[44px] inline-flex items-center"
                >
                  {t('Sign In')}
                </Link>
                <Link
                  href={routes.simulate}
                  className="px-5 min-h-[44px] py-2.5 bg-[#141413] text-[#F3F0EE] border-[1.5px] border-[#141413] hover:bg-[#262627] text-xs font-medium rounded-[20px] shadow-sm transition-all inline-flex items-center gap-1.5"
                >
                  <span>{t('Try Your Face')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.header>

      {/* Mobile & Tablet Complete Navigation Menu (< lg only) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            data-lenis-prevent
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            className="fixed inset-0 z-[60] w-full h-[100dvh] bg-[#FCFBFA] flex flex-col overflow-hidden lg:hidden"
            aria-modal="true"
            role="dialog"
            aria-label="Navigation menu"
          >
            {/* Opaque Sticky Top Bar — prevents scrolled content colliding with logo */}
            <div className="shrink-0 bg-[#FCFBFA]/95 backdrop-blur-md border-b border-black/5 px-4 py-3 flex items-center justify-between gap-3">
              <Link
                href={routes.home}
                aria-label="Faceify Labs homepage"
                onClick={() => {
                  setMobileOpen(false);
                  setMobileSectionOpen(null);
                }}
                className="flex items-center min-h-[44px] pl-1"
              >
                <img src="/logo-light.svg" alt="Faceify Labs Logo" className="h-10 w-auto" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#F3F0EE] hover:bg-[#EBE7E3] text-[#141413] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Clean Scrollable Accordion Navigation matching mobile layout */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-8">
              <div className="max-w-lg mx-auto w-full flex flex-col">
                {/* Main Nav Items in exact order */}
                <div className="flex flex-col gap-0.5">
                  {mainNav.map((item) => {
                    if (isDropdown(item)) {
                      const isExpanded = mobileSectionOpen === item.label;
                      return (
                        <div key={item.label} className="flex flex-col">
                          <button
                            type="button"
                            onClick={() =>
                              setMobileSectionOpen(isExpanded ? null : item.label)
                            }
                            aria-expanded={isExpanded}
                            className={cn(
                              'w-full min-h-[48px] px-4 py-3 rounded-xl flex items-center justify-between text-[15px] font-medium transition-colors cursor-pointer text-left',
                              isExpanded
                                ? 'bg-[#F3F0EE] text-[#141413]'
                                : 'text-[#141413] hover:bg-[#F3F0EE]/60'
                            )}
                          >
                            <span>{t(item.label)}</span>
                            <ChevronDown
                              className={cn(
                                'w-4 h-4 text-[#696969] transition-transform duration-200 shrink-0',
                                isExpanded && 'rotate-180 text-[#141413]'
                              )}
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="flex flex-col py-1 pl-4">
                                  {item.items.map((sub) => {
                                    const isActive = pathname === sub.href;
                                    return (
                                      <Link
                                        key={sub.href}
                                        href={sub.href}
                                        onClick={() => {
                                          setMobileOpen(false);
                                          setMobileSectionOpen(null);
                                        }}
                                        className={cn(
                                          'min-h-[44px] px-4 py-2.5 rounded-xl flex items-center text-[15px] transition-colors',
                                          isActive
                                            ? 'text-[#CF4500] font-semibold bg-[#FDEEE7]/60'
                                            : 'text-[#555555] hover:text-[#141413] hover:bg-[#F3F0EE]/40'
                                        )}
                                      >
                                        {t(sub.label)}
                                      </Link>
                                    );
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    }

                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          setMobileOpen(false);
                          setMobileSectionOpen(null);
                        }}
                        className={cn(
                          'w-full min-h-[48px] px-4 py-3 rounded-xl flex items-center text-[15px] font-medium transition-colors',
                          isActive
                            ? 'text-[#CF4500] font-semibold bg-[#FDEEE7]/60'
                            : 'text-[#141413] hover:bg-[#F3F0EE]/60'
                        )}
                      >
                        {t(item.label)}
                      </Link>
                    );
                  })}
                </div>

                {/* Hairline Divider */}
                <div className="border-t border-black/10 my-3" />

                {/* Expandable Language Selector Row */}
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileSectionOpen(
                        mobileSectionOpen === '__lang__' ? null : '__lang__'
                      )
                    }
                    aria-expanded={mobileSectionOpen === '__lang__'}
                    className={cn(
                      'w-full min-h-[48px] px-4 py-3 rounded-xl flex items-center justify-between text-[15px] font-medium transition-colors cursor-pointer text-left',
                      mobileSectionOpen === '__lang__'
                        ? 'bg-[#F3F0EE] text-[#141413]'
                        : 'text-[#141413] hover:bg-[#F3F0EE]/60'
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Globe className="w-4 h-4 text-[#555555]" />
                      <span>
                        {languages.find((l) => l.code === language)?.name || 'English'}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-[#696969] transition-transform duration-200 shrink-0',
                        mobileSectionOpen === '__lang__' && 'rotate-180 text-[#141413]'
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {mobileSectionOpen === '__lang__' && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col py-1 pl-4">
                          {languages.map((lang) => {
                            const isSelected = language === lang.code;
                            return (
                              <button
                                key={lang.code}
                                type="button"
                                onClick={() => {
                                  setLanguage(lang.code);
                                  setMobileSectionOpen(null);
                                }}
                                className={cn(
                                  'w-full min-h-[44px] px-4 py-2.5 rounded-xl flex items-center justify-between text-[15px] transition-colors cursor-pointer text-left',
                                  isSelected
                                    ? 'text-[#CF4500] font-semibold bg-[#FDEEE7]/60'
                                    : 'text-[#555555] hover:text-[#141413] hover:bg-[#F3F0EE]/40'
                                )}
                              >
                                <span>{lang.name}</span>
                                {isSelected && <Check className="w-4 h-4 text-[#CF4500]" />}
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Stacked Full-Width CTAs */}
                <div className="mt-4 flex flex-col gap-3">
                  {user ? (
                    <>
                      <div className="px-4 py-3 bg-[#F3F0EE] rounded-xl flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#2D5548] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#141413] truncate">
                            {user.name || 'Shivam Mane'}
                          </p>
                          <p className="text-xs text-[#555555] truncate">
                            {user.email || 'shivammane2007@gmail.com'}
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/patient/dashboard"
                        onClick={() => setMobileOpen(false)}
                        className="w-full min-h-[48px] bg-[#CF4500] hover:bg-[#B53D00] text-white font-semibold rounded-xl text-[15px] flex items-center justify-center gap-2 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>
                      <Link
                        href="/patient/settings"
                        onClick={() => setMobileOpen(false)}
                        className="w-full min-h-[48px] bg-white text-[#141413] border border-black/15 font-medium rounded-xl text-[15px] flex items-center justify-center gap-2"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Settings</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full min-h-[48px] bg-white text-[#CF4500] border border-black/15 font-medium rounded-xl text-[15px] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href={routes.login}
                        onClick={() => setMobileOpen(false)}
                        className="w-full min-h-[48px] bg-white text-[#141413] border border-black/15 hover:bg-[#F3F0EE] font-medium rounded-xl text-[15px] flex items-center justify-center transition-colors"
                      >
                        {t('Sign In')}
                      </Link>
                      <Link
                        href={routes.simulate}
                        onClick={() => setMobileOpen(false)}
                        className="w-full min-h-[48px] bg-[#CF4500] hover:bg-[#B53D00] text-white font-semibold rounded-xl text-[15px] flex items-center justify-center shadow-xs transition-colors"
                      >
                        {t('Try Your Face')}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer for floating top header */}
      <div className="h-20 md:h-24" aria-hidden="true" />
    </>
  );
}
