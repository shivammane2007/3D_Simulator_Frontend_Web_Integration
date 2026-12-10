'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import PatientTopNav from '@/components/patient/PatientTopNav';
import PatientSidebar from '@/components/patient/PatientSidebar';
import { getStoredUser } from '@/lib/auth-client';
import './portal.css';

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const syncAuth = () => {
      const user = getStoredUser();
      if (!user) {
        setIsAuthenticated(false);
        const callback = encodeURIComponent(pathname || '/patient/dashboard');
        router.replace(`/login?callbackUrl=${callback}`);
      } else {
        setIsAuthenticated(true);
      }
    };
    const id = window.requestAnimationFrame(syncAuth);
    return () => window.cancelAnimationFrame(id);
  }, [pathname, router]);

  if (isAuthenticated === null || isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-8 h-8 text-[var(--brand-green)] animate-spin mb-4" />
        <p className="text-base font-medium text-[var(--text)]">
          Verifying your patient session…
        </p>
        <p className="text-[13px] text-[var(--text-muted)] mt-1">
          Please sign in if prompted
        </p>
      </div>
    );
  }

  return (
    <div className="patient-portal-shell relative isolate min-h-screen text-[var(--text)] antialiased selection:bg-[var(--brand-green)]/15">
      <div aria-hidden className="portal-scene" />
      <div aria-hidden className="portal-cenario">
        <i />
        <i />
        <i />
      </div>

      <PatientSidebar />

      <div className="relative z-10 portal-quadro lg:pr-10 lg:pb-10 lg:pl-[calc(var(--portal-sidebar)+34px)]">
        <div className="mx-auto max-w-[var(--portal-content)]">
          <PatientTopNav />
          <main
            id="portal-content"
            tabIndex={-1}
            className="px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-0 lg:pt-8 lg:pb-0"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
