"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * Pushpin Tear Footer — a site footer staged as a torn poster sheet.
 * Top chrome, headline copy, navigation columns, and utilities sit cleanly on
 * the upper colored sheet; a dynamic SVG tear ridge and 3D glossy pushpin anchor
 * the seam between sheet and exposed paper underneath; legal links, copyright,
 * brand wordmark, and disclaimers rest cleanly on the exposed paper layer.
 */

// #region tear
export type Flap = {
  at: number;
  span: number;
  len: number;
  skew: number;
  dir: number;
  jag: number[];
};
export type Tear = {
  ys: number[];
  rim: number[];
  lag: number[];
  flaps: Flap[];
};

export const RIDGE_N = 84;
/** Off-screen start: the ridge begins below the bottom edge, so the sheet is whole. */
export const START = 1.06;
export const FLAPS = 6;

const clamp01 = (v: number) =>
  Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0;

/** mulberry32 — small, seedable, the same tear for the same seed everywhere. */
export function rng(seed: number) {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 0) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ridge x positions, shared by every seed so one tear can morph into another. */
export const XS: number[] = (() => {
  const r = rng(911);
  const out: number[] = [];
  for (let i = 0; i < RIDGE_N; i++) {
    const u = i / (RIDGE_N - 1);
    const j = i > 0 && i < RIDGE_N - 1 ? (r() - 0.5) * (0.8 / RIDGE_N) : 0;
    out.push(-0.02 + u * 1.04 + j);
  }
  return out;
})();

/** Normalized tear profile range [0..1] per ridge sample. */
export function ridgeFloor(x: number) {
  const d = Math.abs(x - 0.5);
  if (d < 0.13) return 0.04;
  if (d < 0.25) return 0.14;
  return 0.28;
}

export function makeTear(seed: number, n = RIDGE_N): Tear {
  const r = rng(seed);
  const ph = [r() * 6.283, r() * 6.283, r() * 6.283];
  const ys: number[] = [];
  const rim: number[] = [];
  const lag: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = XS[Math.min(i, XS.length - 1)];
    const d = Math.min(1, Math.abs(x - 0.5) * 2);
    // Mountain crest centered under the pushpin, sloping down symmetrically
    const base = 0.08 + 0.78 * Math.pow(d, 1.35);
    const wander =
      (0.06 * Math.sin(x * 7 + ph[0]) +
        0.045 * Math.sin(x * 13 + ph[1]) +
        0.03 * Math.sin(x * 29 + ph[2])) *
      (0.45 + 0.55 * d);
    const spike = r() < 0.16 ? 2.1 : 1;
    const jag = (r() - 0.5) * 0.065 * spike;
    ys.push(Math.min(0.96, Math.max(ridgeFloor(x), base + wander + jag)));
    rim.push(1.4 + r() * 3.4);
    lag.push(
      Math.min(
        0.48,
        d * 0.4 + 0.04 + 0.03 * Math.sin(x * 23 + ph[1]) + r() * 0.012
      )
    );
  }

  const slots = [0.05, 0.19, 0.33, 0.67, 0.81, 0.95];
  const up = r() < 0.5 ? [2, 4] : [1, 3];
  const flaps: Flap[] = slots.map((slot, k) => {
    const x = slot + (r() - 0.5) * 0.05;
    const span = 3 + Math.floor(r() * 5);
    const at = Math.max(0, Math.min(n - 1 - span, Math.round(x * (n - 1))));
    const dir = up.includes(k) ? -1 : 1;
    const outer = k === 0 || k === slots.length - 1;
    const len =
      dir < 0
        ? 0.025 + r() * 0.02
        : outer
          ? 0.075 + r() * 0.035
          : 0.042 + r() * 0.04;
    return {
      at,
      span,
      len,
      skew: (r() - 0.5) * 1.1,
      dir,
      jag: [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5],
    };
  });
  return { ys, rim, lag, flaps };
}

