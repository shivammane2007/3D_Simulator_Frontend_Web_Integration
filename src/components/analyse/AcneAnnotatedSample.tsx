import Image from 'next/image';
import type { AcneSampleCase } from '@/data/acne-landing';

interface AcneAnnotatedSampleProps {
  sample: AcneSampleCase;
  variant?: 'hero' | 'gallery';
  priority?: boolean;
}

export default function AcneAnnotatedSample({
  sample,
  variant = 'gallery',
  priority = false,
}: AcneAnnotatedSampleProps) {
  return (
    <div className="relative aspect-square w-full overflow-hidden bg-[#F3ECE5] dark:bg-[#1C2623]">
      <Image
        src={sample.imageSrc}
        alt={sample.alt}
        fill
        priority={priority}
        sizes={
          variant === 'hero'
            ? '(max-width: 1024px) 100vw, 480px'
            : '(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 280px'
        }
        className="object-cover object-top"
      />

      {/* Zone Map & Detected Redness Marker Overlay */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 size-full"
        aria-hidden="true"
      >
        {/* Forehead tinted zone */}
        <path
          d="M 35 20 Q 50 17 65 20 L 66 31.5 Q 50 30.5 34 31.5 Z"
          fill={sample.zoneFill}
        />

        {/* Right cheek tinted zone (viewer left) */}
        <path
          d="M 29.5 47 Q 36 46 41.5 50.5 L 40.5 63 Q 33.5 62.5 29.5 57 Z"
          fill={sample.zoneFill}
        />

        {/* Left cheek tinted zone (viewer right) */}
        <path
          d="M 70.5 47 Q 64 46 58.5 50.5 L 59.5 63 Q 66.5 62.5 70.5 57 Z"
          fill={sample.zoneFill}
        />

        {/* Unscored nose, chin & jawline contour (dashed) */}
        <path
          d="M 47.5 41.5 L 44 55 Q 50 58 56 55 L 52.5 41.5"
          fill="none"
          stroke="rgba(255,255,255,0.82)"
          strokeWidth="0.45"
          strokeDasharray="1.2 1.1"
        />
        <path
          d="M 32.5 57.5 Q 37.5 73 50 75 Q 62.5 73 67.5 57.5"
          fill="none"
          stroke="rgba(255,255,255,0.82)"
          strokeWidth="0.45"
          strokeDasharray="1.2 1.1"
        />
        <path
          d="M 42.5 66 Q 50 67.8 57.5 66"
          fill="none"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="0.35"
          strokeDasharray="1 1"
        />

        {/* Detected red spot bounding boxes */}
        {sample.spotBoxes.map((box, index) => {
          const w = box.w ?? 3;
          return (
            <g key={index}>
              <rect
                x={box.x - w / 2}
                y={box.y - w / 2}
                width={w}
                height={w}
                rx="0.45"
                fill="none"
                stroke="rgba(10,15,26,0.58)"
                strokeWidth="0.65"
              />
              <rect
                x={box.x - w / 2}
                y={box.y - w / 2}
                width={w}
                height={w}
                rx="0.45"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="0.35"
              />
            </g>
          );
        })}

        {/* Hero numbered cheek callout markers ([1] Left cheek, [2] Right cheek) */}
        {variant === 'hero' &&
          sample.pinMarkers?.map((pin) => (
            <g key={pin.label}>
              <circle
                cx={pin.x}
                cy={pin.y}
                r="2.9"
                fill="#FFFFFF"
                stroke="rgba(10,15,26,0.28)"
                strokeWidth="0.35"
              />
              <text
                x={pin.x}
                y={pin.y + 1.15}
                textAnchor="middle"
                fontSize="3.3"
                fontWeight="700"
                fill="#0A0F1A"
                fontFamily="system-ui, sans-serif"
              >
                {pin.label}
              </text>
            </g>
          ))}
      </svg>
    </div>
  );
}
