import { Link } from '@/i18n/routing'
import { GlassButton, type GlassButtonSize, type GlassButtonVariant } from '@/components/ui/GlassButton'

const variantMap: Record<'primary' | 'secondary' | 'sage' | 'ghost', GlassButtonVariant> = {
  primary: 'prominent',
  secondary: 'soft',
  sage: 'surface',
  ghost: 'ghost',
}

const sizeMap: Record<'md' | 'lg' | 'block', { size: GlassButtonSize; extra: string }> = {
  md: { size: 'md', extra: 'px-8 py-3 text-sm' },
  lg: { size: 'lg', extra: 'px-11 py-4 text-base' },
  block: { size: 'lg', extra: 'w-full justify-center px-6 py-4 text-center text-base' },
}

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
  variant?: keyof typeof variantMap
  size?: keyof typeof sizeMap
  className?: string
  onClick?: () => void
}) {
  const mappedSize = sizeMap[size]

  return (
    <GlassButton
      asChild
      variant={variantMap[variant]}
      size={mappedSize.size}
      active={variant === 'sage'}
      fullWidth={size === 'block'}
      className={`editorial-button font-sans font-semibold ${mappedSize.extra} ${className}`}
    >
      <Link href={href} onClick={onClick}>
        {children}
      </Link>
    </GlassButton>
  )
}
