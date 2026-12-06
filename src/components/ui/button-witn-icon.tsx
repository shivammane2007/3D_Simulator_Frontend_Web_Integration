import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowUpRight } from "lucide-react";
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

  if (href) {
    return (
      <Button
        asChild
        className={cn(
          "relative text-sm font-semibold rounded-full h-12 p-1 ps-6 pe-14 group transition-all duration-500 hover:ps-14 hover:pe-6 w-fit overflow-hidden cursor-pointer",
          className
        )}
        {...props}
      >
        <Link href={href}>
          {content}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      className={cn(
        "relative text-sm font-medium rounded-full h-12 p-1 ps-6 pe-14 group transition-all duration-500 hover:ps-14 hover:pe-6 w-fit overflow-hidden cursor-pointer",
        className
      )}
      {...props}
    >
      {content}
    </Button>
  );
};

const ButtonWithIconDemo = () => {
  return (
    <Button className="relative text-sm font-medium rounded-full h-12 p-1 ps-6 pe-14 group transition-all duration-500 hover:ps-14 hover:pe-6 w-fit overflow-hidden cursor-pointer">
      <span className="relative z-10 transition-all duration-500">
        Let&apos;s Collaborate
      </span>
      <div className="absolute right-1 w-10 h-10 bg-background text-foreground rounded-full flex items-center justify-center transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45">
        <ArrowUpRight size={16} />
      </div>
    </Button>
  );
};

export default ButtonWithIconDemo;