export function easeTear(t: number) {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  const c1 = 0.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export function flapPoly(
  ysPx: number[],
  f: Flap,
  W: number,
  flapScaleH: number,
  open: number
) {
  const b = Math.min(ysPx.length - 1, f.at + f.span);
  const top: number[][] = [];
  for (let k = f.at; k <= b; k++) top.push([XS[k] * W, ysPx[k]]);
  const A = top[0];
  const B = top[top.length - 1];
  const mx = (A[0] + B[0]) / 2;
  const my = (A[1] + B[1]) / 2;
  const L = f.len * flapScaleH * Math.max(0, open);
  const tip = [mx + f.skew * L, my + f.dir * L];
  const side = (P: number[], Q: number[], j0: number, j1: number) => {
    const dx = Q[0] - P[0];
    const dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    return [
      [
        P[0] + dx / 3 + nx * j0 * 0.22 * L,
        P[1] + dy / 3 + ny * j0 * 0.22 * L,
      ],
      [
        P[0] + (dx * 2) / 3 + nx * j1 * 0.22 * L,
        P[1] + (dy * 2) / 3 + ny * j1 * 0.22 * L,
      ],
    ];
  };
  return [
    ...top,
    ...side(B, tip, f.jag[0], f.jag[1]),
    tip,
    ...side(tip, A, f.jag[2], f.jag[3]),
  ];
}

const n1 = (v: number) => Math.round(v * 10) / 10;

export function polyD(pts: number[][]) {
  return pts.length
    ? "M" + pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L") + "Z"
    : "";
}

export function sheetD(ysPx: number[], W: number, off?: number[]) {
  let d = "M-20 -20L" + (W + 20) + " -20";
  for (let i = ysPx.length - 1; i >= 0; i--) {
    d +=
      "L" +
      n1(XS[i] * W) +
      " " +
      n1(ysPx[i] - (off ? off[i] : 0));
  }
  return d + "Z";
}

export function mixHex(a: string, b: string, t: number) {
  const p = (h: string) => {
    const s = h.replace("#", "");
    const f =
      s.length === 3
        ? s
            .split("")
            .map((c) => c + c)
            .join("")
        : s.padEnd(6, "0").slice(0, 6);
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) || 0);
  };
  const x = p(a);
  const y = p(b);
  const k = clamp01(t);
  return (
    "#" +
    x
      .map((v, i) =>
        Math.round(v + (y[i] - v) * k)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}
// #endregion

export type IconName =
  | "github"
  | "21st"
  | "x"
  | "ig"
  | "linkedin"
  | "dribbble"
  | "chat"
  | "globe"
  | "mail"
  | "link"
  | "shield"
  | "doc";

export type TearLink = {
  label: string;
  href?: string;
  external?: boolean;
};

export type IconLink = {
  icon: IconName;
  label: string;
  href?: string;
  external?: boolean;
};

export type FooterColumn = {
  title: string;
  links: TearLink[];
  cta?: TearLink;
};

export type PushpinTearFooterProps = {
  /** Headline section rendered at the top of the torn poster sheet. */
  eyebrow?: string;
  headline?: string;
  description?: string;
  /** The wordmark printed on the exposed paper underneath. */
  brand?: string;
  /** Entity / subtitle printed above the exposed paper wordmark. */
  name?: string;
  /** Replaces the top-center monogram at the top chrome bar. */
  logo?: React.ReactNode;
  logoHref?: string;
  socials?: IconLink[];
  /** Copied by the copy-email utility button in the top bar. */
  email?: string;
  /** One line status pill in the top hero/status area. */
  status?: { label: string; href?: string } | null;
  /** IANA zone for the live clock on the top bar/status strip. */
  timeZone?: string;
  timeLabel?: string;
  columns?: FooterColumn[];
  legalLinks?: TearLink[];
  copyright?: string;
  legalEntity?: string;
  disclaimer?: string;
  handle?: TearLink;
  sheet?: string;
  paper?: string;
  sheetInk?: string;
  paperInk?: string;
  paperMutedInk?: string;
  seed?: number;
  onRepin?: (seed: number) => void;
  className?: string;
};

const STROKE_PROPS = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function FooterIcon({
  name,
}: {
  name: IconName | "chevL" | "copy" | "check";
}) {
  const svg = (children: React.ReactNode, filled?: boolean) => (
    <svg
      viewBox="0 0 24 24"
      className="tpf-ico"
      aria-hidden="true"
      {...(filled ? { fill: "currentColor" } : STROKE_PROPS)}
    >
      {children}
    </svg>
  );
  switch (name) {
    case "chevL":
      return svg(<path d="M14.5 5.5 8 12l6.5 6.5" />);
    case "check":
      return svg(<path d="m5.5 12.5 4 4 9-9.5" />);
    case "copy":
      return svg(
        <>
          <path d="M13.5 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-6.5" />
          <circle cx="18.5" cy="5.5" r="2.3" />
        </>
      );
    case "linkedin":
      return svg(
        <path
          fillRule="evenodd"
          d="M7 3.5h10A3.5 3.5 0 0 1 20.5 7v10a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5zm.2 6.6v7h2.2v-7zm1.1-3.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm2.6 3.4v7h2.2v-3.7c0-1 .4-1.6 1.2-1.6s1.1.6 1.1 1.6v3.7h2.2v-4.3c0-2-1-2.9-2.5-2.9-.9 0-1.6.4-2 1v-.8z"
        />,
        true
      );
    case "ig":
      return svg(
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="3.8" />
          <circle cx="17.1" cy="6.9" r=".6" fill="currentColor" />
        </>
      );
    case "x":
      return svg(
        <path d="M5 4.5h3.6l10.4 15H15.4zM18.6 4.5 13.4 10.4M5.4 19.5l5.4-6.2" />
      );
    case "github":
      return svg(
        <path
          fillRule="evenodd"
          d="M12 2.8a9.3 9.3 0 0 0-2.9 18.1c.5.1.6-.2.6-.5v-1.7c-2.6.6-3.1-1.1-3.1-1.1-.4-1.1-1-1.4-1-1.4-.9-.6.1-.6.1-.6.9.1 1.4 1 1.4 1 .8 1.4 2.2 1 2.7.8.1-.6.3-1 .6-1.2-2.1-.2-4.2-1-4.2-4.6 0-1 .4-1.8 1-2.5-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a8.8 8.8 0 0 1 4.6 0c1.8-1.2 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.5 1 2.5 0 3.6-2.2 4.4-4.2 4.6.3.3.6.8.6 1.6v2.4c0 .3.2.6.7.5A9.3 9.3 0 0 0 12 2.8z"
        />,
        true
      );
    case "doc":
      return svg(
        <>
          <path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z" />
          <path d="M14 3.5V8h4.5M8.8 12.5h6.4M8.8 16h4.2" />
        </>
      );
    case "chat":
      return svg(
        <path
          fillRule="evenodd"
          d="M12 3C7 3 3.2 6.6 3.2 11.2c0 2.5 1.1 4.6 2.9 6.1v3.4l3.2-1.8c.8.2 1.8.4 2.7.4 5 0 8.8-3.6 8.8-8.1S17 3 12 3zm-4 9.4a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"
        />,
        true
      );
    case "globe":
      return svg(
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z" />
        </>
      );
    case "mail":
      return svg(
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="m4.5 7 7.5 6 7.5-6" />
        </>
      );
    case "shield":
      return svg(
        <path
          fillRule="evenodd"
          d="M6.5 2.5h11a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-11a4 4 0 0 1 4-4zM12 6.2 7.6 7.8v3.6c0 2.9 1.9 5.2 4.4 6.2 2.5-1 4.4-3.3 4.4-6.2V7.8zm-2 5.8 1.4 1.4 2.8-2.9"
        />,
        true
      );
    default:
      return svg(
        <path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M13.5 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" />
      );
  }
}

/** Live local time with blinking colon; renders neutral placeholder until mounted. */
function Clock({ zone, label }: { zone: string; label: string }) {
  const [t, setT] = React.useState(["--", "--"]);
  React.useEffect(() => {
    let f: Intl.DateTimeFormat;
    try {
      f = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: zone,
      });
    } catch {
      f = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
    }
    const tick = () => setT(f.format(new Date()).split(":"));
    tick();
    const id = window.setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [zone]);
  return (
    <span className="tabular-nums whitespace-nowrap">
      {label} {t[0]}
      <i aria-hidden="true" className="not-italic animate-[tpf-blink_2s_steps(1)_infinite]">
        :
      </i>
      {t[1]}
    </span>
  );
}

