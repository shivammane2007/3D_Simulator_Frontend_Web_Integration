'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  CreditCard, 
  Sparkles, 
  Ticket, 
  ImageIcon, 
  ArrowRight,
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
  AlertCircle
} from 'lucide-react';
import { getStoredUser, UserSession, DEFAULT_PATIENT_USER } from '@/lib/auth-client';
import { routes } from '@/config/routes';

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

export default function PatientDashboardPage() {
  const [user, setUser] = useState<UserSession>(DEFAULT_PATIENT_USER);
  const [inviteCode, setInviteCode] = useState('');
  const [lookupStatus, setLookupStatus] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) setUser(stored);
  }, []);

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handleLookupCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setLookupStatus('Searching for simulations associated with this code…');
    setTimeout(() => {
      setLookupStatus('No active surgeon consults found for this code. Please verify with your clinic.');
    }, 800);
  };

  const firstName = user.name ? user.name.split(' ')[0] : 'Patient';

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Header Greeting */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-normal font-headline tracking-tight text-[var(--text)] mb-1">
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-base text-[var(--text-muted)] font-sans">
          Your personal space to explore, simulate, and plan your cosmetic journey.
        </p>
      </div>

      {/* Card 1: Simulation Credits */}
      <div className="bg-[var(--surface)] rounded-[24px] border border-[var(--disabled-bg)] dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[var(--brand-green)]/10 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5 text-[var(--brand-green)]" />
          </div>
          <div className="min-w-0">
            <span className="text-[13px] font-bold text-[var(--brand-green)] uppercase tracking-wider block mb-0.5">
              SIMULATION CREDITS
            </span>
            <h2 className="text-xl font-normal font-headline text-[var(--text)]">No credits yet</h2>
            <p className="text-base text-[var(--text-muted)] font-sans">Credits are valid for 12 months from purchase.</p>
          </div>
        </div>

        <Link
          href="/day-pass"
          className="shrink-0 min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap"
        >
          Get credits
        </Link>
      </div>

      {/* Card 2: Ready to simulate? Upload a photo and preview your results */}
      <div className="bg-[var(--brand-tint)] border border-[var(--brand-green)]/25 rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--brand-green)]/15 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[var(--brand-green)]" />
          </div>
          <p className="text-base font-medium text-[var(--text)] font-sans">
            Ready to simulate? Upload a photo and preview your results.
          </p>
        </div>

        <Link
          href={routes.simulate}
          className="shrink-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-6 py-2.5 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Try a Simulation</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      </div>

      {/* Card 3: Invite Code from Surgeon */}
      <div className="bg-[var(--surface)] rounded-[24px] border border-[var(--disabled-bg)] dark:border-white/10 p-5 sm:p-6 shadow-xs">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--brand-green)]/10 flex items-center justify-center shrink-0">
            <Ticket className="w-5 h-5 text-[var(--brand-green)]" />
          </div>
          <div>
            <h2 className="text-lg font-normal font-headline text-[var(--text)] mb-0.5">
              Have an invite code from your surgeon?
            </h2>
            <p className="text-base text-[var(--text-muted)] font-sans">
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
            className="flex-1 min-h-[44px] px-4 py-2.5 text-base font-mono tracking-wider border border-[var(--disabled-bg)] dark:border-white/15 rounded-xl bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all"
            maxLength={6}
          />
          <button
            type="submit"
            className="min-h-[44px] px-6 py-2.5 bg-[var(--surface)] text-[var(--brand-green)] border border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap"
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
      </div>

      {/* Section 1: My Simulations */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 text-[var(--text-muted)]">
          <Clock className="w-4 h-4 text-[var(--brand-green)]" />
          <h2 className="text-[13px] font-bold font-sans uppercase tracking-wider text-[var(--brand-green)]">MY SIMULATIONS</h2>
        </div>

        <div className="bg-[var(--surface)] rounded-[24px] border border-[var(--disabled-bg)] dark:border-white/10 p-8 flex flex-col items-center text-center shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center mb-3">
            <ImageIcon className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-normal font-headline text-[var(--text)] mb-1">No simulations yet</h3>
          <p className="text-base text-[var(--text-muted)] font-sans mb-5 max-w-sm leading-relaxed">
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
      </div>

      {/* Section 2: My Consultations */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-[var(--text-muted)]">
          <CalendarCheck className="w-4 h-4 text-[var(--brand-green)]" />
          <h2 className="text-[13px] font-bold font-sans uppercase tracking-wider text-[var(--brand-green)]">MY CONSULTATIONS</h2>
        </div>

        <div className="bg-[var(--surface)] rounded-[24px] border border-[var(--disabled-bg)] dark:border-white/10 p-8 flex flex-col items-center text-center shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-normal font-headline text-[var(--text)] mb-1">No consultation requests yet</h3>
          <p className="text-base text-[var(--text-muted)] font-sans max-w-sm leading-relaxed">
            When you submit a consultation request, it will appear here.
          </p>
        </div>
      </div>

      {/* Section 3: Quick Simulate */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-bold font-sans uppercase tracking-wider text-[var(--brand-green)]">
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
                className="min-h-[104px] bg-[var(--surface)] rounded-2xl border border-[var(--disabled-bg)] dark:border-white/10 p-4 flex flex-col items-center justify-center text-center hover:border-[var(--brand-green)] hover:shadow-xs transition-all group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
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

      {/* Section 4: What Would You Like To Do? */}
      <div className="space-y-3">
        <h2 className="text-[13px] font-bold font-sans uppercase tracking-wider text-[var(--brand-green)]">
          WHAT WOULD YOU LIKE TO DO?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                href={action.href}
                className="bg-[var(--surface)] rounded-[24px] border border-[var(--disabled-bg)] dark:border-white/10 p-5 flex flex-col hover:border-[var(--brand-green)] hover:shadow-xs transition-all group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-normal font-headline text-[var(--text)] group-hover:text-[var(--brand-green)] transition-colors mb-1">
                  {action.title}
                </h3>
                <p className="text-base text-[var(--text-muted)] font-sans leading-relaxed mb-3 flex-1">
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

      {/* Section 5: Bottom Privacy Banner */}
      <div className="bg-[var(--surface-2)] border border-[var(--disabled-bg)] dark:border-white/10 rounded-[24px] p-5 flex items-start gap-3.5 shadow-xs">
        <Info className="w-5 h-5 text-[var(--brand-green)] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[var(--text)] mb-0.5 font-sans">
            Your simulations stay on your device
          </p>
          <p className="text-[13px] sm:text-sm text-[var(--text-muted)] font-sans leading-relaxed">
            Real-time simulation processing runs in your browser. Your photo is sent off your device only if you turn on the optional AI photoreal preview or choose to save a simulation to your account. Only contact info you voluntarily submit is stored, and only to connect you with your chosen specialist.
          </p>
        </div>
      </div>
    </div>
  );
}
