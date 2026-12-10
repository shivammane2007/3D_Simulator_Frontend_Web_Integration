'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, CheckCircle2, ArrowLeft } from 'lucide-react';
import { getStoredUser, persistUserSession } from '@/lib/auth-client';

export default function AccountPasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      persistUserSession({ hasPassword: true });
      setIsSubmitting(false);
      setSuccess(true);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col justify-center items-center px-4 py-20 font-sans selection:bg-[var(--brand-green)]/15">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <Link
          href="/patient/settings"
          className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--action-link)] hover:underline mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Settings</span>
        </Link>

        {/* Card */}
        <div className="bg-[var(--surface)] rounded-card border border-[var(--disabled-bg)] dark:border-white/10 shadow-sm p-8 sm:p-10 text-left">
          {success ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[var(--surface-2)] border border-[var(--brand-green)]/25 flex items-center justify-center text-[var(--brand-green)]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-normal font-headline text-[var(--text)]">Password set successfully</h2>
              <p className="text-base text-[var(--text-muted)] leading-relaxed max-w-xs mx-auto">
                You can now use this password to sign in without waiting for an email code.
              </p>
              <div className="pt-2">
                <Link
                  href="/patient/settings"
                  className="min-h-[48px] inline-flex items-center justify-center px-7 py-3 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold transition-colors"
                >
                  Return to Settings
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Heading */}
              <div className="text-center mb-8">
                <h1 className="text-3xl sm:text-4xl font-normal font-headline text-[var(--text)] tracking-tight mb-2">
                  Set a password
                </h1>
                <p className="text-base text-[var(--text-muted)] leading-relaxed">
                  This lets you sign in without waiting for an email code.
                </p>
              </div>

              {error && (
                <div className="mb-5 p-3.5 rounded-min bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/30 text-[13px] text-red-600 dark:text-red-300 font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* New Password */}
                <div>
                  <label className="block text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 font-sans">
                    NEW PASSWORD
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      placeholder=""
                      className="w-full min-h-[48px] px-4 py-3 rounded-min border border-slate-200 dark:border-white/15 text-base text-[var(--text)] bg-[var(--surface)] dark:bg-[var(--surface-2)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all font-sans pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[13px] text-[var(--text-muted)] mt-1.5 font-sans">
                    At least 8 characters
                  </p>
                </div>

                {/* Confirm New Password */}
                <div>
                  <label className="block text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 font-sans">
                    CONFIRM NEW PASSWORD
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder=""
                      className="w-full min-h-[48px] px-4 py-3 rounded-min border border-slate-200 dark:border-white/15 text-base text-[var(--text)] bg-[var(--surface)] dark:bg-[var(--surface-2)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-2 focus:ring-[var(--focus-ring)]/20 transition-all font-sans pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || newPassword.length < 8 || newPassword !== confirmPassword}
                    className="w-full min-h-[48px] py-3.5 px-6 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] disabled:bg-[var(--disabled-bg)] disabled:text-[var(--disabled-text)] disabled:cursor-not-allowed text-white text-base font-semibold transition-all shadow-xs cursor-pointer text-center"
                  >
                    {isSubmitting ? 'Saving...' : 'Set password'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

