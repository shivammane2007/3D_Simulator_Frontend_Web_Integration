'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  CheckCircle2,
  Calendar,
  MapPin,
  Camera,
  Loader2,
  Save,
  Bell,
  Shield,
  Download,
  AlertTriangle,
  X,
} from 'lucide-react';
import {
  getStoredUser,
  persistUserSession,
  signOutClient,
  UserSession,
  DEFAULT_PATIENT_USER,
} from '@/lib/auth-client';
import {
  PortalPageHeader,
  PortalSheet,
} from '@/components/patient/PortalPrimitives';

export default function PatientProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserSession>(DEFAULT_PATIENT_USER);
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('IN');
  const [city, setCity] = useState('Mumbai');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [notifConsultations, setNotifConsultations] = useState(true);
  const [notifSimulations, setNotifSimulations] = useState(true);
  const [notifUpdates, setNotifUpdates] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const syncState = () => {
      const stored = getStoredUser();
      if (stored) {
        setUser(stored);
        if (stored.dateOfBirth) setDob(stored.dateOfBirth);
        if (stored.gender) setGender(stored.gender);
        if (stored.country) setCountry(stored.country);
        if (stored.city) setCity(stored.city);
      }

      try {
        const savedNotifs = localStorage.getItem('faceify_patient_notif_prefs');
        if (savedNotifs) {
          const parsed = JSON.parse(savedNotifs);
          if (typeof parsed.notifConsultations === 'boolean')
            setNotifConsultations(parsed.notifConsultations);
          if (typeof parsed.notifSimulations === 'boolean')
            setNotifSimulations(parsed.notifSimulations);
          if (typeof parsed.notifUpdates === 'boolean')
            setNotifUpdates(parsed.notifUpdates);
        }
      } catch {
        // Non-fatal
      }
    };
    const id = window.requestAnimationFrame(syncState);
    return () => window.cancelAnimationFrame(id);
  }, []);

  const handleSaveAbout = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    setTimeout(() => {
      const updated = persistUserSession({
        dateOfBirth: dob,
        gender,
        country,
        city,
      });
      setUser(updated);
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 400);
  };

  const handleToggleNotif = (
    key: 'consultations' | 'simulations' | 'updates',
    val: boolean
  ) => {
    let nextConsultations = notifConsultations;
    let nextSimulations = notifSimulations;
    let nextUpdates = notifUpdates;

    if (key === 'consultations') {
      nextConsultations = val;
      setNotifConsultations(val);
    } else if (key === 'simulations') {
      nextSimulations = val;
      setNotifSimulations(val);
    } else {
      nextUpdates = val;
      setNotifUpdates(val);
    }

    try {
      localStorage.setItem(
        'faceify_patient_notif_prefs',
        JSON.stringify({
          notifConsultations: nextConsultations,
          notifSimulations: nextSimulations,
          notifUpdates: nextUpdates,
        })
      );
    } catch {
      // Non-fatal
    }
  };

  const handleDownloadData = () => {
    const data = {
      user,
      profile: {
        dateOfBirth: dob,
        gender,
        country,
        city,
      },
      notificationPreferences: {
        notifConsultations,
        notifSimulations,
        notifUpdates,
      },
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faceify-patient-data-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
    setIsDeleting(true);
    setTimeout(() => {
      signOutClient();
      try {
        localStorage.removeItem('faceify_user');
        localStorage.removeItem('faceify_simulations');
        localStorage.removeItem('faceify_patient_notifications');
        localStorage.removeItem('faceify_patient_notif_prefs');
      } catch {
        // Non-fatal
      }
      setIsDeleting(false);
      setDeleteModalOpen(false);
      router.push('/login');
    }, 600);
  };

  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : 'P';

  return (
    <div className="portal-stagger space-y-6 pb-12 max-w-3xl font-sans">
      <PortalPageHeader
        eyebrow="PROFILE"
        title="My Profile"
        subtitle="Your personal space on Faceify Labs. Share what you're comfortable with; surgeons use this to serve you better."
        className="mb-2"
      />

      {/* Card 1: Identity Card */}
      <PortalSheet className="p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-full bg-[var(--brand-green)] text-[var(--on-brand-green)] flex items-center justify-center font-headline text-3xl shadow-sm">
              {userInitial}
            </div>
            <button
              type="button"
              title="Update photo"
              aria-label="Update profile photo"
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--brand-green)] hover:bg-[var(--green-hover)] text-[var(--on-brand-green)] flex items-center justify-center shadow-md hover:scale-105 transition-all cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1 font-sans">
            <h2 className="text-xl font-normal font-headline text-[var(--text)]">
              {user.name || 'Patient Demo'}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
              <Mail className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>{user.email || 'demo@faceifylabs.com'}</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand-green)]" />
              <span className="text-xs text-[var(--brand-green)] font-semibold">
                Email verified
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[13px] text-[var(--text-muted)] pt-0.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Member since {user.createdAt || 'August 2026'}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-black/8 dark:border-white/10 text-[13px] text-[var(--text-muted)] font-sans">
          To update your display name, visit{' '}
          <Link
            href="/patient/settings"
            className="font-semibold text-[var(--action-link)] hover:underline"
          >
            Settings
          </Link>
        </div>
      </PortalSheet>

      {/* Card 2: Form: About You */}
      <PortalSheet className="p-6 sm:p-7">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-normal font-headline text-[var(--text)]">
            About You
          </h2>
        </div>
        <p className="text-[13px] text-[var(--text-muted)] mb-6 font-normal">
          All fields are optional. Sharing helps surgeons match you with the right specialist and currency.
        </p>

        <form onSubmit={handleSaveAbout} className="space-y-4 max-w-xl">
          <div>
            <label className="text-[13px] font-semibold text-[var(--text)] block mb-1.5">
              Date of birth{' '}
              <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="dd-mm-yyyy"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full min-h-[44px] h-11 px-4 pr-10 rounded-full border border-black/15 dark:border-white/20 text-base text-[var(--text)] bg-[var(--surface)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all"
              />
              <Calendar className="w-4 h-4 text-[var(--text-muted)] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[var(--text)] block mb-1.5">
              Gender{' '}
              <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full min-h-[44px] h-11 px-4 rounded-full border border-black/15 dark:border-white/20 text-base text-[var(--text)] bg-[var(--surface)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all cursor-pointer"
            >
              <option value="">Select gender..</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="non_binary">Non-binary</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[var(--text)] block mb-1.5">
              Country{' '}
              <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="E.G. IN, TH, SG"
                value={country}
                onChange={(e) => setCountry(e.target.value.toUpperCase())}
                maxLength={3}
                className="w-full min-h-[44px] h-11 pl-10 pr-4 rounded-full border border-black/15 dark:border-white/20 text-base text-[var(--text)] bg-[var(--surface)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all uppercase"
              />
            </div>
            <p className="text-[12px] text-[var(--text-muted)] mt-1.5 font-normal">
              2-letter ISO code (e.g. IN for India, TH for Thailand, SG for Singapore)
            </p>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[var(--text)] block mb-1.5">
              City{' '}
              <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Mumbai, Bangkok, Singapore"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[44px] h-11 px-4 rounded-full border border-black/15 dark:border-white/20 text-base text-[var(--text)] bg-[var(--surface)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save Changes</span>
            </button>

            {saveSuccess && (
              <span className="text-[13px] text-[var(--brand-green)] font-semibold flex items-center gap-1.5 font-sans">
                <CheckCircle2 className="w-4 h-4" />
                <span>Profile updated successfully</span>
              </span>
            )}
          </div>
        </form>
      </PortalSheet>

      {/* Card 3: Notification Preferences */}
      <PortalSheet className="p-6 sm:p-7">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-normal font-headline text-[var(--text)]">
            Notification Preferences
          </h2>
        </div>

        <div className="space-y-5 max-w-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">
                Consultation confirmed
              </p>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5 font-normal">
                Email me when a surgeon confirms my consultation request
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifConsultations}
              aria-label="Consultation confirmed"
              onClick={() =>
                handleToggleNotif('consultations', !notifConsultations)
              }
              className={`shrink-0 relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                notifConsultations
                  ? 'bg-[var(--brand-green)]'
                  : 'bg-black/15 dark:bg-white/20'
              }`}
            >
              <span
                className={`absolute top-1 left-0 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                  notifConsultations ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="border-t border-black/8 dark:border-white/10" />

          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">
                Simulation shared with me
              </p>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5 font-normal">
                Email me when a surgeon shares a simulation result with me
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifSimulations}
              aria-label="Simulation shared with me"
              onClick={() => handleToggleNotif('simulations', !notifSimulations)}
              className={`shrink-0 relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                notifSimulations
                  ? 'bg-[var(--brand-green)]'
                  : 'bg-black/15 dark:bg-white/20'
              }`}
            >
              <span
                className={`absolute top-1 left-0 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                  notifSimulations ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="border-t border-black/8 dark:border-white/10" />

          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">
                Product updates
              </p>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5 font-normal">
                Occasional emails about new procedures, features, and promotions
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifUpdates}
              aria-label="Product updates"
              onClick={() => handleToggleNotif('updates', !notifUpdates)}
              className={`shrink-0 relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                notifUpdates
                  ? 'bg-[var(--brand-green)]'
                  : 'bg-black/15 dark:bg-white/20'
              }`}
            >
              <span
                className={`absolute top-1 left-0 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                  notifUpdates ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </PortalSheet>

      {/* Card 4: Privacy & Data */}
      <PortalSheet className="p-6 sm:p-7">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-normal font-headline text-[var(--text)]">
            Privacy &amp; Data
          </h2>
        </div>

        <div className="space-y-4 max-w-xl">
          <button
            type="button"
            onClick={handleDownloadData}
            className="w-full min-h-[48px] flex items-center justify-between p-3.5 rounded-subcard portal-glass-row hover:bg-[var(--surface)] transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <Download className="w-4 h-4 text-[var(--brand-green)]" />
              <span className="text-sm font-medium text-[var(--text)]">
                Download my data
              </span>
            </div>
            <span className="text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--action-link)] transition-colors">
              JSON export
            </span>
          </button>

          <Link
            href="/patient/settings"
            className="w-full min-h-[48px] flex items-center justify-between p-3.5 rounded-subcard portal-glass-row hover:bg-[var(--surface)] transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-[var(--brand-green)]" />
              <span className="text-sm font-medium text-[var(--text)]">
                Privacy controls &amp; AI photo consent
              </span>
            </div>
            <span className="text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--action-link)] transition-colors">
              Settings →
            </span>
          </Link>

          <div className="pt-4 border-t border-black/8 dark:border-white/10">
            <p className="text-[13px] text-[var(--text-muted)] mb-3 leading-relaxed">
              Permanently delete your account and all data. This action cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="min-h-[44px] px-5 py-2 rounded-full border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-950/80 text-red-600 dark:text-red-400 text-xs font-semibold transition-all cursor-pointer"
            >
              Delete my account
            </button>
          </div>
        </div>
      </PortalSheet>

      {/* Delete Account Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/40 dark:bg-black/65 backdrop-blur-sm">
          <div className="bg-[var(--surface)] rounded-card border border-black/10 dark:border-white/15 p-6 sm:p-7 max-w-md w-full shadow-level-3 space-y-4">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-normal font-headline text-[var(--text)]">
                Delete Account
              </h3>
              <p className="text-[13px] text-[var(--text-muted)] mt-1 leading-relaxed">
                This will immediately delete all your simulation results, notifications, and profile details. Type{' '}
                <span className="font-bold text-red-600 dark:text-red-400 font-mono">
                  DELETE
                </span>{' '}
                below to confirm.
              </p>
            </div>

            <div>
              <input
                type="text"
                placeholder="Type DELETE"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="w-full min-h-[44px] h-11 px-4 rounded-full border border-black/15 dark:border-white/20 bg-[var(--surface)] text-base text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-red-500 font-mono uppercase"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--brand-green)]/35 text-xs font-semibold text-[var(--brand-green)] hover:bg-[var(--surface-2)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deleteConfirmText.trim().toUpperCase() !== 'DELETE' || isDeleting
                }
                onClick={handleDeleteAccount}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-all disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
              >
                {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>Delete Account</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
