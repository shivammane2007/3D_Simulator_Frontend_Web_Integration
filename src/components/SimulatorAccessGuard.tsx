"use client";

import {
  useEffect,
  useState,
  useRef,
  useSyncExternalStore,
  createContext,
  useContext,
} from "react";
import { createPortal } from "react-dom";
import { useRouter, usePathname } from "next/navigation";
import { Sparkles, Ticket, ArrowRight, Loader2, Shield, CheckCircle2 } from "lucide-react";
import { getStoredUser, signOutClient } from "@/lib/auth-client";
import { GlassButton } from "@/components/ui/GlassButton";

const SimulatorAccessContext = createContext<boolean>(false);

export function useSimulatorAccessGranted(): boolean {
  return useContext(SimulatorAccessContext);
}

const CREDIT_TIERS = [
  { qty: 1, title: "1 credit", subtitle: "24-hour simulator access", price: "₹1,999" },
  { qty: 3, title: "3 credits", subtitle: "For comparing multiple procedures", price: "₹5,997" },
  { qty: 5, title: "5 credits", subtitle: "Best for full consultation prep", price: "₹9,995" },
];

const emptySubscribe = () => () => {};

function subscribeAuth(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("storage", callback);
  };
}

function readStoredEmail(): string {
  if (typeof window === "undefined") return "demo@faceifylabs.com";
  try {
    const stored = getStoredUser();
    if (stored?.email && !stored.email.toLowerCase().includes("shivammane2007")) {
      return stored.email;
    }
  } catch {
    /* ignore */
  }
  return "demo@faceifylabs.com";
}

export default function SimulatorAccessGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // The simulate hub (/simulate) is public; procedure simulators always start with the preview gate on every visit/route.
  if (pathname === "/simulate") {
    return <>{children}</>;
  }

  return <ProcedurePreviewGate key={pathname}>{children}</ProcedurePreviewGate>;
}

function ProcedurePreviewGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const userEmail = useSyncExternalStore(
    subscribeAuth,
    readStoredEmail,
    () => "demo@faceifylabs.com"
  );

  // Per-visit gate state: always starts locked so the paywall card is shown every time until Get credits / Apply is clicked
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showVoucherInput, setShowVoucherInput] = useState<boolean>(false);
  const [voucherCode, setVoucherCode] = useState<string>("");
  const [voucherSuccess, setVoucherSuccess] = useState<string | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  const gateRef = useRef<HTMLDivElement>(null);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
    };
  }, []);

  // Frontend preview unlock: clicking Get credits immediately reveals the simulator page for this visit
  const handleBuyAndUnlock = () => {
    setIsProcessing(true);
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);

    unlockTimerRef.current = setTimeout(() => {
      setIsProcessing(false);
      setIsUnlocked(true);
    }, 300);
  };

  // Frontend voucher redemption: unlock the current procedure simulator when a code is entered
  const handleRedeemVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = voucherCode.trim();
    if (!trimmed) {
      setVoucherError("Please enter a voucher code");
      return;
    }

    setIsProcessing(true);
    setVoucherError(null);
    setVoucherSuccess("Code accepted! Unlocking simulator...");
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);

    unlockTimerRef.current = setTimeout(() => {
      setIsProcessing(false);
      setVoucherSuccess(null);
      setShowVoucherInput(false);
      setVoucherCode("");
      setIsUnlocked(true);
    }, 350);
  };

  const handleSignOut = () => {
    signOutClient();
    router.push("/login");
  };

  // Prevent background page double-scroll while paywall dialog is active
  useEffect(() => {
    if (!isClient || isUnlocked) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isClient, isUnlocked]);

  // If simulator is NOT unlocked, show the scrollable Paywall Card
  if (!isUnlocked) {
    const overlay = (
      <div
        data-lenis-prevent
        className="fixed inset-0 z-[75] overflow-y-auto overscroll-contain bg-[var(--background)]/88 backdrop-blur-md"
      >
        <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
          <div
            ref={gateRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gate-title"
            tabIndex={-1}
            className="my-auto max-w-[468px] w-full text-center bg-[var(--surface)] rounded-card p-5 sm:p-6 border border-[var(--disabled-bg)] dark:border-white/10 shadow-2xl shadow-black/10 dark:shadow-black/50 focus:outline-none animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Top Brand Green Icon (Sparkles) */}
            <div className="w-11 h-11 mx-auto mb-3 rounded-min bg-[var(--surface-2)] border border-[var(--brand-green)]/25 flex items-center justify-center text-[var(--brand-green)]">
              <Sparkles className="w-5 h-5" />
            </div>

            {/* Heading */}
            <h2 id="gate-title" className="font-headline text-2xl sm:text-[28px] font-normal text-[var(--text)] mb-1.5 tracking-tight">
              Unlock this simulator
            </h2>

            {/* Subtitle with Brand Green price accent */}
            <p className="text-[15px] sm:text-base text-[var(--text-muted)] mb-4 leading-snug max-w-md mx-auto">
              Redeem a credit for 24-hour access, or buy credits · <span className="text-[var(--brand-green)] font-semibold">₹1,999 each</span>.
            </p>

            {/* HOW MANY CREDITS? */}
            <div className="mb-4 text-left">
              <p className="text-[13px] font-bold tracking-wider text-[var(--brand-green)] uppercase mb-2 text-center">
                How many credits?
              </p>

              {/* Three equal stacked credit option rows */}
              <div className="flex flex-col gap-2" role="radiogroup" aria-label="Select credit pack">
                {CREDIT_TIERS.map((tier) => {
                  const isSelected = selectedQty === tier.qty;
                  return (
                    <button
                      key={tier.qty}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedQty(tier.qty)}
                      className={`min-h-[48px] w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-min border text-left transition-all cursor-pointer ${isSelected
                        ? "border-2 border-[var(--brand-green)] bg-[var(--brand-tint)] text-[var(--text)] shadow-xs"
                        : "border-[var(--disabled-bg)] dark:border-white/15 bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brand-green)]/50"
                        }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected
                            ? "border-[var(--brand-green)] bg-[var(--brand-green)]"
                            : "border-[var(--text-muted)]/50"
                            }`}
                          aria-hidden="true"
                        >
                          {isSelected && <span className="w-2 h-2 rounded-full bg-[var(--on-brand-green)]" />}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[15px] sm:text-base font-semibold text-[var(--text)] leading-tight">
                            {tier.title}
                          </span>
                          <span className="block text-[13px] text-[var(--text-muted)] leading-snug">
                            {tier.subtitle}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 text-base font-semibold text-[var(--brand-green)] tabular-nums">
                        {tier.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Action Button (Get credits) */}
            <GlassButton
              type="button"
              variant="prominent"
              size="lg"
              fullWidth
              disabled={isProcessing}
              onClick={handleBuyAndUnlock}
              className="text-base"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Unlocking simulator...</span>
                </>
              ) : (
                <>
                  <span>Get credits</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </GlassButton>

            {/* Voucher Input OR Secondary Action Row */}
            {showVoucherInput ? (
              <form onSubmit={handleRedeemVoucher} className="mt-2.5 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter voucher / invite code"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    className="min-h-[44px] flex-1 px-4 py-2 text-[15px] bg-[var(--background)] border border-[var(--disabled-bg)] dark:border-white/15 rounded-min text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] focus:ring-1 focus:ring-[var(--focus-ring)]/30 uppercase font-mono tracking-wider"
                  />
                  <GlassButton
                    type="submit"
                    variant="prominent"
                    size="sm"
                    disabled={isProcessing}
                    className="rounded-min px-5 text-[15px]"
                  >
                    Apply
                  </GlassButton>
                </div>
                {voucherError && <p className="text-[13px] text-red-600 dark:text-red-400 text-left">{voucherError}</p>}
                {voucherSuccess && (
                  <p className="text-[13px] text-[var(--brand-green)] text-left flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{voucherSuccess}</span>
                  </p>
                )}
                <GlassButton
                  type="button"
                  variant="soft"
                  size="md"
                  fullWidth
                  onClick={() => router.push("/procedures")}
                  className="text-sm font-medium"
                >
                  <span>Browse Procedures</span>
                </GlassButton>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2.5">
                <GlassButton
                  type="button"
                  variant="soft"
                  size="md"
                  fullWidth
                  onClick={() => setShowVoucherInput(true)}
                  className="text-sm font-medium whitespace-nowrap"
                >
                  <Ticket className="w-4 h-4 shrink-0 text-[var(--brand-green)]" />
                  <span>Enter Voucher</span>
                </GlassButton>
                <GlassButton
                  type="button"
                  variant="soft"
                  size="md"
                  fullWidth
                  onClick={() => router.push("/procedures")}
                  className="text-sm font-medium whitespace-nowrap"
                >
                  <span>Browse Procedures</span>
                </GlassButton>
              </div>
            )}

            {/* User Sign-In Status */}
            <div className="text-[13px] text-[var(--text-muted)] mt-3.5 mb-2.5 flex flex-wrap items-center justify-center gap-x-1.5">
              <span>Signed in as {userEmail} ·</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[44px] px-1 -my-2 inline-flex items-center underline text-[var(--action-link)] hover:text-[var(--action-hover)] transition-colors cursor-pointer"
              >
                Sign out
              </button>
            </div>

            {/* Clinical Disclaimer */}
            <div className="pt-2.5 border-t border-[var(--disabled-bg)] dark:border-white/10 flex items-start gap-2 text-left text-[13px] text-[var(--text-muted)] leading-snug">
              <Shield className="w-4 h-4 mt-0.5 shrink-0 text-[var(--brand-green)]" />
              <p>
                Visualization aid only, not medical advice, and not a substitute for professional consultation. Your surgeon makes all clinical decisions.
              </p>
            </div>
          </div>
        </div>
      </div>
    );

    return (
      <div className="relative h-[100dvh] overflow-hidden bg-[var(--background)]">
        {/* Blurred Teaser Behind Paywall */}
        <SimulatorAccessContext.Provider value={false}>
          <div
            aria-hidden="true"
            className="h-full overflow-hidden pointer-events-none select-none opacity-20 blur-md"
          >
            {children}
          </div>
        </SimulatorAccessContext.Provider>
        {isClient && typeof document !== "undefined" && createPortal(overlay, document.body)}
      </div>
    );
  }

  // When unlocked, render simulator children normally
  return (
    <SimulatorAccessContext.Provider value={true}>
      {children}
    </SimulatorAccessContext.Provider>
  );
}
