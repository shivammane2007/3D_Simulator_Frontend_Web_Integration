'use client';

import { useSyncExternalStore } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import PushpinTearFooter from '@/components/ui/pushpin-tear-footer';
import { footerNav } from '@/data/navigation';
import { routes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { useLanguage } from '@/context/LanguageContext';

const emptySubscribe = () => () => {};

export default function Footer() {
  const { t } = useLanguage();
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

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

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <PushpinTearFooter
      eyebrow={t('CONNECT WITH FACEIFY')}
      headline={t("We're always here when you need us.")}
      description={t(
        'Empowering aesthetic surgeons and patients worldwide with privacy-first visual planning tools.'
      )}
      brand={siteConfig.name}
      name={siteConfig.operatingAs}
      logoHref={routes.home}
      logo={
        <Image
          src="/logo-dark.svg"
          alt={siteConfig.name}
          width={160}
          height={36}
          className="h-9 w-auto object-contain"
        />
      }
      email={siteConfig.email.ceo}
      status={{
        label: t('Privacy-first · Browser-native simulation'),
        href: routes.trust,
      }}
      timeZone="Asia/Kolkata"
      timeLabel="IST"
      socials={[
        { icon: 'ig', label: 'Instagram', href: siteConfig.social.instagram, external: true },
        { icon: 'linkedin', label: 'LinkedIn', href: siteConfig.social.linkedin, external: true },
      ]}
      columns={[
        {
          title: t('Product'),
          links: footerNav.product.map((item) => ({
            label: t(item.label),
            href: item.href,
          })),
        },
        {
          title: t('Explore'),
          links: footerNav.explore.map((item) => ({
            label: t(item.label),
            href: item.href,
          })),
        },
        {
          title: t('Company'),
          links: footerNav.company.map((item) => ({
            label: t(item.label),
            href: item.href,
          })),
        },
        {
          title: t('Need Help?'),
          links: [
            {
              label: t('WhatsApp Priority'),
              href: routes.external.whatsapp,
              external: true,
            },
            {
              label: siteConfig.email.ceo,
              href: routes.external.emailCeo,
              external: true,
            },
            {
              label: siteConfig.email.partners,
              href: routes.external.emailPartners,
              external: true,
            },
          ],
        },
      ]}
      legalLinks={footerNav.legal.map((item) => ({
        label: t(item.label),
        href: item.href,
      }))}
      copyright={siteConfig.copyright}
      legalEntity={`${siteConfig.legalName} • Operating as Faceify Labs.`}
      disclaimer={`${siteConfig.compliance.medicalDisclaimer} Faceify Labs is an educational visual planning tool and not regulated as a medical device. Previews are directional approximations.`}
      sheet={isDark ? '#2F574C' : '#3D6B5E'}
      paper={isDark ? '#151D1B' : '#FAF7F2'}
      sheetInk="#FFFFFF"
      paperInk={isDark ? '#F2EEE7' : '#0A0F1A'}
      paperMutedInk={isDark ? '#A7B0AC' : '#5B5F66'}
      seed={7}
    />
  );
}
