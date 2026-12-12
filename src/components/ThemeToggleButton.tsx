"use client";

import { useSyncExternalStore } from "react";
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
import { GlassButtonLayers } from "@/components/ui/GlassLayers";

const subscribeNoop = () => () => {};

function useMounted() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

export default function ThemeToggleButton({
  variant = "outline",
  size = "default",
  system = false,
  glass = false,
  className,
}: VariantProps<typeof themeTogglerButtonVariants> & {
  system?: boolean | string;
  glass?: boolean;
  className?: string;
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const withSystem = system === true || system === "true";
  const currentTheme = (mounted && theme ? theme : "light") as ThemeSelection;
  const resolved = (mounted && resolvedTheme ? resolvedTheme : "light") as Resolved;

  const iconNode = (
    <ThemeTogglerButtonIcon
      light={<HugeiconsIcon icon={Sun03Icon} strokeWidth={2} className="w-[18px] h-[18px]" />}
      dark={<HugeiconsIcon icon={Moon02Icon} strokeWidth={2} className="w-[18px] h-[18px]" />}
      system={<HugeiconsIcon icon={ComputerIcon} strokeWidth={2} className="w-[18px] h-[18px]" />}
    />
  );

  return (
    <ThemeTogglerButton
      theme={currentTheme}
      resolvedTheme={resolved}
      setTheme={setTheme}
      modes={withSystem ? ["light", "dark", "system"] : ["light", "dark"]}
      aria-label={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      variant={glass ? "ghost" : variant}
      size={size}
      className={cn(
        glass
          ? "lg-button lg-button--surface lg-button--icon min-w-[44px] min-h-[44px] rounded-full border-0 bg-transparent hover:bg-transparent dark:hover:bg-transparent text-[var(--brand-green)] hover:text-[var(--green-hover)] dark:hover:text-[var(--brand-green)]"
          : "min-w-[44px] min-h-[44px] rounded-full border border-black/5 dark:border-white/10 bg-[var(--surface)]/95 dark:bg-[var(--surface)]/95 hover:bg-[var(--surface)] dark:hover:bg-[var(--surface)] text-[var(--brand-green)] dark:text-[var(--brand-green)] hover:text-[var(--brand-green-hover)] dark:hover:text-[var(--brand-green)] shadow-level-1 transition-all cursor-pointer",
        className
      )}
    >
      {glass ? (
        <>
          <GlassButtonLayers />
          <span className="lg-button__label">{iconNode}</span>
        </>
      ) : (
        iconNode
      )}
    </ThemeTogglerButton>
  );
}
