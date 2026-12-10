import * as React from "react";
import Link from "next/link";
import { GlassButton } from "@/components/ui/GlassButton";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonWithIconProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  text?: string;
  icon?: React.ReactNode;
  iconClassName?: string;
  asChild?: boolean;
}

export const ButtonWithIcon = ({
  href,
  text,
  children,
  className,
  icon,
  iconClassName,
  ...props
}: ButtonWithIconProps) => {
  const content = (
    <>
      <span className="relative z-10 transition-all duration-500">
        {children || text || "Let's Collaborate"}
      </span>
      <div
        className={cn(
          "absolute right-1 w-10 h-10 bg-white text-[var(--action)] rounded-full flex items-center justify-center transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45 shadow-sm",
          iconClassName
        )}
      >
        {icon || <ArrowUpRight size={16} />}
      </div>
    </>
  );

  const sharedClass = cn(
    "relative text-sm font-semibold rounded-full h-12 p-1 ps-6 pe-14 group transition-all duration-500 hover:ps-14 hover:pe-6 w-fit cursor-pointer",
    className
  );

  if (href) {
    return (
      <GlassButton
        asChild
        variant="prominent"
        size="md"
        className={sharedClass}
        {...props}
      >
        <Link href={href}>{content}</Link>
      </GlassButton>
    );
  }

  return (
    <GlassButton
      variant="prominent"
      size="md"
      className={sharedClass}
      {...props}
    >
      {content}
    </GlassButton>
  );
};

const ButtonWithIconDemo = () => {
  return (
    <GlassButton
      variant="prominent"
      size="md"
      className="relative text-sm font-medium rounded-full h-12 p-1 ps-6 pe-14 group transition-all duration-500 hover:ps-14 hover:pe-6 w-fit cursor-pointer"
    >
      <span className="relative z-10 transition-all duration-500">
        Let&apos;s Collaborate
      </span>
      <div className="absolute right-1 w-10 h-10 bg-white text-[var(--action)] rounded-full flex items-center justify-center transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45 shadow-sm">
        <ArrowUpRight size={16} />
      </div>
    </GlassButton>
  );
};

export default ButtonWithIconDemo;
