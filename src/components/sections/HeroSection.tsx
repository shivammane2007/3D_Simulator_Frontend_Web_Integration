// Delivered by Originkit · stack: nextjs · styling: tailwind
/* eslint-disable */
// @ts-nocheck
"use client";

import Link from "next/link";
import GrinIris from "@/components/ui/hero-51/grin-iris";
import "@/components/originkit/hero-51.css";
import { routes } from "@/config/routes";
import { ButtonWithIcon } from "@/components/ui/button-witn-icon";

export default function HeroSection() {
  return (
    <div className="hero-51 -mt-20 md:-mt-24">
      <main className="hero" style={{ paddingTop: "calc(var(--ok-design-h, 100vh) * 0.04 + 72px)" }}>
        <p className="kicker">
          <i />
          AI Surgical Simulation · Clinical Precision
        </p>
        <h1 aria-label="Show them how they look.">
          <span className="soft">Show them </span>
          <span className="accent">how</span>
          <br />
          they l
          <span className="eye" data-grin-iris="" aria-hidden="true">
            <GrinIris
              background="transparent"
              advanced={{ maxTurn: 30 }}
              scale={138}
              irisColor="#3D6B5E"
              scleraColor="#FFFFFF"
              pupilSize={0}
              follow="page"
              reach={10}
              dilate={5.2}
              wander={10}
              float={10}
            />
          </span>
          <span className="eye" data-grin-iris="" aria-hidden="true">
            <GrinIris
              background="transparent"
              advanced={{ maxTurn: 30 }}
              scale={138}
              irisColor="#3D6B5E"
              scleraColor="#FFFFFF"
              pupilSize={0}
              follow="page"
              reach={10}
              dilate={5.2}
              wander={10}
              float={10}
            />
          </span>
          k.
        </h1>
        <div className="below">
          <p className="sub">
            <span className="md:hidden">
              85+ procedures, 468 landmarks, zero cloud uploads.
            </span>
            <span className="hidden md:inline">
              Real-time photorealistic surgical outcome simulation on your consultation device.
              85+ procedures, 468 facial landmarks, zero cloud uploads. Built for plastic surgeons.
            </span>
          </p>
          <div className="buttons">
            <ButtonWithIcon
              href={routes.simulate}
              className="bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white h-[52px] text-sm sm:text-base font-semibold shadow-level-1 transition-all duration-500 border-0"
              iconClassName="w-10 h-10 bg-white text-[var(--action)]"
            >
              Try it free on your photo
            </ButtonWithIcon>
            <Link className="link" href={routes.consultation}>
              <span>Book a consultation demo</span>
            </Link>
          </div>
          <div className="readout">
  <h2>FACIAL ANALYSIS · RHINOPLASTY</h2>
  <dl>
    <div>
      <dt>Dorsal Profile</dt>
      <dd>-2.4 mm</dd>
    </div>
    <div>
      <dt>Tip Elevation</dt>
      <dd>104°</dd>
    </div>
    <div>
      <dt>Facial Landmarks</dt>
      <dd>468 Points</dd>
    </div>
    <div>
      <dt>Data Privacy</dt>
      <dd className="hot">100% On-Device</dd>
    </div>
  </dl>
</div>
        </div>
      </main>
    </div>
  );
}