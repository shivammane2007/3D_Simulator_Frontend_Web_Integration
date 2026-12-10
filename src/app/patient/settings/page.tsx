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
  Download 
} from 'lucide-react';
import { getStoredUser, persistUserSession, signOutClient, UserSession, DEFAULT_PATIENT_USER } from '@/lib/auth-client';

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

  // Danger zone state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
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
    } catch {
      setSimCount(0);
    }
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

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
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
    setExportFeedback('Full data export requested. The download link will be emailed to your registered address within 24 hours.');
    setTimeout(() => setExportFeedback(null), 5000);
  };

  const handleSignOut = () => {
    signOutClient();
    router.push('/login');
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmInput.trim().toUpperCase() !== 'DELETE' && deleteConfirmInput.trim() !== (user.email || 'demo@faceifylabs.com')) {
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

  return (
    <div className="space-y-6 max-w-3xl pb-16 font-sans">
      {/* Toast Feedback */}
      {exportFeedback && (
        <div className="p-4 rounded-subcard bg-[var(--surface-2)] border border-[var(--brand-green)]/30 text-[var(--text)] text-[13px] sm:text-sm font-medium flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
          <span>{exportFeedback}</span>
        </div>
      )}

      {/* ── 1. Profile Section ── */}
      <section className="bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/10 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center">
            <User className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-xl font-normal font-headline text-[var(--text)]">Profile</h2>
        </div>

        <div className="space-y-4 max-w-xl">
          {/* Email */}
          <div>
            <label className="text-[13px] font-semibold text-[var(--text-muted)] block mb-1.5">
              Email
            </label>
            <input
              type="email"
              disabled
              value={user.email || 'demo@faceifylabs.com'}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-min border border-[var(--disabled-bg)] dark:border-white/10 text-base text-[var(--text-muted)] bg-[var(--surface-2)] cursor-not-allowed"
            />
          </div>

          {/* Name */}
          <div>
            <label className="text-[13px] font-semibold text-[var(--text)] block mb-1.5">
              Name
            </label>
            <form onSubmit={handleSaveName} className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-min border border-[var(--disabled-bg)] dark:border-white/15 text-base text-[var(--text)] bg-[var(--surface)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all"
              />
              <button
                type="submit"
                disabled={isSaving}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-sm font-semibold transition-all cursor-pointer shrink-0 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
              </button>
            </form>
            {savedSuccess && (
              <p className="text-[13px] text-[var(--brand-green)] font-medium mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)]" />
                <span>Name updated successfully</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ── 2. Privacy & Data Section ── */}
      <section className="bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/10 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center">
            <Shield className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-xl font-normal font-headline text-[var(--text)]">Privacy &amp; Data</h2>
        </div>

        <div className="space-y-5">
          {/* Clinical privacy callout */}
          <div className="p-4 rounded-min bg-[var(--surface-2)] border border-[var(--disabled-bg)] dark:border-white/10 text-base text-[var(--text-muted)] leading-relaxed flex items-start gap-3">
            <Shield className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-1" />
            <p>
              Real-time simulations run in your browser. Your photo is sent off your device only if you turn on the optional AI photoreal preview or choose to save a simulation to your account, and is never used to train any model.
            </p>
          </div>

          {/* Local Simulation Data row */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="text-base font-semibold text-[var(--text)]">Local Simulation Data</p>
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5 font-normal">
                {simCount} simulation{simCount === 1 ? '' : 's'} stored locally
              </p>
            </div>

            <button
              type="button"
              onClick={handleClearData}
              disabled={simCount === 0 && !dataCleared}
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-[13px] text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer font-medium disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              <span>{dataCleared ? 'Data Cleared' : 'Clear Data'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── 3. Security Section ── */}
      <section className="bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/10 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-min bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center">
            <KeyRound className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-xl font-normal font-headline text-[var(--text)]">Security</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/account/password"
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[var(--brand-green)] bg-[var(--surface)] border border-[var(--brand-green)]/35 hover:bg-[var(--surface-2)] rounded-full transition-colors shadow-2xs"
          >
            <KeyRound className="w-4 h-4 text-[var(--brand-green)]" />
            <span>Change password</span>
          </Link>

          <button
            type="button"
            onClick={() => setWhatsAppModalOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[var(--brand-green)] bg-[var(--surface)] border border-[var(--brand-green)]/35 hover:bg-[var(--surface-2)] rounded-full transition-colors shadow-2xs cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[var(--brand-green)]" />
            <span>WhatsApp sign-in</span>
          </button>
        </div>
      </section>

      {/* ── 4. Data Export & Sign Out Section ── */}
      <section className="bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/10 p-6 sm:p-7 shadow-xs space-y-2">
        <div>
          <button
            type="button"
            onClick={handleDownloadMyData}
            className="min-h-[44px] inline-flex items-center gap-2 px-3 py-2 text-base font-medium text-[var(--action-link)] hover:text-[var(--action-hover)] dark:hover:text-[var(--focus-ring)] hover:bg-[var(--surface-2)] rounded-min transition-colors cursor-pointer w-full text-left sm:w-auto"
          >
            <Download className="w-4 h-4 text-[var(--action-link)]" />
            <span>Download my data</span>
          </button>
        </div>

        <div>
          <button
            type="button"
            onClick={handleRequestFullCrmExport}
            className="min-h-[44px] inline-flex items-center gap-2 px-3 py-2 text-base font-medium text-[var(--action-link)] hover:text-[var(--action-hover)] dark:hover:text-[var(--focus-ring)] hover:bg-[var(--surface-2)] rounded-min transition-colors cursor-pointer w-full text-left sm:w-auto"
          >
            <Download className="w-4 h-4 text-[var(--action-link)]" />
            <span>Request full data export (CRM + clinic records)</span>
          </button>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[44px] inline-flex items-center gap-2 px-3 py-2 text-base font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50/60 dark:hover:bg-red-950/40 rounded-min transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      {/* ── 5. Danger Zone ── */}
      <section id="danger" className="bg-[var(--surface)] rounded-card border border-red-200/80 dark:border-red-500/30 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-min bg-red-50 dark:bg-red-950/50 text-red-500 dark:text-red-400 flex items-center justify-center">
            <AlertTriangle className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-xl font-normal font-headline text-red-600 dark:text-red-400">Danger Zone</h2>
        </div>

        <div className="space-y-4">
          <p className="text-base text-[var(--text-muted)] font-normal leading-relaxed">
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
      </section>

      {/* ── WhatsApp Sign-In Modal ── */}
      {whatsAppModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/65 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4">
          <div className="my-auto bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/15 p-6 sm:p-8 max-w-md w-full shadow-xl space-y-5 animate-in fade-in">
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-min bg-[var(--surface-2)] text-[var(--brand-green)] flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setWhatsAppModalOpen(false)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-min text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-normal font-headline text-[var(--text)]">WhatsApp Instant Sign-in</h3>
              <p className="text-base text-[var(--text-muted)] mt-1.5 leading-relaxed">
                Connect your WhatsApp number to receive one-tap login links and consultation booking updates directly.
              </p>
            </div>

            <div className="space-y-3">
              <label className="text-[13px] font-semibold text-[var(--text)] block">
                Mobile Number
              </label>
              <div className="flex gap-2">
                <span className="min-h-[44px] inline-flex items-center px-3.5 py-2.5 rounded-min border border-[var(--disabled-bg)] dark:border-white/15 text-base text-[var(--text-muted)] bg-[var(--surface-2)] font-medium">
                  +91
                </span>
                <input
                  type="tel"
                  placeholder="98765 43210"
                  defaultValue="98230 12345"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-min border border-[var(--disabled-bg)] dark:border-white/15 bg-[var(--surface)] text-base text-[var(--text)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20"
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
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/65 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4">
          <div className="my-auto bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/15 p-6 sm:p-8 max-w-md w-full shadow-xl space-y-4 animate-in fade-in">
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-min bg-red-50 dark:bg-red-950/50 text-red-500 dark:text-red-400 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-min text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-normal font-headline text-[var(--text)]">Delete Account</h3>
              <p className="text-base text-[var(--text-muted)] mt-1 leading-relaxed">
                Permanently erase your account and all associated data. This action cannot be undone. Type <span className="font-bold text-red-600 dark:text-red-400 font-mono">DELETE</span> below to confirm.
              </p>
            </div>

            <div>
              <input
                type="text"
                placeholder="Type DELETE here"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-min border border-[var(--disabled-bg)] dark:border-white/15 bg-[var(--surface)] text-base text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-red-500 font-mono uppercase"
              />
              {deleteError && (
                <p className="text-[13px] text-red-500 dark:text-red-400 mt-1.5">{deleteError}</p>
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
                disabled={deleteConfirmInput.trim().toUpperCase() !== 'DELETE' || isDeleting}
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
