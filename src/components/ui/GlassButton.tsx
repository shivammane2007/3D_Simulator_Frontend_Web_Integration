'use client';

import { Slot, Slottable } from '@radix-ui/react-slot';
import clsx from 'clsx';
import {
  cloneElement,
  forwardRef,
  isValidElement,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import type { ReactNode } from 'react';
import {
  getGlassButtonClasses,
  GlassButtonLayers,
  type GlassButtonSize,
  type GlassButtonVariant,
} from '@/components/ui/GlassLayers';

export type { GlassButtonSize, GlassButtonVariant };

export interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Renders the single child element (such as Next Link or anchor) with Glassy UI optical layers. */
  asChild?: boolean;
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  /** Highlights filter/tab chips in Faceify brand green (`data-active="true"`). */
  active?: boolean;
  fullWidth?: boolean;
}

const REACT_LAZY = Symbol.for('react.lazy');

function isLazyNode(node: unknown): node is { _payload: Promise<ReactNode> } {
  return (
    node instanceof Object &&
    '$$typeof' in node &&
    node.$$typeof === REACT_LAZY &&
    '_payload' in node &&
    node._payload instanceof Promise
  );
}

function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === 'function') {
        ref(node);
      } else {
        (ref as React.MutableRefObject<T | null>).current = node;
      }
    }
  };
}

function withLabel(children: ReactNode) {
  if (!isValidElement<{ children?: ReactNode }>(children)) return children;

  return cloneElement(
    children,
    undefined,
    <span className="lg-button__label">{children.props.children}</span>,
  );
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      asChild = false,
      className,
      variant = 'prominent',
      size = 'md',
      active = false,
      fullWidth = false,
      type,
      disabled = false,
      onPointerLeave,
      onPointerCancel,
      onPointerDown,
      onPointerUp,
      onBlur,
      onKeyDown,
      onKeyUp,
      children,
      ...rest
    },
    forwardedRef,
  ) => {
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const bloomRef = useRef<HTMLSpanElement | null>(null);
    const ref = useMemo(() => mergeRefs(forwardedRef, buttonRef), [forwardedRef]);

    const prefersReducedMotion = useCallback(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return false;
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }, []);

    const releasePress = useCallback((target: HTMLButtonElement) => {
      target.style.setProperty('--lg-press', '0');
      target.dataset.pressed = 'false';
    }, []);

    const bloom = useCallback(
      (target: HTMLElement, x: number, y: number) => {
        const element = bloomRef.current;
        if (!element || prefersReducedMotion()) return;

        element.style.setProperty('--lg-bloom-x', `${x}px`);
        element.style.setProperty('--lg-bloom-y', `${y}px`);
        element.style.setProperty(
          '--lg-bloom-size',
          `${Math.max(target.offsetWidth, target.offsetHeight) * 2.4}px`,
        );
        element.animate?.(
          [
            { opacity: 0, transform: 'scale(0.08)' },
            { opacity: 1, transform: 'scale(0.42)', offset: 0.16 },
            { opacity: 0, transform: 'scale(1)' },
          ],
          { duration: 700, easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)' },
        );
      },
      [prefersReducedMotion],
    );

    const handlePointerLeave = useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerLeave?.(event);
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        releasePress(event.currentTarget);
      },
      [onPointerLeave, releasePress],
    );

    const handlePointerCancel = useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerCancel?.(event);
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        releasePress(event.currentTarget);
      },
      [onPointerCancel, releasePress],
    );

    const handlePointerDown = useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || disabled) return;

        const target = event.currentTarget;
        const bounds = target.getBoundingClientRect();
        const scale = bounds.width / Math.max(target.offsetWidth, 1) || 1;

        target.setPointerCapture?.(event.pointerId);
        target.style.setProperty('--lg-press', '1');
        target.dataset.pressed = 'true';
        bloom(target, (event.clientX - bounds.left) / scale, (event.clientY - bounds.top) / scale);
      },
      [bloom, disabled, onPointerDown],
    );

    const handlePointerUp = useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerUp?.(event);
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        event.currentTarget.style.setProperty('--lg-press', '0');
        event.currentTarget.dataset.pressed = 'false';
      },
      [onPointerUp],
    );

    const handleBlur = useCallback(
      (event: React.FocusEvent<HTMLButtonElement>) => {
        onBlur?.(event);
        releasePress(event.currentTarget);
      },
      [onBlur, releasePress],
    );

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled) return;

        if (event.key === ' ' || event.key === 'Enter') {
          const target = event.currentTarget;
          target.style.setProperty('--lg-press', '1');
          target.dataset.pressed = 'true';
          if (!event.repeat) bloom(target, target.offsetWidth / 2, target.offsetHeight / 2);
        }
      },
      [bloom, disabled, onKeyDown],
    );

    const handleKeyUp = useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyUp?.(event);
        if (event.key === ' ' || event.key === 'Enter') {
          event.currentTarget.style.setProperty('--lg-press', '0');
          event.currentTarget.dataset.pressed = 'false';
        }
      },
      [onKeyUp],
    );

    useEffect(() => {
      if (disabled && buttonRef.current) releasePress(buttonRef.current);
    }, [disabled, releasePress]);

    const slotted = asChild && isLazyNode(children) ? use(children._payload) : children;
    const Component = asChild ? Slot : 'button';

    return (
      <Component
        {...rest}
        ref={ref}
        type={asChild ? type : (type ?? 'button')}
        disabled={asChild ? undefined : disabled}
        aria-disabled={disabled ? 'true' : rest['aria-disabled']}
        data-active={active ? 'true' : undefined}
        data-pressed="false"
        className={clsx(getGlassButtonClasses({ variant, size, fullWidth, className }))}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
      >
        <GlassButtonLayers bloomRef={bloomRef} />
        {asChild ? (
          <Slottable>{withLabel(slotted)}</Slottable>
        ) : (
          <span className="lg-button__label">{children}</span>
        )}
      </Component>
    );
  },
);

GlassButton.displayName = 'GlassButton';

export default GlassButton;
