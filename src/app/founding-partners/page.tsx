'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Check, ArrowRight, Award } from 'lucide-react';
import { foundingPartnerBenefits } from '@/data/pricing';
import { routes } from '@/config/routes';

export default function FoundingPartnersPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    clinicName: '',
    email: '',
    phone: '',
    location: '',
    caseVolume: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-[var(--background)] min-h-screen pt-14 md:pt-20 pb-20 space-y-12">
      {/* Header Banner (Inverted Stadium Container) */}
      <div className="container-master">
        <div className="bg-[var(--brand-panel)] text-white rounded-[40px] p-8 md:p-14 relative overflow-hidden shadow-level-2 border border-white/10">
          {/* Subtle Teal Glow Ambient Effect */}
          <div
            className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-[120px] pointer-events-none opacity-25 bg-[var(--teal-decor)]"
            aria-hidden="true"
          />

          <div className="max-w-3xl space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>Exclusive 2026 Cohort</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white font-display leading-tight">
              Founding Clinical Partner{' '}
              <span className="italic font-medium text-white underline decoration-[var(--teal-decor)] underline-offset-4">
                Program.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-white/70 leading-relaxed font-normal">
              We are partnering with an exclusive cohort of board-certified plastic surgeons and clinic leaders to shape the future of browser-native and spatial 3D surgical visualization.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content & Application Section */}
      <div className="container-master">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Program Perks (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-eyebrow-master text-eyebrow-dot text-[var(--brand-green)]">
                Cohort Privileges
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] font-display">
                Why join as a Founding Partner?
              </h2>
            </div>

            {/* Raised Card for Benefits */}
            <div className="bg-[var(--surface)] p-8 rounded-[32px] border border-black/5 dark:border-white/10 shadow-level-1 space-y-5">
              <ul className="space-y-4">
                {foundingPartnerBenefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-3.5 text-sm font-medium text-[var(--text)]">
                    <div className="w-5 h-5 rounded-full bg-[var(--brand-green)]/10 text-[var(--brand-green)] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span className="leading-snug">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Spatial Preview Notice Card */}
            <div className="p-7 rounded-[32px] bg-[var(--surface)] border border-black/5 dark:border-white/10 shadow-level-1 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-green)]">
                <Award className="w-4 h-4 text-[var(--brand-green)]" />
                <span>3D Spatial Headset Beta</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Surgeons in the Founding Partner cohort will be the first to test spatial 3D inspection on Apple Vision Pro and Meta Quest headsets, allowing surgeons to walk around patient meshes in physical consultation space.
              </p>
            </div>
          </div>

          {/* Right: Application Form (7 cols) */}
          <div className="lg:col-span-7 bg-[var(--surface)] p-8 sm:p-12 rounded-[40px] border border-black/5 dark:border-white/10 shadow-level-1 space-y-6">
            <div className="space-y-2">
              <span className="text-eyebrow-master text-eyebrow-dot text-[var(--brand-green)]">
                Cohort Application
              </span>
              <h3 className="text-2xl font-bold tracking-tight text-[var(--text)] font-display">
                Apply for Founding Cohort
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Limited seats available. Applications evaluated on clinical focus and case volume.
              </p>
            </div>

            {submitted ? (
              <div className="p-10 rounded-[32px] bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[var(--brand-green)] text-[var(--on-brand-green)] flex items-center justify-center mx-auto shadow-sm">
                  <Check className="w-7 h-7 stroke-[3]" />
                </div>
                <h4 className="text-xl font-bold text-[var(--text)] font-display">
                  Application Submitted
                </h4>
                <p className="text-sm text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  Thank you. A founding team member will contact you personally within 24 hours to schedule an executive briefing.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[var(--text)] block">
                      Full Name &amp; Title
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Dr. Alexander Wright, MD"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-h-[44px] px-4 py-3 rounded-[20px] border border-black/10 dark:border-white/15 text-base text-[var(--text)] bg-[var(--background)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[var(--text)] block">
                      Clinic / Hospital Name
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Apex Aesthetic Surgery"
                      value={formData.clinicName}
                      onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
                      className="w-full min-h-[44px] px-4 py-3 rounded-[20px] border border-black/10 dark:border-white/15 text-base text-[var(--text)] bg-[var(--background)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[var(--text)] block">
                      Work Email
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="surgeon@clinic.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full min-h-[44px] px-4 py-3 rounded-[20px] border border-black/10 dark:border-white/15 text-base text-[var(--text)] bg-[var(--background)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[var(--text)] block">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      placeholder="+66 95 751 9638"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full min-h-[44px] px-4 py-3 rounded-[20px] border border-black/10 dark:border-white/15 text-base text-[var(--text)] bg-[var(--background)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[var(--text)] block">
                      Location (City, Country)
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Seoul, South Korea"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full min-h-[44px] px-4 py-3 rounded-[20px] border border-black/10 dark:border-white/15 text-base text-[var(--text)] bg-[var(--background)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[var(--text)] block">
                      Monthly Consultation Volume
                    </label>
                    <select
                      value={formData.caseVolume}
                      onChange={(e) => setFormData({ ...formData, caseVolume: e.target.value })}
                      className="w-full min-h-[44px] px-4 py-3 rounded-[20px] border border-black/10 dark:border-white/15 text-base text-[var(--text)] bg-[var(--background)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors cursor-pointer"
                    >
                      <option value="">Select volume...</option>
                      <option value="1-25">1 – 25 consultations / mo</option>
                      <option value="25-75">25 – 75 consultations / mo</option>
                      <option value="75+">75+ consultations / mo</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] py-3.5 rounded-full bg-[var(--action)] text-white hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-base font-semibold tracking-tight shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Apply for Founding Cohort</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
