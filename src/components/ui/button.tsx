import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import Link, { type LinkProps } from "next/link"
import { cn } from "@/lib/utils"
import { GlassButton, type GlassButtonSize, type GlassButtonVariant } from "@/components/ui/GlassButton"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "text-[var(--text)]",
        primary: "text-white",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-min",
        outline: "text-[var(--brand-green)]",
        secondary: "text-[var(--brand-green)]",
        ghost: "text-[var(--text)]",
        link: "text-[var(--action-link)] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[44px] px-5 py-2.5",
        md: "min-h-[44px] px-5 py-2.5",
        sm: "min-h-[44px] px-4 py-2",
        lg: "min-h-[48px] px-8 py-3",
        icon: "h-11 w-11",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      fullWidth: false,
    },
  },
)

function mapGlassVariant(variant: VariantProps<typeof buttonVariants>["variant"]): GlassButtonVariant {
  switch (variant) {
    case "primary":
      return "prominent"
    case "secondary":
    case "outline":
      return "soft"
    case "ghost":
      return "ghost"
    default:
      return "surface"
  }
}

function mapGlassSize(size: VariantProps<typeof buttonVariants>["size"]): GlassButtonSize {
  switch (size) {
    case "sm":
      return "sm"
    case "lg":
      return "lg"
    case "icon":
      return "icon"
    default:
      return "md"
  }
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  fullWidth?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, asChild = false, children, ...props }, ref) => {
    if (variant === "link" || variant === "destructive") {
      const Comp = asChild ? Slot : "button"
      return (
        <Comp
          className={cn(buttonVariants({ variant, size, fullWidth, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Comp>
      )
    }

    return (
      <GlassButton
        ref={ref}
        asChild={asChild}
        variant={mapGlassVariant(variant)}
        size={mapGlassSize(size)}
        fullWidth={Boolean(fullWidth)}
        className={className}
        {...props}
      >
        {children}
      </GlassButton>
    )
  },
)
Button.displayName = "Button"

interface SatelliteButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode
  href?: string
  ariaLabel?: string
}

const SatelliteButton = React.forwardRef<HTMLButtonElement, SatelliteButtonProps>(
  ({ className, children, href, ariaLabel, ...props }, ref) => {
    if (href) {
      return (
        <GlassButton asChild variant="prominent" size="md" className={className}>
          <Link href={href} aria-label={ariaLabel}>
            {children}
          </Link>
        </GlassButton>
      )
    }

    return (
      <GlassButton
        ref={ref}
        variant="prominent"
        size="md"
        className={className}
        aria-label={ariaLabel}
        {...props}
      >
        {children}
      </GlassButton>
    )
  },
)
SatelliteButton.displayName = "SatelliteButton"

export interface LinkButtonProps extends Omit<LinkProps, "className">, VariantProps<typeof buttonVariants> {
  className?: string
  children: React.ReactNode
}

const LinkButton = React.forwardRef<HTMLAnchorElement, LinkButtonProps>(
  ({ className, variant = "primary", size, fullWidth, children, ...props }, ref) => {
    if (variant === "link" || variant === "destructive") {
      return (
        <Link
          ref={ref}
          className={cn(buttonVariants({ variant, size, fullWidth, className }))}
          {...props}
        >
          {children}
        </Link>
      )
    }

    return (
      <GlassButton
        asChild
        variant={mapGlassVariant(variant)}
        size={mapGlassSize(size)}
        fullWidth={Boolean(fullWidth)}
        className={className}
      >
        <Link ref={ref} {...props}>
          {children}
        </Link>
      </GlassButton>
    )
  },
)
LinkButton.displayName = "LinkButton"

export { Button, buttonVariants, SatelliteButton, LinkButton }
