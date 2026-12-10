'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Shield,
  Trash2,
  LogOut,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  X,
  KeyRound,
  MessageCircle,
  Download,
  Mail,
} from 'lucide-react';
import {
  getStoredUser,
  persistUserSession,
  signOutClient,
  UserSession,
  DEFAULT_PATIENT_USER,
} from '@/lib/auth-client';
import ThemeToggleButton from '@/components/ThemeToggleButton';
import {
  PortalPageHeader,
  PortalSheet,
  PortalTabs,
} from '@/components/patient/PortalPrimitives';

export default function PatientSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserSession>(DEFAULT_PATIENT_USER);
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Data state
  const [simCount, setSimCount] = useState(0);
  const [dataCleared, setDataCleared] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);

  // Notification preferences state (synced with local storage)
  const [notifConsultations, setNotifConsultations] = useState(true);
  const [notifSimulations, setNotifSimulations] = useState(true);
  const [notifUpdates, setNotifUpdates] = useState(false);

  // Danger zone state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const syncState = () => {
      const stored = getStoredUser();
      if (stored) {
        setUser(stored);
        setName(stored.name || 'Patient Demo');
      }
      try {
        const sims = localStorage.getItem('faceify_simulations');
        if (sims) {
          const parsed = JSON.parse(sims);
          setSimCount(Array.isArray(parsed) ? parsed.length : 0);
        }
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
        setSimCount(0);
      }
    };
    const id = window.requestAnimationFrame(syncState);
    return () => window.cancelAnimationFrame(id);
  }, []);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    setSavedSuccess(false);

    setTimeout(() => {
      const updated = persistUserSession({ name: name.trim() });
      setUser(updated);
      setIsSaving(false);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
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
      setExportFeedback('Notification preferences updated.');
      setTimeout(() => setExportFeedback(null), 2500);
    } catch {
      // Non-fatal
    }
  };

  const handleClearData = () => {
    try {
      localStorage.removeItem('faceify_simulations');
      sessionStorage.removeItem('faceify_simulations');
    } catch {
      // Non-fatal
    }
    setSimCount(0);
    setDataCleared(true);
    setTimeout(() => setDataCleared(false), 2500);
  };

  const handleDownloadMyData = () => {
    const exportData = {
      user: {
        id: user.id || 'usr_demo_1',
        name: user.name || 'Patient Demo',
        email: user.email || 'demo@faceifylabs.com',
        role: user.role || 'patient',
      },
      settings: {
        exportDate: new Date().toISOString(),
        dataProtectionCompliance: 'DPDP Act 2023 & GDPR Art. 15',
      },
      simulations: [],
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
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

    setExportFeedback('Your local profile data has been exported successfully.');
    setTimeout(() => setExportFeedback(null), 3500);
  };

  const handleRequestFullCrmExport = () => {
    setExportFeedback(
      'Full data export requested. The download link will be emailed to your registered address within 24 hours.'
    );
    setTimeout(() => setExportFeedback(null), 5000);
  };

  const handleSignOut = () => {
    signOutClient();
    router.push('/login');
  };

  const handleDeleteAccount = () => {
    if (
      deleteConfirmInput.trim().toUpperCase() !== 'DELETE' &&
      deleteConfirmInput.trim() !== (user.email || 'demo@faceifylabs.com')
    ) {
      setDeleteError('Please type DELETE to confirm.');
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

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
    <div className="portal-stagger space-y-6 pb-16 font-sans">
      <PortalPageHeader
        eyebrow="ACCOUNT"
        title="Settings"
        subtitle="Manage your profile, on-device privacy preferences, and account security."
        className="mb-2"
      />

      {exportFeedback && (
        <div className="max-w-3xl p-4 rounded-subcard portal-glass border-[var(--brand-green)]/35 text-[var(--text)] text-sm font-medium flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
          <span>{exportFeedback}</span>
        </div>
      )}

      <PortalSheet className="max-w-3xl p-6 sm:p-8">
        <PortalTabs
          label="Account settings"
          items={[
            {
              value: 'general',
              label: 'General',
              content: (
                <div className="grid grid-cols-1 gap-6">
                  {/* Profile Identity Header */}
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-[var(--brand-green)] text-[var(--on-brand-green)] flex items-center justify-center font-headline text-2xl shrink-0">
                      {userInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-normal font-headline text-[var(--text)] truncate">
                        {user.name || 'Patient Demo'}
                      </p>
                      <p className="text-[13px] text-[var(--text-muted)] flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span>{user.email || 'demo@faceifylabs.com'}</span>
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Email + Name Form (pill inputs mirroring configuracoes.tsx) */}
                  <div className="space-y-4 max-w-xl">
                    <div>
                      <label
                        htmlFor="settings-email"
                        className="text-[13px] font-semibold text-[var(--text-muted)] block mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="settings-email"
                        type="email"
                        disabled
                        value={user.email || 'demo@faceifylabs.com'}
                        className="w-full min-h-[44px] h-11 px-4 rounded-full border border-black/10 dark:border-white/15 text-base text-[var(--text-muted)] bg-[var(--surface-2)] cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="settings-name"
                        className="text-[13px] font-semibold text-[var(--text)] block mb-1.5"
                      >
                        Name
                      </label>
                      <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          id="settings-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="flex-1 min-h-[44px] h-11 px-4 rounded-full border border-black/15 dark:border-white/20 text-base text-[var(--text)] bg-[var(--surface)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all"
                        />
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="min-h-[44px] h-11 px-6 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-sm font-semibold transition-all cursor-pointer shrink-0 disabled:opacity-50"
                        >
                          {isSaving ? (
                            <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                          ) : (
                            'Save'
                          )}
                        </button>
                      </form>
                      {savedSuccess && (
                        <p className="text-[13px] text-[var(--brand-green)] font-medium mt-2 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)]" />
                          <span>Name updated successfully</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Appearance row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/8 dark:border-white/10 pt-5">
                    <div>
                      <p className="text-base font-semibold text-[var(--text)]">
                        Appearance
                      </p>
                      <p className="text-[13px] text-[var(--text-muted)]">
                        Light or dark mode on this device
                      </p>
                    </div>
                    <ThemeToggleButton className="portal-raised shadow-none" />
                  </div>
                </div>
              ),
            },
            {
              value: 'privacy',
              label: 'Privacy & Data',
              content: (
                <div className="grid grid-cols-1 gap-6">
                  {/* Clinical privacy callout */}
                  <div className="p-4 rounded-control bg-[var(--surface-2)]/75 border border-black/8 dark:border-white/10 text-[15px] text-[var(--text-muted)] leading-relaxed flex items-start gap-3">
                    <Shield className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-1" />
                    <p>
                      Real-time simulations run in your browser. Your photo is sent off your device only if you turn on the optional AI photoreal preview or choose to save a simulation to your account, and is never used to train any model.
                    </p>
                  </div>

                  {/* Local Simulation Data */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/8 dark:border-white/10 pt-5">
                    <div>
                      <p className="text-base font-semibold text-[var(--text)]">
                        Local Simulation Data
                      </p>
                      <p className="text-[13px] text-[var(--text-muted)] mt-0.5">
                        {simCount} simulation{simCount === 1 ? '' : 's'} stored locally
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleClearData}
                      disabled={simCount === 0 && !dataCleared}
                      className="min-h-[44px] px-4 inline-flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/15 bg-[var(--surface)] text-[13px] text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{dataCleared ? 'Data Cleared' : 'Clear Data'}</span>
                    </button>
                  </div>

                  {/* Notification Preferences */}
                  <div className="space-y-4 border-t border-black/8 dark:border-white/10 pt-5">
                    <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-[var(--brand-green)]">
                      Notification Preferences
                    </h2>

                    <div className="divide-y divide-black/8 dark:divide-white/10">
                      <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
                        <div>
                          <p className="text-sm font-semibold text-[var(--text)]">
                            Consultation confirmed
                          </p>
                          <p className="text-[13px] text-[var(--text-muted)]">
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
                            className={`absolute top-1 left-0 w-4 h-4 rounded-full shadow-sm transition-transform ${
                              notifConsultations
                                ? 'translate-x-6 bg-[var(--on-brand-green)]'
                                : 'translate-x-1 bg-white dark:bg-[var(--text-muted)]'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-4 py-3">
                        <div>
                          <p className="text-sm font-semibold text-[var(--text)]">
                            Simulation shared with me
                          </p>
                          <p className="text-[13px] text-[var(--text-muted)]">
                            Email me when a surgeon shares a simulation result with me
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={notifSimulations}
                          aria-label="Simulation shared with me"
                          onClick={() =>
                            handleToggleNotif('simulations', !notifSimulations)
                          }
                          className={`shrink-0 relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                            notifSimulations
                              ? 'bg-[var(--brand-green)]'
                              : 'bg-black/15 dark:bg-white/20'
                          }`}
                        >
                          <span
                            className={`absolute top-1 left-0 w-4 h-4 rounded-full shadow-sm transition-transform ${
                              notifSimulations
                                ? 'translate-x-6 bg-[var(--on-brand-green)]'
                                : 'translate-x-1 bg-white dark:bg-[var(--text-muted)]'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
                        <div>
                          <p className="text-sm font-semibold text-[var(--text)]">
                            Product updates
                          </p>
                          <p className="text-[13px] text-[var(--text-muted)]">
                            Occasional emails about new procedures, features, and promotions
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={notifUpdates}
                          aria-label="Product updates"
                          onClick={() =>
                            handleToggleNotif('updates', !notifUpdates)
                          }
                          className={`shrink-0 relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                            notifUpdates
                              ? 'bg-[var(--brand-green)]'
                              : 'bg-black/15 dark:bg-white/20'
                          }`}
                        >
                          <span
                            className={`absolute top-1 left-0 w-4 h-4 rounded-full shadow-sm transition-transform ${
                              notifUpdates
                                ? 'translate-x-6 bg-[var(--on-brand-green)]'
                                : 'translate-x-1 bg-white dark:bg-[var(--text-muted)]'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Data Export Links */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-black/8 dark:border-white/10 pt-5">
                    <button
                      type="button"
                      onClick={handleDownloadMyData}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--brand-green)] bg-[var(--surface)] border border-[var(--brand-green)]/35 hover:bg-[var(--surface-2)] rounded-full transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[var(--brand-green)]" />
                      <span>Download my data</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRequestFullCrmExport}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[var(--action-link)] hover:underline rounded-full transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[var(--action-link)]" />
                      <span>Request full data export (CRM + clinic records)</span>
                    </button>
                  </div>
                </div>
              ),
            },
            {
              value: 'security',
              label: 'Security',
              content: (
                <div className="grid grid-cols-1 gap-6">
                  {/* Password row */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-base font-semibold text-[var(--text)]">
                        Account password
                      </p>
                      <p className="text-[13px] text-[var(--text-muted)]">
                        Sign in without waiting for an email code
                      </p>
                    </div>
                    <Link
                      href="/account/password"
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--brand-green)] bg-[var(--surface)] border border-[var(--brand-green)]/35 hover:bg-[var(--surface-2)] rounded-full transition-colors shadow-2xs"
                    >
                      <KeyRound className="w-4 h-4 text-[var(--brand-green)]" />
                      <span>Change password</span>
                    </Link>
                  </div>

                  {/* WhatsApp row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/8 dark:border-white/10 pt-5">
                    <div>
                      <p className="text-base font-semibold text-[var(--text)]">
                        WhatsApp instant sign-in
                      </p>
                      <p className="text-[13px] text-[var(--text-muted)]">
                        One-tap login links and consultation booking updates
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWhatsAppModalOpen(true)}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--brand-green)] bg-[var(--surface)] border border-[var(--brand-green)]/35 hover:bg-[var(--surface-2)] rounded-full transition-colors shadow-2xs cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 text-[var(--brand-green)]" />
                      <span>WhatsApp sign-in</span>
                    </button>
                  </div>

                  {/* Sign out row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/8 dark:border-white/10 pt-5">
                    <div>
                      <p className="text-base font-semibold text-[var(--text)]">
                        Current session
                      </p>
                      <p className="text-[13px] text-[var(--text-muted)]">
                        End your patient portal session on this browser
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 bg-[var(--surface)] border border-red-200 dark:border-red-500/30 hover:bg-red-50/70 dark:hover:bg-red-950/40 rounded-full transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {/* Danger Zone */}
                  <div
                    id="danger"
                    className="rounded-subcard border border-red-200/80 dark:border-red-500/30 bg-red-50/35 dark:bg-red-950/20 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-min bg-red-50 dark:bg-red-950/50 text-red-500 dark:text-red-400 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4.5 h-4.5" />
                      </div>
                      <h2 className="text-xl font-normal font-headline text-red-600 dark:text-red-400">
                        Danger Zone
                      </h2>
                    </div>

                    <p className="text-[15px] text-[var(--text-muted)] leading-relaxed">
                      Permanently erase your account and all associated data. This action cannot be undone.
                    </p>

                    <button
                      type="button"
                      onClick={() => setDeleteModalOpen(true)}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-red-200 dark:border-red-500/30 bg-[var(--surface)] hover:bg-red-50 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 text-sm font-semibold transition-all cursor-pointer shadow-2xs"
                    >
                      <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                      <span>Delete Account</span>
                    </button>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </PortalSheet>

      {/* ── WhatsApp Sign-In Modal ── */}
      {whatsAppModalOpen && (
        <div className="fixed inset-0 z-[75] overflow-y-auto bg-black/40 dark:bg-black/65 backdrop-blur-sm">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="my-auto bg-[var(--surface)] rounded-card border border-black/10 dark:border-white/15 p-6 sm:p-8 max-w-md w-full shadow-level-3 space-y-5 animate-[portal-pop_200ms_var(--portal-ease)]">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-min bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <button
                  type="button"
                  onClick={() => setWhatsAppModalOpen(false)}
                  aria-label="Close modal"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="text-xl font-normal font-headline text-[var(--text)]">
                  WhatsApp Instant Sign-in
                </h3>
                <p className="text-base text-[var(--text-muted)] mt-1.5 leading-relaxed">
                  Connect your WhatsApp number to receive one-tap login links and consultation booking updates directly.
                </p>
              </div>

              <div className="space-y-3">
                <label className="text-[13px] font-semibold text-[var(--text)] block">
                  Mobile Number
                </label>
                <div className="flex gap-2">
                  <span className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-full border border-black/15 dark:border-white/15 text-base text-[var(--text-muted)] bg-[var(--surface-2)] font-medium">
                    +91
                  </span>
                  <input
                    type="tel"
                    placeholder="98765 43210"
                    defaultValue="98230 12345"
                    className="flex-1 min-h-[44px] h-11 px-4 rounded-full border border-black/15 dark:border-white/15 bg-[var(--surface)] text-base text-[var(--text)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWhatsAppModalOpen(false)}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--brand-green)]/35 text-sm font-semibold text-[var(--brand-green)] hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWhatsAppModalOpen(false);
                    setExportFeedback('WhatsApp sign-in verification link sent.');
                    setTimeout(() => setExportFeedback(null), 3000);
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  Send Verification Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Account Confirmation Modal ── */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[75] overflow-y-auto bg-black/40 dark:bg-black/65 backdrop-blur-sm">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="my-auto bg-[var(--surface)] rounded-card border border-black/10 dark:border-white/15 p-6 sm:p-8 max-w-md w-full shadow-level-3 space-y-4 animate-[portal-pop_200ms_var(--portal-ease)]">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-min bg-red-50 dark:bg-red-950/50 text-red-500 dark:text-red-400 flex items-center justify-center">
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
                <p className="text-base text-[var(--text-muted)] mt-1 leading-relaxed">
                  Permanently erase your account and all associated data. This action cannot be undone. Type{' '}
                  <span className="font-bold text-red-600 dark:text-red-400 font-mono">
                    DELETE
                  </span>{' '}
                  below to confirm.
                </p>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Type DELETE here"
                  value={deleteConfirmInput}
                  onChange={(e) => setDeleteConfirmInput(e.target.value)}
                  className="w-full min-h-[44px] h-11 px-4 rounded-full border border-black/15 dark:border-white/15 bg-[var(--surface)] text-base text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-red-500 font-mono uppercase"
                />
                {deleteError && (
                  <p className="text-[13px] text-red-500 dark:text-red-400 mt-1.5">
                    {deleteError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--brand-green)]/35 text-sm font-semibold text-[var(--brand-green)] hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={
                    deleteConfirmInput.trim().toUpperCase() !== 'DELETE' || isDeleting
                  }
                  onClick={handleDeleteAccount}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                >
                  {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Delete My Account</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
