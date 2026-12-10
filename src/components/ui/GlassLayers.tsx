import clsx from 'clsx';

export type GlassButtonVariant =
  | 'prominent'
  | 'soft'
  | 'surface'
  | 'panelPrimary'
  | 'panelOutline'
  | 'darkOAuth'
  | 'danger'
  | 'dangerOutline'
  | 'ghost';

export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export const GLASS_VARIANT_CLASS: Record<GlassButtonVariant, string> = {
  prominent: 'lg-button--prominent',
  soft: 'lg-button--soft',
  surface: 'lg-button--surface',
  panelPrimary: 'lg-button--panel-primary',
  panelOutline: 'lg-button--panel-outline',
  darkOAuth: 'lg-button--dark-oauth',
  danger: 'lg-button--danger',
  dangerOutline: 'lg-button--danger-outline',
  ghost: 'lg-button--ghost',
};

export const GLASS_SIZE_CLASS: Record<GlassButtonSize, string> = {
  sm: 'lg-button--sm',
  md: 'lg-button--md',
  lg: 'lg-button--lg',
  icon: 'lg-button--icon',
};

export function getGlassButtonClasses({
  variant = 'surface',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}) {
  return clsx(
    'lg-button',
    GLASS_VARIANT_CLASS[variant],
    GLASS_SIZE_CLASS[size],
    fullWidth && 'w-full',
    className,
  );
}

/**
 * Pure optical glass layer stack. Safe for both interactive GlassButton
 * and non-interactive visual button spans nested inside outer <Link> cards
 * (avoids nested interactive elements while preserving identical glass physics).
 */
export function GlassButtonLayers({
  bloomRef,
}: {
  bloomRef?: React.RefObject<HTMLSpanElement | null>;
} = {}) {
  return (
    <span className="lg-button__layers" aria-hidden="true">
      <span className="lg-button__light" />
      <span className="lg-button__distortion" />
      <span className="lg-button__tint" />
      <span className="lg-button__shine" />
      <span ref={bloomRef} className="lg-button__bloom" />
      <span className="lg-button__rim" />
    </span>
  );
}
