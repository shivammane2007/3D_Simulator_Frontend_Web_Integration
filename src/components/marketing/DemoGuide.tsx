"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "@/i18n/messages";
import { Link } from "@/i18n/routing";
import { openDemoModal } from "@/lib/analytics";

interface DemoGuideProps {
  defaultTab?: "patient" | "surgeon";
}

type TabId = "patient" | "surgeon";

export default function DemoGuide({ defaultTab = "patient" }: DemoGuideProps) {
  const t = useTranslations("demoGuide");
  const [activeTab, setActiveTab] = useState<TabId>(defaultTab);
  const [videoLoaded, setVideoLoaded] = useState<Record<TabId, boolean>>({
    patient: false,
    surgeon: false,
  });

  const patientSteps = t.raw("patientSteps") as string[];
  const surgeonSteps = t.raw("surgeonSteps") as string[];

  // Auto-hide the loading spinner after 8s in case the video never fires onLoadedData
  useEffect(() => {
    if (videoLoaded[activeTab]) return;
    const timer = setTimeout(() => {
      setVideoLoaded((prev) => ({ ...prev, [activeTab]: true }));
    }, 8000);
    return () => clearTimeout(timer);
  }, [activeTab, videoLoaded]);

  return (
    <section className="relative bg-[var(--surface-2)] py-20 sm:py-24 px-4 overflow-x-clip border-y border-black/5 dark:border-white/10">
      {/* Subtle decorative radial glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full dg-aurora-1 opacity-40 dark:opacity-70"
          style={{
            background: "radial-gradient(circle, rgba(61,107,94,0.12) 0%, transparent 70%)",
            filter: "blur(70px)",
          }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-[420px] h-[420px] rounded-full dg-aurora-2 opacity-40 dark:opacity-70"
          style={{
            background: "radial-gradient(circle, rgba(0,173,156,0.10) 0%, transparent 70%)",
            filter: "blur(65px)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section label + heading */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-3">
            <span
              className="w-2 h-2 rounded-full bg-[var(--brand-green)]"
              aria-hidden="true"
            />
            <p className="text-[var(--brand-green)] text-[13px] font-bold tracking-widest uppercase">
              {t("sectionLabel")}
            </p>
            <span
              className="w-2 h-2 rounded-full bg-[var(--brand-green)]"
              aria-hidden="true"
            />
          </div>
          <h2 className="text-3xl md:text-4xl font-normal font-headline text-[var(--text)] mb-4">
            {t("heading")}
          </h2>
          <p className="text-[var(--text-muted)] text-base sm:text-[17px] max-w-2xl mx-auto leading-relaxed">
            {t("subheading")}
          </p>
        </div>

        {/* Tab switcher */}
        <div
          role="tablist"
          aria-label="Demo guide tabs"
          className="flex justify-center gap-3 mb-10"
        >
          {(["patient", "surgeon"] as TabId[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls={`tabpanel-${tab}`}
              id={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`min-h-[44px] px-7 py-2.5 rounded-full text-sm sm:text-base font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 ${
                activeTab === tab
                  ? "bg-[var(--brand-green)] text-[var(--on-brand-green)] shadow-sm"
                  : "bg-[var(--surface)] border border-black/10 dark:border-white/15 text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--brand-green)]/45"
              }`}
            >
              {tab === "patient" ? t("patientTab") : t("surgeonTab")}
            </button>
          ))}
        </div>

        {/* Tab panels */}
        {(["patient", "surgeon"] as TabId[]).map((tab) => (
          <div
            key={tab}
            id={`tabpanel-${tab}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            hidden={activeTab !== tab}
            className={activeTab === tab ? "block" : ""}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              {/* Video container */}
              {activeTab === tab && (
                <div className="border-flow-wrap rounded-subcard">
                  <div className="relative rounded-subcard overflow-hidden shadow-level-2 border border-black/10 dark:border-white/15 aspect-video bg-[var(--surface)]">
                    <div
                      className="absolute inset-0 rounded-subcard pointer-events-none z-10"
                      style={{
                        boxShadow: "inset 0 0 32px rgba(61,107,94,0.08)",
                      }}
                      aria-hidden="true"
                    />
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="none"
                      className="w-full h-full rounded-subcard object-cover"
                      aria-label={tab === "patient" ? t("patientHeading") : t("surgeonHeading")}
                      onLoadedData={() =>
                        setVideoLoaded((prev) => ({ ...prev, [tab]: true }))
                      }
                      onError={() =>
                        setVideoLoaded((prev) => ({ ...prev, [tab]: true }))
                      }
                    >
                      <source src={`/demos/faceifylabs-${tab}-guide.webm`} type="video/webm" />
                      <source src={`/demos/faceifylabs-${tab}-guide.mp4`} type="video/mp4" />
                    </video>
                    {/* Fallback shown while video loads */}
                    {!videoLoaded[tab] && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 bg-[var(--surface)]/80">
                        <div className="text-center">
                          <div className="w-12 h-12 rounded-full border-2 border-[var(--brand-green)]/30 border-t-[var(--brand-green)] animate-spin mx-auto mb-3" />
                          <p className="text-[var(--text-muted)] text-[13px] font-body">Loading demo…</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Content — headline + steps + CTA */}
              <div>
                <h3 className="text-2xl md:text-3xl font-normal font-headline text-[var(--text)] mb-3">
                  {tab === "patient" ? t("patientHeading") : t("surgeonHeading")}
                </h3>
                <p className="text-[var(--text-muted)] text-base sm:text-[17px] mb-8 leading-relaxed">
                  {tab === "patient" ? t("patientSubheading") : t("surgeonSubheading")}
                </p>

                {/* Steps with connecting lines */}
                <ol className="relative mb-10">
                  {(tab === "patient" ? patientSteps : surgeonSteps).map(
                    (step, i, arr) => (
                      <li key={i} className="flex items-start gap-4 relative">
                        {/* Step number + connector line column */}
                        <div className="flex flex-col items-center flex-shrink-0">
                          <span
                            className="dg-step-num w-8 h-8 rounded-full border border-[var(--brand-green)]/35 bg-[var(--surface)] text-[var(--brand-green)] text-[13px] font-bold flex items-center justify-center mt-0.5 relative z-10 shadow-2xs"
                          >
                            {i + 1}
                          </span>
                          {/* Connecting line between steps — not rendered after the last item */}
                          {i < arr.length - 1 && (
                            <div
                              className="w-px flex-1 min-h-[1.75rem] mt-1 mb-1 bg-[var(--teal-decor)]/45"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        {/* Step text — padded bottom only when connector is present */}
                        <div className={i < arr.length - 1 ? "pb-4" : ""}>
                          <span className="text-[var(--text)] text-base leading-relaxed">
                            {step}
                          </span>
                        </div>
                      </li>
                    )
                  )}
                </ol>

                {tab === "patient" ? (
                  <Link
                    href="/login"
                    className="shimmer-btn min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold rounded-full transition-colors cursor-pointer shadow-sm"
                  >
                    {t("patientCta")}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openDemoModal("demo-guide-surgeon")}
                    className="shimmer-btn min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold rounded-full transition-colors cursor-pointer shadow-sm"
                  >
                    {t("surgeonCta")}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes dg-aurora-pulse {
            0%, 100% { opacity: 0.75; transform: scale(1); }
            50%       { opacity: 1;   transform: scale(1.08); }
          }
          .dg-aurora-1 { animation: dg-aurora-pulse 8s ease-in-out infinite; }
          .dg-aurora-2 { animation: dg-aurora-pulse 10s ease-in-out infinite 2.5s; }
        }
      `}</style>
    </section>
  );
}
