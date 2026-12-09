'use client';

import Link from 'next/link';
import { Cpu, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { routes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { useLanguage } from '@/context/LanguageContext';

export default function TechnologySection() {
  const { t } = useLanguage();

  const techFeatures = [
    {
      icon: <Zap className="w-5 h-5 text-[var(--brand-green)]" />,
      title: t('468-Point Facial Mesh'),
      description: t('Continuous landmark tracking maps full anatomical geometry with 0.04mm RMSD sub-millimeter precision.'),
      metric: '0.04mm',
      metricLabel: t('RMSD Precision'),
    },
    {
      icon: <Cpu className="w-5 h-5 text-[var(--brand-green)]" />,
      title: t('Real-Time Browser Inference'),
      description: t('All neural networks compile down to WebGL2 fragment shaders running on your local device GPU.'),
      metric: '<200ms',
      metricLabel: t('Render Latency'),
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[var(--brand-green)]" />,
      title: t('Zero Data Egress Architecture'),
      description: t('Facial photos never transmit across remote server networks during real-time simulation.'),
      metric: '0',
      metricLabel: t('Server Roundtrips'),
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-[var(--background)] border-t border-black/5 dark:border-white/10">
      <div className="container-master">
        {/* Header */}
        <div className="grid lg:grid-cols-2 gap-8 items-end mb-16">
          <div className="space-y-3">
            <span className="text-eyebrow-master text-eyebrow-dot">
              {t('ENGINEERING & ARCHITECTURE')}
            </span>
            <h2 className="text-h2-section text-[var(--text)]">
              {t('468 landmarks. 0 server hops.')}
            </h2>
          </div>
          <div>
            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
              {t('Every simulation is powered by client-side WebGL2 neural shaders executing in browser memory. No cloud upload bottlenecks.')}
            </p>
          </div>
        </div>

        {/* 3 Stadium Cards Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {techFeatures.map((feat, idx) => (
            <div
              key={idx}
              className="bg-[var(--surface)] rounded-[32px] p-8 border border-black/5 dark:border-white/10 shadow-level-1 flex flex-col justify-between space-y-6 hover:shadow-level-2 transition-all"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-[var(--surface)] dark:bg-[var(--surface-2)] shadow-level-1 flex items-center justify-center">
                  {feat.icon}
                </div>
                <h3 className="text-h3-card text-[var(--text)]">
                  {feat.title}
                </h3>
                <p className="text-base text-[var(--text-muted)] leading-relaxed">
                  {feat.description}
                </p>
              </div>

              <div className="pt-4 border-t border-black/5 dark:border-white/10 flex items-baseline gap-2">
                <span className="text-3xl font-medium tracking-tight text-[var(--text)] font-headline">
                  {feat.metric}
                </span>
                <span className="text-[13px] text-[var(--text-muted)] font-medium">{feat.metricLabel}</span>
              </div>
            </div>
          ))}
        </div>

        {/* NVIDIA Inception Strip */}
        <div className="bg-[var(--surface)] rounded-[24px] p-6 border border-black/5 dark:border-white/10 shadow-level-1 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#76b900] flex items-center justify-center text-white text-sm font-black shrink-0">
              N
            </div>
            <div>
              <span className="text-sm sm:text-base font-bold text-[var(--text)] block">
                {t('NVIDIA Inception Program Member')}
              </span>
              <span className="text-[13px] text-[var(--text-muted)]">
                {t('Accelerating medical graphics and on-device neural rendering.')}
              </span>
            </div>
          </div>

          <Link
            href={routes.technology}
            className="min-h-[48px] px-7 py-3 rounded-full bg-[var(--action)] text-white text-base font-semibold tracking-tight hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] transition-all inline-flex items-center gap-2 shrink-0 shadow-sm"
          >
            <span>{t('Read Architecture Paper')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
