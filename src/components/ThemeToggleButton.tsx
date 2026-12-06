"use client";

import { type VariantProps } from "class-variance-authority";
import {
  ThemeTogglerButton,
  ThemeTogglerButtonIcon,
  type Resolved,
  type ThemeSelection,
  themeTogglerButtonVariants,
} from "@/components/animate-ui/buttons/theme-toggler";
import {
  ComputerIcon,
  Moon02Icon,
  Sun03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export default function ThemeToggleButton({
  variant = "outline",
  size = "default",
  system = false,
  className,
}: VariantProps<typeof themeTogglerButtonVariants> & {
  system?: boolean | string;
  className?: string;
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const withSystem = system === true || system === "true";
  const currentTheme = (theme ?? "light") as ThemeSelection;
  const resolved = (resolvedTheme ?? "light") as Resolved;

  return (
    <ThemeTogglerButton
      theme={currentTheme}
      resolvedTheme={resolved}
      setTheme={setTheme}
      modes={withSystem ? ["light", "dark", "system"] : ["light", "dark"]}
      aria-label={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      variant={variant}
      size={size}
      className={cn(
        "min-w-[44px] min-h-[44px] rounded-full border border-black/5 dark:border-white/10 bg-[var(--surface)]/95 dark:bg-[var(--surface)]/95 hover:bg-[var(--surface)] dark:hover:bg-[var(--surface)] text-[var(--brand-green)] dark:text-[var(--brand-green)] hover:text-[var(--brand-green-hover)] dark:hover:text-[var(--brand-green)] shadow-level-1 transition-all cursor-pointer",
        className
      )}
    >
      <ThemeTogglerButtonIcon
        light={<HugeiconsIcon icon={Sun03Icon} strokeWidth={2} className="w-[18px] h-[18px]" />}
        dark={<HugeiconsIcon icon={Moon02Icon} strokeWidth={2} className="w-[18px] h-[18px]" />}
        system={<HugeiconsIcon icon={ComputerIcon} strokeWidth={2} className="w-[18px] h-[18px]" />}
      />
    </ThemeTogglerButton>
  );
}
