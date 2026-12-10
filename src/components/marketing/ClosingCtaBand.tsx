import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { GlassButton } from '@/components/ui/GlassButton'

/** The sage closing band. Wording comes from the caller so pages can share it. */
export default function ClosingCtaBand({
  heading,
  primary,
  secondary,
}: {
  heading: ReactNode
  primary: { href: string; label: string; ariaLabel?: string }
  secondary?: { href: string; label: string; ariaLabel?: string }
}) {
  return (
    <section className="bg-[var(--brand-panel)]">
      <div className="editorial-container mx-auto flex flex-col items-start gap-8 px-5 py-16 md:px-8 md:py-24">
        <h2 className="editorial-heading max-w-3xl text-balance font-headline font-normal tracking-[-0.02em] text-white">
          {heading}
        </h2>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <GlassButton
            asChild
            variant="panelPrimary"
            size="lg"
            className="px-7 py-3.5 text-sm font-semibold focus-visible:ring-white focus-visible:ring-offset-[var(--brand-panel)]"
          >
            <Link
              href={primary.href}
              aria-label={primary.ariaLabel ?? primary.label}
            >
              {primary.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </GlassButton>
          {secondary && (
            <GlassButton
              asChild
              variant="panelOutline"
              size="lg"
              className="px-7 py-3.5 text-sm font-semibold focus-visible:ring-white focus-visible:ring-offset-[var(--brand-panel)]"
            >
              <Link
                href={secondary.href}
                aria-label={secondary.ariaLabel ?? secondary.label}
              >
                {secondary.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </GlassButton>
          )}
        </div>
      </div>
    </section>
  )
}
