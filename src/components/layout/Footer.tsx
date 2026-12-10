'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle, ShieldCheck, Award, ArrowUpRight, Globe } from 'lucide-react';
import { footerNav } from '@/data/navigation';
import { routes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { useLanguage } from '@/context/LanguageContext';
import { GlassButton } from '@/components/ui/GlassButton';

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function Footer() {
  const { t } = useLanguage();
  const pathname = usePathname();

  // Hide footer on /simulate catalog, /login, and /patient portal pages
  if (
    pathname === '/simulate' ||
    pathname === '/simulate/' ||
    pathname === '/login' ||
    pathname === '/login/' ||
    pathname?.startsWith('/login') ||
    pathname === '/patient' ||
    pathname === '/patient/' ||
    pathname?.startsWith('/patient')
  ) {
    return null;
  }

  return (
    <footer className="bg-[var(--brand-panel)] text-white pt-16 sm:pt-20 pb-14 sm:pb-16 border-t border-white/15 overflow-x-clip">
      <div className="container-master">
        {/* Large Conversational Headline as per DESIGN.md */}
        <div className="max-w-2xl mb-12 sm:mb-16 space-y-4">
          <span className="text-eyebrow-master text-eyebrow-dot text-white/80">
            {t('CONNECT WITH FACEIFY')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white font-display">
            {t("We're always here when you need us.")}
          </h2>
          <p className="text-base sm:text-[17px] text-white/85 leading-relaxed max-w-xl">
            {t('Empowering aesthetic surgeons and patients worldwide with privacy-first visual planning tools.')}
          </p>
        </div>

        {/* 4-Column Link Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-8 sm:gap-10 lg:gap-12 pb-12 sm:pb-16">
          <div className="min-w-0">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-white/80 mb-3 font-body">
              • {t('Product')}
            </h3>
            <ul className="space-y-0.5">
              {footerNav.product.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="min-h-[44px] py-2 inline-flex items-center text-[15px] text-white/90 hover:text-white transition-colors">
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-white/80 mb-3 font-body">
              • {t('Explore')}
            </h3>
            <ul className="space-y-0.5">
              {footerNav.explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="min-h-[44px] py-2 inline-flex items-center text-[15px] text-white/90 hover:text-white transition-colors">
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-white/80 mb-3 font-body">
              • {t('Company')}
            </h3>
            <ul className="space-y-0.5">
              {footerNav.company.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="min-h-[44px] py-2 inline-flex items-center text-[15px] text-white/90 hover:text-white transition-colors">
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-white/80 mb-3 font-body">
              • {t('Need Help?')}
            </h3>
            <ul className="space-y-0.5">
              <li>
                <a
                  href={routes.external.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] py-2 max-w-full text-[15px] text-white/90 hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>{t('WhatsApp Priority')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href={routes.external.emailCeo}
                  className="min-h-[44px] py-2 max-w-full text-[15px] text-white/90 hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span className="break-all sm:break-normal leading-snug">{siteConfig.email.ceo}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href={routes.external.emailPartners}
                  className="min-h-[44px] py-2 max-w-full text-[15px] text-white/90 hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span className="break-all sm:break-normal leading-snug">{siteConfig.email.partners}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* 1px White-at-Opacity Divider */}
        <div className="border-t border-white/15 pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-[13px] text-white/85">
          <div>
            <p>{siteConfig.copyright}</p>
            <p className="mt-0.5 opacity-60">{siteConfig.legalName} • Operating as Faceify Labs.</p>
          </div>

          {/* Legal Links & Pill Selectors */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {footerNav.legal.map((item) => (
              <Link key={item.href} href={item.href} className="min-h-[44px] py-2 inline-flex items-center hover:text-white transition-colors">
                {t(item.label)}
              </Link>
            ))}

            {/* Social Icons */}
            <div className="flex items-center gap-2 pl-1">
              <GlassButton asChild variant="panelOutline" size="icon" className="w-11 h-11">
                <a
                  href={siteConfig.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              </GlassButton>
              <GlassButton asChild variant="panelOutline" size="icon" className="w-11 h-11">
                <a
                  href={siteConfig.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <LinkedinIcon className="w-4 h-4" />
                </a>
              </GlassButton>
            </div>
          </div>
        </div>

        {/* Regulatory Disclaimer */}
        <div className="mt-8 pt-6 border-t border-white/15 text-[13px] text-white/80 leading-relaxed max-w-4xl">
          {siteConfig.compliance.medicalDisclaimer} Faceify Labs is an educational visual planning tool and not regulated as a medical device. Previews are directional approximations.
        </div>
      </div>
    </footer>
  );
}
