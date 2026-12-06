import { Link } from '@/i18n/routing'

const variants = {
  primary: 'bg-[var(--action)] text-white editorial-primary hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)]',
  secondary: 'border border-[var(--brand-green)]/35 bg-[var(--surface)] text-[var(--brand-green)] hover:border-[var(--brand-green)] hover:bg-[var(--surface-2)]',
  sage: 'bg-[var(--brand-green)] text-[var(--on-brand-green)] hover:bg-[var(--green-hover)]',
  ghost: 'text-[var(--action-link)] hover:text-[var(--action-hover)] hover:underline underline-offset-4',
} as const

const sizes = {
  md: 'px-8 py-3 text-sm',
  lg: 'px-11 py-4 text-base',
  block: 'w-full justify-center px-6 py-4 text-center text-base',
} as const

export default function MarketingButton({
  children,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
}: {
  children: React.ReactNode
  href: string
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  className?: string
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`editorial-button inline-flex items-center gap-2 rounded-full font-sans font-semibold motion-safe:transition-colors motion-safe:duration-200 ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </Link>
  )
}
