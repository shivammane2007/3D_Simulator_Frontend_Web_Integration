'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Sparkles,
  Ticket,
  ImageIcon,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Eye,
  Syringe,
  Gem,
  Layers,
  Heart,
  CalendarCheck,
  MessageSquare,
  ScanFace,
  BookOpen,
  MapPin,
  Info,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import {
  getStoredUser,
  UserSession,
  DEFAULT_PATIENT_USER,
} from '@/lib/auth-client';
import { routes } from '@/config/routes';
import {
  PortalCountUp,
  PortalPageHeader,
  PortalRingMeter,
  PortalSheet,
} from '@/components/patient/PortalPrimitives';
import { PortalSculpture } from '@/components/patient/PortalSculpture';

const QUICK_SIMULATE = [
  { name: 'Rhinoplasty', slug: 'rhinoplasty', icon: Sparkles },
  { name: 'Blepharoplasty', slug: 'blepharoplasty', icon: Eye },
  { name: 'Fillers', slug: 'dermal-fillers', icon: Syringe },
  { name: 'Chin', slug: 'chin-augmentation', icon: Gem },
  { name: 'Thread Lift', slug: 'thread-lift', icon: Layers },
  { name: 'Lip Lift', slug: 'lip-lift', icon: Heart },
];

const QUICK_ACTIONS = [
  {
    title: 'Try a simulation',
    desc: 'Preview any cosmetic procedure on your own photo, free and private',
    href: routes.simulate,
    cta: 'Open simulator',
    icon: ScanFace,
  },
  {
    title: 'Explore procedures',
    desc: 'Learn what each procedure involves, recovery times, and regional costs',
    href: routes.procedures,
    cta: 'Browse procedures',
    icon: BookOpen,
  },
  {
    title: 'Find a specialist',
    desc: 'Browse Faceify-certified clinics near you, filtered by your procedure',
    href: routes.directory,
    cta: 'View directory',
    icon: MapPin,
  },
];

const COUNTRY_TIMEZONE_MAP: Record<string, string> = {
  IN: 'Asia/Kolkata',
  TH: 'Asia/Bangkok',
  SG: 'Asia/Singapore',
  KR: 'Asia/Seoul',
  JP: 'Asia/Tokyo',
};

