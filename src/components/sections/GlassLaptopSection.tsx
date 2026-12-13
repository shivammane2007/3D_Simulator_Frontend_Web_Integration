'use client';

import { useEffect, useRef, useState } from 'react';
import { GlassLaptop, type GlassLaptopFinish } from '@/components/glassyui/glass-laptop';
import { GlassButton } from '@/components/ui/GlassButton';
import { cn } from '@/lib/utils';

const FINISH_OPTIONS: { value: GlassLaptopFinish; label: string }[] = [
  { value: 'black', label: 'Black' },
  { value: 'silver', label: 'Silver' },
];

export default function GlassLaptopSection() {
  const [finish, setFinish] = useState<GlassLaptopFinish>('black');
  const [open, setOpen] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: '250px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncPlayback = () => {
      const video = videoRef.current;
      if (!video) return;
      if (open && inView && !document.hidden) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => document.removeEventListener('visibilitychange', syncPlayback);
  }, [open, inView]);

  return (
    <section
      ref={sectionRef}
      aria-label="Product showcase"
      className="relative w-full overflow-x-clip bg-[var(--background)] pt-2 pb-16 sm:pt-4 sm:pb-20 md:pt-6 md:pb-24"
      style={{ contain: 'layout style' }}
    >
      <div className="container-master flex flex-col items-center">
        <GlassLaptop
          aria-label="The app on a laptop"
          finish={finish}
          open={open}
          className="w-full max-w-5xl lg:max-w-4xl"
        >
          <video
            ref={videoRef}
            src="/new_video.mp4"
            className="block size-full object-cover bg-black"
            autoPlay
            muted
            loop
            playsInline
            preload={inView ? 'auto' : 'metadata'}
            disablePictureInPicture
            controlsList="nodownload noplaybackrate"
            aria-hidden="true"
          />
        </GlassLaptop>

        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3">
          <div
            role="group"
            aria-label="Laptop finish"
            className="inline-flex items-center rounded-full border border-black/10 dark:border-white/15 bg-[var(--surface)]/75 dark:bg-[#1C2623]/80 p-1 backdrop-blur-md shadow-xs"
          >
            {FINISH_OPTIONS.map((option) => {
              const isSelected = finish === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFinish(option.value)}
                  aria-pressed={isSelected}
                  className={cn(
                    'min-h-[44px] px-6 sm:px-7 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer select-none',
                    isSelected
                      ? 'bg-[var(--surface)] dark:bg-white/16 text-[var(--text)] shadow-sm ring-1 ring-black/8 dark:ring-white/20'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] bg-transparent'
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <GlassButton
            type="button"
            variant="surface"
            size="md"
            onClick={() => setOpen((prev) => !prev)}
            aria-pressed={!open}
            className="min-h-[52px] px-7 text-sm font-semibold"
          >
            {open ? 'Close lid' : 'Open lid'}
          </GlassButton>
        </div>
      </div>
    </section>
  );
}
