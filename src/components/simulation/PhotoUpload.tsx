'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { Upload, Camera, RefreshCw } from 'lucide-react';
import { routes } from '@/config/routes';
import { GlassButton } from '@/components/ui/GlassButton';

interface PhotoUploadProps {
  onImageLoaded: (img: HTMLImageElement, src: string) => void;
  onError?: (msg: string) => void;
  maxSizeMB?: number;
  isProcessing?: boolean;
  hint?: string;
  variant?: 'dark' | 'light';
  size?: 'default' | 'lg';
}

export default function PhotoUpload({
  onImageLoaded,
  onError,
  maxSizeMB = 10,
  isProcessing = false,
  size = 'default',
}: PhotoUploadProps) {
  const isLarge = size === 'lg';
  const [consentChecked, setConsentChecked] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file) return;
    if (file.size > maxSizeMB * 1024 * 1024) {
      onError?.(`File size exceeds ${maxSizeMB}MB`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        onImageLoaded(img, src);
      };
      img.onerror = () => {
        onError?.('Failed to load image');
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!consentChecked || isProcessing) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className={`w-full mx-auto ${isLarge ? 'max-w-3xl' : 'max-w-xl'}`}>
      {/* DPDP Act 2023 Consent Checkbox */}
      <label className="flex items-start gap-3.5 cursor-pointer select-none mb-6 text-left">
        <input
          type="checkbox"
          checked={consentChecked}
          onChange={(e) => setConsentChecked(e.target.checked)}
          className={`mt-1 rounded-min border-black/20 dark:border-white/25 accent-[var(--brand-green)] shrink-0 cursor-pointer ${
            isLarge ? 'h-5 w-5' : 'h-4 w-4'
          }`}
        />
        <span
          className={`text-[var(--text-muted)] leading-relaxed font-normal font-sans ${
            isLarge ? 'text-sm sm:text-[15px]' : 'text-xs'
          }`}
        >
          I consent to Faceify processing my facial photograph as sensitive personal data under the{' '}
          <Link
            href={routes.privacy || '/privacy'}
            className="underline text-[var(--brand-green)] hover:text-[var(--green-hover)] font-semibold transition-colors"
            target="_blank"
          >
            DPDP Act 2023
          </Link>
          . This image is processed on-device and is not shared without my consent.
        </span>
      </label>

      {/* Upload Card */}
      <div
        role="button"
        tabIndex={consentChecked && !isProcessing ? 0 : -1}
        onClick={() => consentChecked && !isProcessing && fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`relative w-full border-2 border-dashed rounded-panel text-center transition-all bg-[var(--surface)] shadow-sm overflow-hidden ${
          isLarge ? 'p-10 sm:p-14' : 'p-8 sm:p-12'
        } ${
          !consentChecked || isProcessing
            ? 'opacity-60 cursor-not-allowed border-black/10 dark:border-white/10'
            : 'cursor-pointer border-[var(--disabled-bg)] dark:border-white/15 hover:border-[var(--brand-green)] hover:bg-[var(--surface-2)]'
        }`}
      >
        {isProcessing && (
          <div className="absolute inset-0 z-20 bg-[var(--surface)]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-3.5 p-6">
            <RefreshCw className="w-8 h-8 text-[var(--brand-green)] animate-spin" />
            <p className="text-sm font-semibold text-[var(--text)] font-sans">
              Calculating 468 landmarks &amp; facial ratios...
            </p>
            <p className="text-xs text-[var(--text-muted)] font-sans">
              Evaluating vertical thirds and golden ratio symmetry locally in browser.
            </p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileInput}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="user"
          className="hidden"
          onChange={handleFileInput}
        />

        <div
          className={`mx-auto mb-5 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)] ${
            isLarge ? 'w-16 h-16' : 'w-14 h-14'
          }`}
        >
          <Upload className={isLarge ? 'w-7 h-7' : 'w-6 h-6'} />
        </div>

        <p
          className={`font-bold text-[var(--text)] mb-2 font-sans ${
            isLarge ? 'text-xl sm:text-2xl' : 'text-base'
          }`}
        >
          Upload your photo
        </p>
        <p
          className={`text-[var(--text-muted)] mb-1 font-sans ${
            isLarge ? 'text-sm sm:text-[15px]' : 'text-xs'
          }`}
        >
          .JPG, .PNG, or WebP; max {maxSizeMB} MB
        </p>
        <p
          className={`text-[var(--text-muted)] mb-2.5 font-sans ${
            isLarge ? 'text-sm sm:text-[15px]' : 'text-xs'
          }`}
        >
          Min 400x400px, front-facing, good lighting
        </p>
        <p
          className={`text-[var(--brand-green)] font-medium mb-7 font-sans ${
            isLarge ? 'text-sm sm:text-[15px]' : 'text-xs'
          }`}
        >
          Photos processed in your browser. Nothing uploaded.
        </p>

        <GlassButton
          type="button"
          variant="prominent"
          size={isLarge ? 'lg' : 'md'}
          disabled={!consentChecked || isProcessing}
          onClick={(e) => {
            e.stopPropagation();
            cameraInputRef.current?.click();
          }}
          className={`font-semibold font-sans ${
            isLarge ? 'px-8 text-[15px] sm:text-base' : 'px-7 py-3 text-xs'
          }`}
        >
          <Camera className={isLarge ? 'w-5 h-5' : 'w-4 h-4'} />
          <span>Take Photo</span>
        </GlassButton>
      </div>
    </div>
  );
}

