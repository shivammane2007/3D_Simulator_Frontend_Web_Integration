import { Slot } from '@radix-ui/react-slot';
import clsx from 'clsx';
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type ReactNode,
} from 'react';

export interface GlassBreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Encloses breadcrumbs inside a compact liquid-glass pill bar. Defaults to true. */
  glassBar?: boolean;
  children: ReactNode;
}

export const GlassBreadcrumb = forwardRef<HTMLElement, GlassBreadcrumbProps>(
  ({ className, glassBar = true, children, ...props }, forwardedRef) => (
    <nav
      aria-label="Breadcrumb"
      {...props}
      ref={forwardedRef}
      className={clsx('lg-breadcrumb', glassBar && 'lg-breadcrumb--bar', className)}
    >
      <ol className="lg-breadcrumb-list">{children}</ol>
    </nav>
  ),
);

GlassBreadcrumb.displayName = 'GlassBreadcrumb';

export const GlassBreadcrumbList = forwardRef<
  HTMLOListElement,
  HTMLAttributes<HTMLOListElement>
>(({ className, ...props }, forwardedRef) => (
  <ol
    {...props}
    ref={forwardedRef}
    className={clsx('lg-breadcrumb-list', className)}
  />
));

GlassBreadcrumbList.displayName = 'GlassBreadcrumbList';

export const GlassBreadcrumbItem = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(
  ({ className, children, ...props }, forwardedRef) => (
    <li {...props} ref={forwardedRef} className={clsx('lg-breadcrumb-item', className)}>
      {children}
      <span aria-hidden="true" className="lg-breadcrumb-separator">
        <svg viewBox="0 0 20 20">
          <path
            d="M7.5 4.5l5.5 5.5-5.5 5.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      </span>
    </li>
  ),
);

GlassBreadcrumbItem.displayName = 'GlassBreadcrumbItem';

export interface GlassBreadcrumbLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean;
}

export const GlassBreadcrumbLink = forwardRef<HTMLAnchorElement, GlassBreadcrumbLinkProps>(
  ({ asChild = false, className, ...props }, forwardedRef) => {
    const Comp = asChild ? Slot : 'a';
    return (
      <Comp
        {...props}
        ref={forwardedRef}
        className={clsx('lg-breadcrumb-link', className)}
      />
    );
  },
);

GlassBreadcrumbLink.displayName = 'GlassBreadcrumbLink';

export const GlassBreadcrumbPage = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, children, ...props }, forwardedRef) => (
    <span
      aria-current="page"
      {...props}
      ref={forwardedRef}
      className={clsx('lg-breadcrumb-page', className)}
    >
      <span className="lg-breadcrumb-page-text">{children}</span>
    </span>
  ),
);

GlassBreadcrumbPage.displayName = 'GlassBreadcrumbPage';

export const GlassBreadcrumbEllipsis = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, forwardedRef) => (
  <button
    type="button"
    aria-label="More pages"
    {...props}
    ref={forwardedRef}
    className={clsx('lg-breadcrumb-ellipsis', className)}
  >
    <svg aria-hidden="true" viewBox="0 0 20 20">
      <path
        d="M4.5 10h.01M10 10h.01M15.5 10h.01"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
    </svg>
  </button>
));

GlassBreadcrumbEllipsis.displayName = 'GlassBreadcrumbEllipsis';