/** Glossy 3D vector pushpin shaded from `base`. */
function Pin({ base, id }: { base: string; id: string }) {
  const hi = mixHex(base, "#ffffff", 0.62);
  const mid = base;
  const lo = mixHex(base, "#000000", 0.42);
  const deep = mixHex(base, "#000000", 0.66);
  const t = { transition: "stop-color .7s ease" };
  const side = (gid: string) => (
    <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" style={{ ...t, stopColor: lo }} />
      <stop offset=".24" style={{ ...t, stopColor: mid }} />
      <stop offset=".4" style={{ ...t, stopColor: hi }} />
      <stop offset=".58" style={{ ...t, stopColor: mid }} />
      <stop offset="1" style={{ ...t, stopColor: deep }} />
    </linearGradient>
  );
  return (
    <svg viewBox="0 0 100 200" className="tpf-pin-svg" aria-hidden="true">
      <defs>
        {side(id + "s")}
        <radialGradient id={id + "t"} cx=".38" cy=".3" r=".8">
          <stop offset="0" style={{ ...t, stopColor: hi }} />
          <stop offset=".55" style={{ ...t, stopColor: mid }} />
          <stop offset="1" style={{ ...t, stopColor: lo }} />
        </radialGradient>
        <linearGradient id={id + "n"} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5b616b" />
          <stop offset=".4" stopColor="#f4f5f7" />
          <stop offset=".7" stopColor="#a3a9b2" />
          <stop offset="1" stopColor="#4a4f57" />
        </linearGradient>
        <filter id={id + "b"} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      <path d="M48.3 112h3.4l-.7 76-1 4-1-4z" fill={"url(#" + id + "n)"} />
      <ellipse cx="50" cy="191.5" rx="3.2" ry="1.1" fill="#0b1a33" opacity=".35" />
      <path d="M28 103v6.5a22 7 0 0 0 44 0V103z" fill={"url(#" + id + "s)"} />
      <ellipse cx="50" cy="103" rx="22" ry="7" fill={"url(#" + id + "t)"} />
      <path
        d="M41.5 38c1.6 16 4.6 26 3 36-1.8 10-13 19-14.6 29h40.2c-1.6-10-12.8-19-14.6-29-1.6-10 1.4-20 3-36z"
        fill={"url(#" + id + "s)"}
      />
      <path d="M16 22v14a34 13 0 0 0 68 0V22z" fill={"url(#" + id + "s)"} />
      <ellipse cx="50" cy="22" rx="34" ry="13" fill={"url(#" + id + "t)"} />
      <ellipse cx="50" cy="22" rx="33" ry="12.3" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".8" />
      <ellipse cx="37" cy="17.5" rx="12" ry="4" fill="#fff" opacity=".7" filter={"url(#" + id + "b)"} />
      <path
        d="M22 38c4 4.5 9.5 6.4 15 7"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        filter={"url(#" + id + "b)"}
      />
      <path
        d="M45 50c.8 8 1.6 14 .8 22"
        stroke="#fff"
        strokeOpacity=".45"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SmartLink({
  href,
  external,
  className,
  label,
  children,
}: {
  href?: string;
  external?: boolean;
  className?: string;
  label?: string;
  children: React.ReactNode;
}) {
  if (!href || href === "#") {
    return (
      <a
        href="#"
        className={className}
        aria-label={label}
        onClick={(e) => e.preventDefault()}
      >
        {children}
      </a>
    );
  }
  const isExternal = external || /^https?:/.test(href) || href.startsWith("mailto:");
  if (isExternal) {
    const openNewTab = /^https?:/.test(href);
    return (
      <a
        href={href}
        className={className}
        aria-label={label}
        {...(openNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => setReduced(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);
  return reduced;
}

const CSS =
  ".tpf{position:relative;overflow:hidden;isolation:isolate;background:var(--tpf-paper);color:var(--tpf-on-sheet);--ease:cubic-bezier(.22,1,.36,1)}" +
  ".tpf-stage{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block;pointer-events:none;z-index:0}" +
  ".tpf.is-hit .tpf-sheet-g{animation:tpf-hit .32s cubic-bezier(.3,.7,.4,1)}" +
  ".tpf-sheet{fill:var(--tpf-sheet)}.tpf-paper{fill:var(--tpf-paper)}.tpf-rim{fill:var(--tpf-rim)}" +
  ".tpf-ico{width:1.2em;height:1.2em;display:block;max-width:none;flex:none}" +
  ".tpf-h{transition:opacity .65s var(--ease),translate .75s var(--ease);transition-delay:calc(var(--i,0)*35ms)}" +
  ".tpf:not(.s1) .tpf-h{opacity:0;translate:0 10px}" +
  ".tpf-p{transition:opacity .75s var(--ease),translate .85s var(--ease);transition-delay:calc(360ms + var(--i,0)*55ms)}" +
  ".tpf:not(.s3) .tpf-p{opacity:0;translate:0 14px;transition-delay:0s}" +
  ".tpf-ib{display:inline-grid;place-items:center;min-width:44px;min-height:44px;border-radius:9999px;transition:transform .3s var(--ease),background-color .2s}" +
  ".tpf-ib:hover{transform:translateY(-2px);background:rgb(255 255 255 / 0.14)}" +
  ".tpf-ib:active{transform:scale(.94)}" +
  ".tpf-up .tpf-ico{transform:rotate(90deg)}" +
  ".tpf-pin{position:absolute;z-index:30;left:50%;width:clamp(46px,5vw,66px);height:clamp(92px,10vw,132px);transform:translate(-50%,-100%);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
  ".tpf-pin:focus-visible{outline:2px solid var(--focus-ring,#6D28D9);outline-offset:6px;border-radius:8px}" +
  ".tpf-tilt{position:absolute;inset:0;transform-origin:50% 100%;transform:rotate(calc(5deg + var(--tilt,0deg)));transition:transform .7s var(--ease)}" +
  ".tpf-drop,.tpf-body{position:absolute;inset:0;transform-origin:50% 100%}" +
  ".tpf-body{transition:transform .32s var(--ease)}" +
  ".tpf-pin-svg{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block;overflow:visible}" +
  ".tpf-shadow{position:absolute;right:50%;bottom:-.5%;width:150%;height:24%;transform-origin:100% 50%;transform:rotate(16deg);transition:transform .45s var(--ease),opacity .45s}" +
  ".tpf-shadow::before,.tpf-shadow::after{content:'';position:absolute;top:50%;border-radius:50%;transform:translateY(-50%)}" +
  ".tpf-shadow::before{right:0;width:100%;height:24%;background:linear-gradient(90deg,transparent,rgba(10,15,26,.22) 60%,rgba(10,15,26,.36));filter:blur(2px)}" +
  ".tpf-shadow::after{left:-6%;width:60%;height:100%;background:radial-gradient(closest-side,rgba(10,15,26,.18),transparent);filter:blur(3px)}" +
  ".tpf:not(.s2) .tpf-pin{opacity:0;pointer-events:none}" +
  ".tpf.s2 .tpf-drop{animation:tpf-drop .62s cubic-bezier(.5,0,.75,0) both}" +
  ".tpf.s2 .tpf-shadow{animation:tpf-shade .62s cubic-bezier(.5,0,.75,0) both}" +
  ".tpf-pin:hover .tpf-body{transform:translateY(-3%)}" +
  ".tpf-pin:hover .tpf-shadow{transform:rotate(16deg) translateX(-5%) scaleX(1.06)}" +
  ".tpf-pin[data-pin=lift] .tpf-body{transform:translateY(-22%) rotate(-10deg);transition-duration:.3s}" +
  ".tpf-pin[data-pin=lift] .tpf-shadow{transform:rotate(16deg) translateX(-26%) scale(1.25);opacity:.55}" +
  ".tpf-pin[data-pin=stab] .tpf-body{animation:tpf-stab .42s cubic-bezier(.55,0,.8,.2) both}" +
  "@keyframes tpf-hit{0%{transform:translateY(0)}30%{transform:translateY(2px)}60%{transform:translateY(-.5px)}100%{transform:translateY(0)}}" +
  "@keyframes tpf-drop{0%{transform:translateY(-140px) rotate(-24deg) scale(1.35);opacity:0}25%{opacity:1}80%{transform:translateY(0) rotate(3deg) scale(1)}90%{transform:scale(1.04,.95)}100%{transform:none;opacity:1}}" +
  "@keyframes tpf-shade{0%{transform:rotate(16deg) translateX(-60%) scale(2.1);opacity:0}80%{transform:rotate(16deg);opacity:1}100%{transform:rotate(16deg);opacity:1}}" +
  "@keyframes tpf-stab{0%{transform:translateY(-22%) rotate(-10deg)}70%{transform:translateY(1.5%) rotate(1deg)}100%{transform:none}}" +
  "@keyframes tpf-blink{0%{opacity:1}50%{opacity:.25}}" +
  "@media (prefers-reduced-motion: reduce){.tpf *,.tpf *::before,.tpf *::after{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}}";

export default function PushpinTearFooter({
  eyebrow,
  headline,
  description,
  brand = "Faceify Labs.",
  name,
  logo,
  logoHref = "/",
  socials = [],
  email = "ceo@faceifylabs.com",
  status,
  timeZone = "Asia/Kolkata",
  timeLabel = "IST",
  columns = [],
  legalLinks = [],
  copyright,
  legalEntity,
  disclaimer,
  handle,
  sheet = "#3D6B5E",
  paper = "#FAF7F2",
  sheetInk = "#FFFFFF",
  paperInk = "#0A0F1A",
  paperMutedInk = "#5B5F66",
  seed = 7,
  onRepin,
  className = "",
}: PushpinTearFooterProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = React.useRef<HTMLElement>(null);
  const sheetZoneRef = React.useRef<HTMLDivElement>(null);
  const seamRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const sheetRef = React.useRef<SVGPathElement>(null);
  const rimRef = React.useRef<SVGPathElement>(null);
  const flapRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const gradRefs = React.useRef<(SVGLinearGradientElement | null)[]>([]);
  const pinRef = React.useRef<HTMLButtonElement>(null);
  const timers = React.useRef<number[]>([]);

  const still = useReducedMotion();
  const [stage, setStage] = React.useState(0);
  const [hit, setHit] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [pin, setPin] = React.useState<"idle" | "lift" | "stab">("idle");
  const [toast, setToast] = React.useState("");
  const [grain, setGrain] = React.useState("");
  const [pinTopPx, setPinTopPx] = React.useState<number>(420);

  const sRef = React.useRef({
    W: 0,
    H: 0,
    seamTopPx: 400,
    seamSpanPx: 140,
    tear: makeTear(seed),
    prev: null as Tear | null,
    from: [] as number[],
    ysPx: [] as number[],
    mode: "wait" as "wait" | "intro" | "morph" | "rest",
    t0: 0,
    dur: 1,
    raf: 0,
    px: -1e4,
    py: -1e4,
    lift: new Array(FLAPS).fill(0) as number[],
    still: false,
    busy: false,
    seed,
  });

  React.useEffect(() => {
    sRef.current.still = still;
  }, [still]);

  const later = React.useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  // Convert normalized [0..1] ridge values into exact pixel Y along the measured seam band
  const toPx = React.useCallback((normYs: number[]) => {
    const s = sRef.current;
    return normYs.map((u) => s.seamTopPx + u * s.seamSpanPx);
  }, []);

  // ---- drawing --------------------------------------------------------------
  const frameRef = React.useRef<(now: number) => void>(() => {});

  const frame = React.useCallback(
    (now: number) => {
      const s = sRef.current;
      s.raf = 0;
      const { W, H, tear } = s;
      if (!W || !H) return;
      let busy = false;
      let ysPx: number[];
      const open = new Array(FLAPS).fill(1);
      const openOld = new Array(FLAPS).fill(0);

      const targetPx = toPx(tear.ys);

      if (s.mode === "wait") {
        ysPx = targetPx.map(() => H + 40);
        open.fill(0);
      } else if (s.mode === "intro") {
        const p = (now - s.t0) / s.dur;
        const startY = H + 40;
        ysPx = targetPx.map(
          (y, i) => startY + (y - startY) * easeTear((p - tear.lag[i]) / 0.5)
        );
        tear.flaps.forEach(
          (f, k) => (open[k] = easeTear((p - tear.lag[f.at] - 0.18) / 0.32))
        );
        if (p >= 1) s.mode = "rest";
        else busy = true;
      } else if (s.mode === "morph") {
        const p = (now - s.t0) / s.dur;
        ysPx = targetPx.map((y, i) => {
          const a = s.from[i] ?? y;
          return a + (y - a) * easeInOut((p - tear.lag[i] * 0.6) / 0.6);
        });
        open.fill(easeTear((p - 0.5) / 0.5));
        openOld.fill(1 - easeInOut(p / 0.35));
        if (p >= 1) s.mode = "rest";
        else busy = true;
      } else {
        ysPx = targetPx;
      }
      s.ysPx = ysPx;

      // Flaps react subtly to pointer proximity without dragging scroll
      tear.flaps.forEach((f, k) => {
        const b = Math.min(ysPx.length - 1, f.at + f.span);
        const mx = ((XS[f.at] + XS[b]) / 2) * W;
        const my = (ysPx[f.at] + ysPx[b]) / 2;
        const target = s.still
          ? 0
          : clamp01(1 - Math.hypot(s.px - mx, s.py - my) / (0.2 * Math.max(W, 520)));
        s.lift[k] += (target - s.lift[k]) * 0.14;
        if (Math.abs(target - s.lift[k]) > 0.003) busy = true;
        open[k] *= 1 + 0.32 * s.lift[k];
      });

      sheetRef.current?.setAttribute("d", sheetD(ysPx, W, tear.rim));
      rimRef.current?.setAttribute("d", sheetD(ysPx, W));
      const flapScaleH = Math.min(H, 680);

      const draw = (k: number, f: Flap | undefined, o: number) => {
        const el = flapRefs.current[k];
        const g = gradRefs.current[k];
        if (!el || !g) return;
        if (!f || o < 0.01) return el.setAttribute("d", "");
        const pts = flapPoly(ysPx, f, W, flapScaleH, o);
        el.setAttribute("d", polyD(pts));
        const b = Math.min(ysPx.length - 1, f.at + f.span);
        const tip = pts[f.span + 3];
        g.setAttribute("x1", String(((XS[f.at] + XS[b]) / 2) * W));
        g.setAttribute("y1", String((ysPx[f.at] + ysPx[b]) / 2));
        g.setAttribute("x2", String(tip[0]));
        g.setAttribute("y2", String(tip[1]));
      };

      for (let k = 0; k < FLAPS; k++) {
        draw(k, tear.flaps[k], open[k]);
        draw(FLAPS + k, s.prev?.flaps[k], openOld[k]);
      }

      if (busy) s.raf = requestAnimationFrame(frameRef.current);
    },
    [toPx]
  );

  React.useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  const kick = React.useCallback(() => {
    const s = sRef.current;
    if (!s.raf && typeof requestAnimationFrame !== "undefined") {
      s.raf = requestAnimationFrame(frameRef.current);
    }
  }, []);

  // Measure root, upper sheet zone, and seam band so tear always stays strictly inside the seam
  React.useEffect(() => {
    const el = rootRef.current;
    const sheetEl = sheetZoneRef.current;
    const seamEl = seamRef.current;
    const s = sRef.current;
    if (!el || !sheetEl || !seamEl) return;

    const measure = () => {
      s.W = el.clientWidth;
      s.H = el.clientHeight;
      const top = sheetEl.offsetTop + sheetEl.offsetHeight;
      const span = Math.max(116, seamEl.offsetHeight * 0.85);
      s.seamTopPx = top + 6;
      s.seamSpanPx = span;

      // Anchor needle stab point inside the exposed paper bay underneath the mountain crest
      setPinTopPx(
        Math.round(
          s.seamTopPx +
            Math.min(seamEl.offsetHeight * 0.84, Math.max(92, s.seamSpanPx * 0.72))
        )
      );

      const svg = svgRef.current;
      if (svg) {
        svg.setAttribute("width", String(s.W));
        svg.setAttribute("height", String(s.H));
        svg.setAttribute("viewBox", "0 0 " + s.W + " " + s.H);
      }
      kick();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(sheetEl);
    ro.observe(seamEl);
    measure();

    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [kick]);

  // Scroll intersection
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const rafId = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(rafId);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Paper grain generated once on client
  React.useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const c = document.createElement("canvas");
      c.width = c.height = 140;
      const g = c.getContext("2d");
      if (!g) return;
      const img = g.createImageData(140, 140);
      const r = rng(42);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = r() < 0.5 ? 0 : 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = Math.floor(r() * 40);
      }
      g.putImageData(img, 0, 0);
      setGrain(c.toDataURL());
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Opening choreography: assemble sheet -> drop pin -> tear open
  React.useEffect(() => {
    if (!visible || stage > 0) return;
    const s = sRef.current;
    if (still) {
      later(() => setStage(3), 0);
      s.mode = "rest";
      kick();
      return;
    }
    later(() => setStage(1), 0);
    later(() => setStage(2), 450);
    later(() => {
      setHit(true);
      setStage(3);
      s.mode = "intro";
      s.t0 = performance.now();
      s.dur = 1350;
      kick();
    }, 900);
    later(() => setHit(false), 1240);
  }, [visible, stage, still, later, kick]);

  React.useEffect(() => {
    const ids = timers.current;
    return () => ids.forEach((id) => clearTimeout(id));
  }, []);

  // Update tear when seed prop changes
  React.useEffect(() => {
    const s = sRef.current;
    if (seed === s.seed) return;
    s.seed = seed;
    s.prev = s.tear;
    s.from = s.ysPx.length ? s.ysPx : toPx(s.tear.ys);
    s.tear = makeTear(seed);
    if (s.mode !== "wait") {
      s.mode = still ? "rest" : "morph";
      s.t0 = performance.now();
      s.dur = 1050;
    }
    kick();
  }, [seed, still, toPx, kick]);

  // ---- interactions ---------------------------------------------------------
  const onPointerMove = (e: React.PointerEvent) => {
    const el = rootRef.current;
    const s = sRef.current;
    if (!el || s.still) return;
    const r = el.getBoundingClientRect();
    s.px = e.clientX - r.left;
    s.py = e.clientY - r.top;
    const tilt = Math.max(-9, Math.min(9, (s.px / r.width - 0.5) * 18));
    pinRef.current?.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
    kick();
  };

  const onPointerLeave = () => {
    const s = sRef.current;
    s.px = s.py = -1e4;
    pinRef.current?.style.setProperty("--tilt", "0deg");
    kick();
  };

  const repin = () => {
    const s = sRef.current;
    if (s.busy || stage < 3) return;
    const next = s.seed + 1;
    const swap = () => {
      s.seed = next;
      s.prev = s.tear;
      s.from = s.ysPx.length ? s.ysPx : toPx(s.tear.ys);
      s.tear = makeTear(next);
    };
    if (still) {
      swap();
      s.prev = null;
      s.mode = "rest";
      kick();
      onRepin?.(next);
      return;
    }
    s.busy = true;
    setPin("lift");
    later(() => {
      swap();
      s.mode = "morph";
      s.t0 = performance.now();
      s.dur = 1100;
      kick();
    }, 280);
    later(() => setPin("stab"), 1220);
    later(() => {
      setPin("idle");
      s.busy = false;
      onRepin?.(next);
    }, 1660);
  };

  const flash = (msg: string) => {
    setToast(msg);
    later(() => setToast(""), 1800);
  };

  const copyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(
        () => flash("Email copied"),
        () => flash(email)
      );
    } else {
      flash(email);
    }
  };

  const toTop = () =>
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });

  // ---- colours --------------------------------------------------------------
  const pinBase = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(sheet) ? sheet : "#3D6B5E";
  const paperHex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(paper) ? paper : "#FAF7F2";
  const flapBase = mixHex(paperHex, "#ffffff", 0.35);

  const vars = {
    "--tpf-sheet": sheet,
    "--tpf-paper": paper,
    "--tpf-on-sheet": sheetInk,
    "--tpf-on-paper": paperInk,
    "--tpf-paper-muted": paperMutedInk,
    "--tpf-rim": mixHex(flapBase, "#ffffff", 0.65),
  } as React.CSSProperties;

  const cls = [
    "tpf",
    stage >= 1 && "s1",
    stage >= 2 && "s2",
    stage >= 3 && "s3",
    hit && "is-hit",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const H = (i: number) => ({ "--i": i }) as React.CSSProperties;

  return (
    <footer
      ref={rootRef}
      className={cls}
      style={vars}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <style>{CSS}</style>

      {/* Background SVG Stage: Paper + Shadow + Torn Sheet + Six Curled Flaps */}
      <svg ref={svgRef} className="tpf-stage" aria-hidden="true">
        <defs>
          <radialGradient id={uid + "v"} cx=".5" cy=".78" r=".75">
            <stop offset=".45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#0a0f1a" stopOpacity=".08" />
          </radialGradient>
          <linearGradient id={uid + "l"} x1="0" y1="0" x2=".35" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".11" />
            <stop offset=".55" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity=".12" />
          </linearGradient>
          {grain && (
            <pattern id={uid + "g"} width="140" height="140" patternUnits="userSpaceOnUse">
              <image href={grain} width="140" height="140" />
            </pattern>
          )}
          <filter id={uid + "d"} x="-5%" y="-5%" width="110%" height="120%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0a0f1a" floodOpacity=".32" />
          </filter>
          <filter id={uid + "f"} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="-2" dy="4" stdDeviation="4" floodColor="#0a0f1a" floodOpacity=".25" />
          </filter>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <linearGradient
              key={k}
              id={uid + "fg" + k}
              ref={(el) => {
                gradRefs.current[k] = el;
              }}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor={mixHex(flapBase, "#1c2a26", 0.34)} />
              <stop offset=".5" stopColor={mixHex(flapBase, "#1c2a26", 0.08)} />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
          ))}
          <path id={uid + "s"} ref={sheetRef} />
        </defs>

        <rect className="tpf-paper" width="100%" height="100%" />
        <rect
          width="100%"
          height="100%"
          fill={"url(#" + uid + "v)"}
          style={{ mixBlendMode: "multiply" }}
        />
        {grain && (
          <rect width="100%" height="100%" fill={"url(#" + uid + "g)"} opacity=".26" />
        )}
        <g className="tpf-sheet-g" filter={"url(#" + uid + "d)"}>
          <path ref={rimRef} className="tpf-rim" />
          <use href={"#" + uid + "s"} className="tpf-sheet" />
        </g>
        <use href={"#" + uid + "s"} fill={"url(#" + uid + "l)"} />
        {grain && (
          <use href={"#" + uid + "s"} fill={"url(#" + uid + "g)"} opacity=".42" />
        )}
        <g filter={"url(#" + uid + "f)"}>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <path
              key={k}
              ref={(el) => {
                flapRefs.current[k] = el;
              }}
              fill={"url(#" + uid + "fg" + k + ")"}
            />
          ))}
        </g>
      </svg>

      {/* ===================================================================
          1. UPPER TORN SHEET CONTENT (Solid Sage Green Panel + White Text)
         =================================================================== */}
      <div ref={sheetZoneRef} className="relative z-10 container-master pt-10 sm:pt-14 pb-8">
        {/* Top Utility Chrome Bar */}
        <div
          className="tpf-h flex flex-wrap items-center justify-between gap-4 pb-8 sm:pb-10 border-b border-white/15"
          style={H(0)}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="tpf-ib tpf-up"
              onClick={toTop}
              aria-label="Back to top"
              title="Back to top"
            >
              <FooterIcon name="chevL" />
            </button>
            {socials.map((l, i) => (
              <SmartLink
                key={i}
                href={l.href}
                external={l.external}
                className="tpf-ib"
                label={l.label}
              >
                <FooterIcon name={l.icon} />
              </SmartLink>
            ))}
          </div>

          {logo && (
            <SmartLink href={logoHref} className="inline-flex items-center min-h-[44px]" label={brand}>
              {logo}
            </SmartLink>
          )}

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={copyEmail}
              aria-label={"Copy " + email}
              title="Copy email"
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-[13px] font-medium text-white transition-colors cursor-pointer"
            >
              <span className="truncate max-w-[180px] sm:max-w-none">{email}</span>
              <FooterIcon name="copy" />
            </button>

            {toast && (
              <span
                role="status"
                aria-live="polite"
                className="absolute right-0 top-[calc(100%+6px)] px-3 py-1 rounded-full bg-white text-[var(--brand-green)] text-xs font-semibold shadow-sm whitespace-nowrap"
              >
                {toast}
              </span>
            )}
          </div>
        </div>

        {/* Conversational Hero + Live Status */}
        <div className="tpf-h pt-10 sm:pt-12 pb-10 sm:pb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6" style={H(1)}>
          <div className="max-w-2xl space-y-3.5">
            {eyebrow && (
              <span className="text-eyebrow-master text-eyebrow-dot text-white/80">
                {eyebrow}
              </span>
            )}
            {headline && (
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white font-display">
                {headline}
              </h2>
            )}
            {description && (
              <p className="text-base sm:text-[17px] text-white/85 leading-relaxed max-w-xl">
                {description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium text-white/85 shrink-0">
            {status && (
              <SmartLink
                href={status.href ?? `mailto:${email}`}
                className="min-h-[44px] inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/15 transition-colors"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
                <span>{status.label}</span>
              </SmartLink>
            )}
            {timeZone && (
              <div className="px-3.5 py-2 rounded-full border border-white/15 bg-black/10 text-white/90">
                <Clock zone={timeZone} label={timeLabel} />
              </div>
            )}
          </div>
        </div>

        {/* Full 4-Column Link Grid (All columns preserved across phone & desktop) */}
        <div
          className="tpf-h grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-8 sm:gap-10 lg:gap-12"
          style={H(2)}
        >
          {columns.map((col, idx) => (
            <nav key={idx} aria-label={col.title} className="min-w-0">
              <h3 className="text-[13px] font-bold uppercase tracking-wider text-white/80 mb-3 font-body">
                • {col.title}
              </h3>
              <ul className="space-y-0.5">
                {col.links.map((item, j) => (
                  <li key={j}>
                    <SmartLink
                      href={item.href}
                      external={item.external}
                      className="min-h-[44px] py-2 max-w-full inline-flex items-center gap-1 text-[15px] text-white/90 hover:text-white transition-colors"
                    >
                      <span className="break-all sm:break-normal leading-snug">
                        {item.label}
                      </span>
                      {(item.external || /^https?:|^mailto:/.test(item.href ?? "")) && (
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                      )}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* ===================================================================
          2. INTERACTIVE SEAM & GLOSSY PUSHPIN (Anchored dynamically to tear crest)
         =================================================================== */}
      <div ref={seamRef} aria-hidden="true" className="relative z-10 h-[150px] sm:h-[190px] pointer-events-none" />

      <button
        ref={pinRef}
        type="button"
        className="tpf-pin"
        data-pin={pin}
        onClick={repin}
        style={{ top: `${pinTopPx}px` }}
        aria-label="Pull pushpin to tear a new edge"
        title="Click pin to re-tear edge"
      >
        <span className="tpf-shadow" aria-hidden="true" />
        <span className="tpf-tilt">
          <span className="tpf-drop">
            <span className="tpf-body">
              <Pin base={pinBase} id={uid + "p"} />
            </span>
          </span>
        </span>
      </button>

      {/* ===================================================================
          3. REVEALED UNDER-PAPER CONTENT (Legal, Wordmark, Copyright, Disclaimer)
         =================================================================== */}
      <div
        className="relative z-10 container-master pt-4 pb-12 sm:pb-16"
        style={{ color: paperInk }}
      >
        {/* Revealed Paper Brand Wordmark & Legal Entity */}
        <div
          className="tpf-p flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-current/12"
          style={H(0)}
        >
          <div className="space-y-1">
            {name && (
              <p
                className="text-[13px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: paperMutedInk }}
              >
                {name}
              </p>
            )}
            <SmartLink
              href={logoHref}
              className="inline-block font-headline text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-none hover:opacity-85 transition-opacity"
            >
              {brand}
            </SmartLink>
          </div>

          <div className="text-[13px] leading-relaxed" style={{ color: paperMutedInk }}>
            {copyright && <p className="font-medium" style={{ color: paperInk }}>{copyright}</p>}
            {legalEntity && <p className="mt-0.5">{legalEntity}</p>}
          </div>
        </div>

        {/* Legal Links & Action/Social Row */}
        <div
          className="tpf-p pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-[13px]"
          style={{ ...H(1), color: paperMutedInk }}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {legalLinks.map((item, idx) => (
              <SmartLink
                key={idx}
                href={item.href}
                external={item.external}
                className="min-h-[44px] py-2 inline-flex items-center font-medium hover:underline transition-colors"
              >
                {item.label}
              </SmartLink>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {handle && (
              <SmartLink
                href={handle.href}
                external={handle.external}
                className="min-h-[44px] inline-flex items-center px-3 font-medium hover:underline"
              >
                {handle.label}
              </SmartLink>
            )}
            {socials.map((l, i) => (
              <SmartLink
                key={i}
                href={l.href}
                external={l.external}
                label={l.label}
                className="min-w-[44px] min-h-[44px] inline-grid place-items-center rounded-full border border-current/20 hover:border-current/40 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <FooterIcon name={l.icon} />
              </SmartLink>
            ))}
          </div>
        </div>

        {/* Regulatory Medical Disclaimer */}
        {disclaimer && (
          <p
            className="tpf-p mt-6 pt-6 border-t border-current/10 text-[13px] leading-relaxed max-w-4xl"
            style={{ ...H(2), color: paperMutedInk }}
          >
            {disclaimer}
          </p>
        )}
      </div>
    </footer>
  );
}