function resolvePortalTimeZone(country?: string): string {
  const code = country?.trim().toUpperCase();
  if (!code || code === 'IN') {
    return 'Asia/Kolkata';
  }
  if (COUNTRY_TIMEZONE_MAP[code]) {
    return COUNTRY_TIMEZONE_MAP[code];
  }
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

function getTimeAwareGreeting(country?: string): string {
  const timeZone = resolvePortalTimeZone(country);
  let hour = new Date().getHours();

  try {
    const parts = new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone,
    }).formatToParts(Date.now());
    const hourPart = parts.find((p) => p.type === 'hour')?.value;
    if (hourPart != null) {
      hour = Number(hourPart) % 24;
    }
  } catch {
    // Fallback to local hour if timezone resolution fails
  }

  // Indian Standard Time (and regional) day parts:
  // 05:00 - 11:59 -> Good morning
  // 12:00 - 16:59 -> Good afternoon
  // 17:00 - 04:59 -> Good evening
  if (hour < 5) return 'Good evening';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function PatientDashboardPage() {
  const [user, setUser] = useState<UserSession>(DEFAULT_PATIENT_USER);
  const [greeting, setGreeting] = useState<string>(() =>
    getTimeAwareGreeting(DEFAULT_PATIENT_USER.country)
  );
  const [inviteCode, setInviteCode] = useState('');
  const [lookupStatus, setLookupStatus] = useState<string | null>(null);
  const [simCount, setSimCount] = useState(0);

  useEffect(() => {
    const syncState = () => {
      const stored = getStoredUser();
      const activeUser = stored || DEFAULT_PATIENT_USER;
      if (stored) setUser(stored);
      setGreeting(getTimeAwareGreeting(activeUser.country));
      try {
        const sims = localStorage.getItem('faceify_simulations');
        if (sims) {
          const parsed = JSON.parse(sims);
          setSimCount(Array.isArray(parsed) ? parsed.length : 0);
        }
      } catch {
        setSimCount(0);
      }
    };
    const id = window.requestAnimationFrame(syncState);
    window.addEventListener('fl_auth_changed', syncState);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('fl_auth_changed', syncState);
    };
  }, []);

  useEffect(() => {
    const refreshGreeting = () => {
      setGreeting(getTimeAwareGreeting(user.country));
    };

    const intervalId = window.setInterval(refreshGreeting, 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        refreshGreeting();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refreshGreeting);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refreshGreeting);
    };
  }, [user.country]);

  const handleLookupCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setLookupStatus('Searching for simulations associated with this code…');
    setTimeout(() => {
      setLookupStatus(
        'No active surgeon consults found for this code. Please verify with your clinic.'
      );
    }, 800);
  };

  const firstName = user.name ? user.name.split(' ')[0] : 'Patient';

  return (
    <div className="portal-stagger grid grid-cols-1 gap-5 pb-12 font-sans">
      {/* Header Greeting (Topo-style) */}
      <PortalPageHeader
        eyebrow="PATIENT PORTAL"
        title={`${greeting}, ${firstName}`}
        subtitle="Your personal space to explore, simulate, and plan your cosmetic journey."
        className="mb-1"
        actions={
          <Link
            href="/patient/consultation"
            className="portal-raised min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--brand-green)] transition-all hover:-translate-y-0.5 whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Book Consultation</span>
          </Link>
        }
      />

      {/* Row 1: Bento Hero Pair (Glass Sculpture Vitrine + Credits & Invite Stack) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Left: Interactive Glass Sculpture Vitrine */}
        <div className="portal-glass-clear relative flex min-h-[345px] flex-col justify-between overflow-hidden rounded-card p-5 sm:p-6">
          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-black/8 dark:border-white/15 bg-[var(--surface)]/80 backdrop-blur-md px-3.5 py-1.5 text-[12px] font-semibold text-[var(--brand-green)]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Ready to simulate? Upload a photo and preview your results.</span>
            </span>
          </div>

          <PortalSculpture className="!absolute top-2 left-1/2 size-[268px] -translate-x-1/2 sm:size-[292px]" />

          <div className="relative z-10 mt-auto flex flex-wrap items-end justify-between gap-3 pt-44">
            <Link
              href={routes.simulate}
              className="portal-raised flex min-h-[48px] items-center gap-3 rounded-full pl-5 pr-2 text-sm font-semibold text-[var(--text)] whitespace-nowrap transition-transform hover:-translate-y-0.5"
            >
              <span>Try a Simulation</span>
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-full bg-[var(--action)] text-white"
              >
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href="/day-pass"
              className="flex min-h-[60px] items-center gap-3 rounded-subcard bg-[var(--brand-panel)] hover:bg-[var(--green-hover)] text-white px-3.5 py-2 shadow-sm transition-all hover:-translate-y-0.5"
            >
              <span className="max-[420px]:hidden">
                <PortalRingMeter
                  label="Simulation credits balance"
                  value={0}
                  max={5}
                  className="text-white"
                />
              </span>
              <span className="pr-1">
                <span className="block text-[11px] font-medium text-white/80">
                  Credits
                </span>
                <strong className="block text-base leading-tight font-semibold tracking-tight text-white">
                  No credits yet
                </strong>
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-white/90" />
            </Link>
          </div>
        </div>

        {/* Right: Credits Detail + Surgeon Invite Lookup */}
        <div className="grid grid-cols-1 gap-4">
          {/* Card 1: Simulation Credits */}
          <PortalSheet className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[12px] font-bold text-[var(--brand-green)] uppercase tracking-[0.1em] block mb-0.5">
                  SIMULATION CREDITS
                </span>
                <h2 className="text-xl font-normal font-headline text-[var(--text)]">
                  No credits yet
                </h2>
                <p className="text-[15px] text-[var(--text-muted)] font-sans">
                  Credits are valid for 12 months from purchase.
                </p>
              </div>
            </div>

            <Link
              href="/day-pass"
              className="shrink-0 min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              Get credits
            </Link>
          </PortalSheet>

          {/* Card 2: Invite Code from Surgeon */}
          <PortalSheet>
            <div className="flex items-start gap-3.5 mb-3.5">
              <div className="w-11 h-11 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-normal font-headline text-[var(--text)] mb-0.5">
                  Have an invite code from your surgeon?
                </h2>
                <p className="text-[15px] text-[var(--text-muted)] font-sans">
                  Enter the code to view simulations prepared for you.
                </p>
              </div>
            </div>

            <form onSubmit={handleLookupCode} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="000000"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.replace(/\D/g, ''))}
                className="flex-1 min-h-[44px] h-11 px-4 text-base font-mono tracking-wider border border-black/15 dark:border-white/15 rounded-full bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all"
                maxLength={6}
              />
              <button
                type="submit"
                className="min-h-[44px] h-11 px-6 bg-[var(--surface)] text-[var(--brand-green)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap"
              >
                Look up
              </button>
            </form>

            {lookupStatus && (
              <p className="mt-3 text-[13px] text-[var(--text-muted)] flex items-center gap-1.5 font-sans">
                <AlertCircle className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
                <span>{lookupStatus}</span>
              </p>
            )}
          </PortalSheet>
        </div>
      </div>

      {/* Row 2: My Simulations & My Consultations Bento Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Section 1: My Simulations */}
        <PortalSheet className="flex flex-col">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--brand-green)]" />
              <h2 className="text-[13px] font-bold font-sans uppercase tracking-[0.1em] text-[var(--brand-green)]">
                MY SIMULATIONS
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text)] tabular-nums">
                <PortalCountUp value={simCount} /> saved
              </span>
              <Link
                href="/patient/results"
                aria-label="Open My Results"
                className="min-w-[36px] min-h-[36px] grid place-items-center rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-all"
              >
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center text-center py-4">
            <div className="w-12 h-12 rounded-min bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center mb-3">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-normal font-headline text-[var(--text)] mb-1">
              No simulations yet
            </h3>
            <p className="text-[15px] text-[var(--text-muted)] font-sans mb-5 max-w-sm leading-relaxed">
              Your simulation results will appear here after you try a procedure.
            </p>
            <Link
              href={routes.simulate}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-6 py-2.5 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer"
            >
              <span>Try a Simulation</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </PortalSheet>

        {/* Section 2: My Consultations */}
        <PortalSheet className="flex flex-col">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[var(--brand-green)]" />
              <h2 className="text-[13px] font-bold font-sans uppercase tracking-[0.1em] text-[var(--brand-green)]">
                MY CONSULTATIONS
              </h2>
            </div>
            <Link
              href="/patient/consultation"
              aria-label="Open My Consultation"
              className="min-w-[36px] min-h-[36px] grid place-items-center rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-all"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center text-center py-4">
            <div className="w-12 h-12 rounded-min bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-normal font-headline text-[var(--text)] mb-1">
              No consultation requests yet
            </h3>
            <p className="text-[15px] text-[var(--text-muted)] font-sans mb-5 max-w-sm leading-relaxed">
              When you submit a consultation request, it will appear here.
            </p>
            <Link
              href="/patient/consultation"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-6 py-2.5 bg-[var(--surface)] border border-[var(--brand-green)]/40 text-[var(--brand-green)] hover:bg-[var(--surface-2)] text-sm font-semibold rounded-full transition-colors cursor-pointer"
            >
              <span>Start Consultation</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </PortalSheet>
      </div>

      {/* Row 3: Quick Simulate Strip */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-bold font-sans uppercase tracking-[0.1em] text-[var(--brand-green)]">
            QUICK SIMULATE
          </h2>
          <Link
            href={routes.procedures}
            className="min-h-[44px] text-sm text-[var(--action-link)] font-semibold hover:underline transition-colors inline-flex items-center gap-1"
          >
            <span>All procedures</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_SIMULATE.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                href={`/simulate/${item.slug}`}
                className="portal-glass-row min-h-[104px] rounded-subcard p-4 flex flex-col items-center justify-center text-center hover:border-[var(--brand-green)] hover:bg-[var(--surface)] transition-all group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[13px] font-semibold text-[var(--text)] group-hover:text-[var(--brand-green)] transition-colors">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Row 4: What Would You Like To Do? */}
      <div className="space-y-3">
        <h2 className="text-[13px] font-bold font-sans uppercase tracking-[0.1em] text-[var(--brand-green)]">
          WHAT WOULD YOU LIKE TO DO?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                href={action.href}
                className="portal-glass rounded-card p-5 sm:p-6 flex flex-col hover:border-[var(--brand-green)] transition-all group cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <div className="w-10 h-10 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--brand-green)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </div>
                <h3 className="text-xl font-normal font-headline text-[var(--text)] group-hover:text-[var(--brand-green)] transition-colors mb-1.5">
                  {action.title}
                </h3>
                <p className="text-[15px] text-[var(--text-muted)] font-sans leading-relaxed mb-4 flex-1">
                  {action.desc}
                </p>
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--action-link)] group-hover:underline transition-opacity">
                  <span>{action.cta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Row 5: Bottom Privacy Notice */}
      <PortalSheet clear className="flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[var(--brand-green)] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[var(--text)] mb-0.5 font-sans">
            Your simulations stay on your device
          </p>
          <p className="text-[13px] sm:text-sm text-[var(--text-muted)] font-sans leading-relaxed">
            Real-time simulation processing runs in your browser. Your photo is sent off your device only if you turn on the optional AI photoreal preview or choose to save a simulation to your account. Only contact info you voluntarily submit is stored, and only to connect you with your chosen specialist.
          </p>
        </div>
      </PortalSheet>
    </div>
  );
}
