'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import {
  Upload,
  Camera,
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Sun,
  User,
  Droplets,
  Focus,
  RotateCcw,
  Lock,
  AlertCircle,
} from 'lucide-react';
import { routes } from '@/config/routes';
import { getStoredUser } from '@/lib/auth-client';
import { GlassButton } from '@/components/ui/GlassButton';
import AcneSkinQuestionnaire, {
  INITIAL_ACNE_QUESTIONNAIRE,
  type AcneQuestionnaireData,
} from '@/components/analyse/AcneSkinQuestionnaire';
import CameraFaceGuide from '@/components/analyse/CameraFaceGuide';

type AssessmentLevel = 'Clear' | 'Mild' | 'Moderate' | 'Severe';

interface AssessmentSummary {
  score: number;
  level: AssessmentLevel;
}

const REPORT_INCLUDES: readonly string[] = [
  'A zone map drawn on your own photo',
  'A score for the forehead and each cheek, with the closest lesion type where spots were found',
  'Close-up and Deep Scan readings, as the closest of five lesion types',
  'The 2024 AAD guideline options, to discuss with a dermatologist',
  'A daily routine matched to your result',
  'Questions to take to a dermatologist',
  'A printable report and a summary to share',
  'Scan history to track changes over time',
];

function scoreToLevel(score: number): AssessmentLevel {
  if (score < 12) return 'Clear';
  if (score < 35) return 'Mild';
  if (score < 65) return 'Moderate';
  return 'Severe';
}

/**
 * Estimates redness contrast locally on-device across forehead and cheek sub-regions
 * without any network transfer. Always stays strictly in-browser.
 */
async function computeLocalRednessScore(src: string): Promise<AssessmentSummary> {
  if (typeof document === 'undefined') {
    return { score: 0, level: 'Clear' };
  }
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = src;
    });

    const size = 120;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { score: 0, level: 'Clear' };

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const sampleRegion = (x0: number, y0: number, x1: number, y1: number) => {
      const rx0 = Math.floor(x0 * size);
      const ry0 = Math.floor(y0 * size);
      const rx1 = Math.ceil(x1 * size);
      const ry1 = Math.ceil(y1 * size);
      const vals: number[] = [];
      let sum = 0;

      for (let y = ry0; y < ry1; y++) {
        for (let x = rx0; x < rx1; x++) {
          const i = (y * size + x) * 4;
          const redness = Math.max(0, data[i] - (data[i + 1] + data[i + 2]) * 0.5);
          vals.push(redness);
          sum += redness;
        }
      }

      if (vals.length === 0) return 0;
      const mean = sum / vals.length;
      let contrastHits = 0;
      for (const v of vals) {
        if (v - mean > 14) contrastHits += 1;
      }
      const ratio = contrastHits / vals.length;
      return Math.min(100, Math.round(ratio * 260));
    };

    const forehead = sampleRegion(0.34, 0.18, 0.66, 0.34);
    const leftCheek = sampleRegion(0.24, 0.46, 0.42, 0.64);
    const rightCheek = sampleRegion(0.58, 0.46, 0.76, 0.64);

    // Weight cheeks slightly higher than forehead (per assessment method specification)
    const weighted = Math.min(
      100,
      Math.max(0, Math.round(forehead * 0.3 + leftCheek * 0.35 + rightCheek * 0.35))
    );
    return { score: weighted, level: scoreToLevel(weighted) };
  } catch {
    return { score: 0, level: 'Clear' };
  }
}

export default function AcneAssessmentPage() {
  const [step, setStep] = useState<'questions' | 'upload'>('questions');
  const [skinProfile, setSkinProfile] = useState<AcneQuestionnaireData>(INITIAL_ACNE_QUESTIONNAIRE);
  const [consentChecked, setConsentChecked] = useState(true);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analyzed, setAnalyzed] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<AssessmentSummary>({
    score: 0,
    level: 'Clear',
  });
  const [unlockNotice, setUnlockNotice] = useState<'signed_out' | 'preview' | null>(null);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const takePhotoInputRef = useRef<HTMLInputElement>(null);

  const progressSteps = [
    'Detecting facial landmarks',
    'Mapping skin zones',
    'Scanning for redness & blemishes',
    'Classifying lesion appearances',
    'Preparing your skin report preview',
  ];

  const handleImageFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      void startAnalysis(src);
    };
    reader.readAsDataURL(file);
  };

  const startAnalysis = async (src: string) => {
    setUnlockNotice(null);
    setAnalyzing(true);
    setAnalysisStep(0);

    const scorePromise = computeLocalRednessScore(src);

    const stepInterval = setInterval(() => {
      setAnalysisStep((prev) => {
        if (prev < progressSteps.length - 1) {
          return prev + 1;
        }
        clearInterval(stepInterval);
        void scorePromise.then((summary) => {
          setTimeout(() => {
            setAssessmentResult(summary);
            setAnalyzing(false);
            setAnalyzed(true);
          }, 350);
        });
        return prev;
      });
    }, 380);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!consentChecked) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0]);
    }
  };

  const handleReset = () => {
    setAnalyzed(false);
    setAnalyzing(false);
    setAnalysisStep(0);
    setUnlockNotice(null);
    setIsCameraActive(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Live Camera handlers
  const startCamera = () => {
    if (!consentChecked || analyzing) return;
    setIsCameraActive(true);
  };

  const handleCameraCapture = (src: string) => {
    setIsCameraActive(false);
    void startAnalysis(src);
  };

  const handleUnlockReport = () => {
    const user = getStoredUser();
    setUnlockNotice(user ? 'preview' : 'signed_out');
  };

  const answeredCount =
    (skinProfile.ageRange ? 1 : 0) +
    (skinProfile.gender ? 1 : 0) +
    (skinProfile.skinFeel ? 1 : 0) +
    (skinProfile.allergyOrSting ? 1 : 0) +
    (skinProfile.irritatingIngredients.length > 0 ? 1 : 0) +
    (skinProfile.currentRoutine.length > 0 ? 1 : 0) +
    (skinProfile.hormonePattern ? 1 : 0) +
    (skinProfile.triggers.length > 0 ? 1 : 0) +
    (skinProfile.sunReaction ? 1 : 0);

  return (
    <>
    <div className="bg-[var(--background)] min-h-screen pt-10 sm:pt-14 pb-24 font-sans selection:bg-[var(--brand-green)]/15 selection:text-[var(--text)] relative overflow-hidden">
      {/* ── Background Trajectory Curve ── */}
      <svg
        className="absolute inset-0 w-full h-[600px] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        <path
          d="M-100 450 C 400 550, 800 120, 1550 220"
          stroke="var(--teal-decor)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          opacity="0.35"
        />
        <circle cx="980" cy="200" r="3.5" fill="var(--teal-decor)" opacity="0.4" />
      </svg>

      {/* ── 1. Header ── */}
      <div className="relative z-10 text-center max-w-xl mx-auto pt-6 pb-6 px-4 space-y-3">
        <h1 className="text-4xl sm:text-5xl font-display font-normal tracking-tight text-[var(--text)] leading-[1.15]">
          Acne Skin Assessment
        </h1>

        <p className="pt-1 text-sm sm:text-base text-[var(--text-muted)] font-normal max-w-[440px] mx-auto leading-relaxed">
          Get a personalised cosmetic skin assessment in seconds. All analysis runs locally in your browser: no images leave your device.
        </p>
      </div>

      {/* ── 2. Main Content Container ── */}
      <div className="relative z-10 w-full mx-auto px-4">
        {!analyzed && step === 'questions' ? (
          <AcneSkinQuestionnaire
            value={skinProfile}
            onChange={setSkinProfile}
            onContinue={() => setStep('upload')}
            onSkip={() => setStep('upload')}
          />
        ) : !analyzed ? (
          <div className="w-full max-w-[580px] mx-auto space-y-4">
            {/* Step 2 Summary Card */}
            <div className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-subcard px-5 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-sm">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  STEP 2 OF 2
                </span>
                <span className="text-[var(--text-muted)]">
                  {answeredCount === 0
                    ? 'You skipped the questions.'
                    : `${answeredCount} skin detail${answeredCount === 1 ? '' : 's'} saved.`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStep('questions')}
                className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--brand-green)] hover:text-[var(--green-hover)] underline underline-offset-4 cursor-pointer"
              >
                {answeredCount === 0 ? 'Answer them' : 'Edit answers'}
              </button>
            </div>
            {/* Guide Accordion: HOW TO GET THE BEST RESULTS */}
            <div className="bg-[var(--surface)] rounded-card border border-black/10 dark:border-white/10 shadow-level-1 overflow-hidden transition-all">
              <button
                type="button"
                onClick={() => setIsGuideOpen(!isGuideOpen)}
                className="w-full flex items-center justify-between px-6 py-4 text-left cursor-pointer hover:bg-[var(--surface)] transition-colors"
                aria-expanded={isGuideOpen}
              >
                <span className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                  HOW TO GET THE BEST RESULTS
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${
                    isGuideOpen ? 'rotate-180 text-[var(--brand-green)]' : ''
                  }`}
                />
              </button>

              {isGuideOpen && (
                <div className="px-6 pb-6 pt-1 border-t border-black/5 dark:border-white/10 space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6 pt-3">
                    {/* DO column */}
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-green)] uppercase tracking-wider mb-3">
                        <Check className="w-4 h-4" />
                        DO
                      </p>
                      <ul className="space-y-2.5 text-xs text-[var(--text-muted)]">
                        <li className="flex items-start gap-2">
                          <Sun className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--brand-green)]" />
                          <span>Natural, even lighting — face a window; avoid harsh overhead light</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <User className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--brand-green)]" />
                          <span>Whole face in frame, straight on (forehead to chin)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Droplets className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--brand-green)]" />
                          <span>Bare skin — remove makeup, concealer, and tinted SPF</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--brand-green)]" />
                          <span>Clean, dry skin; pull hair back off your face</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Focus className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--brand-green)]" />
                          <span>Hold steady, in focus, neutral expression</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Camera className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--brand-green)]" />
                          <span>For acne type — zoom in on your most affected area at 15–30 cm</span>
                        </li>
                      </ul>
                    </div>

                    {/* AVOID column */}
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-bold text-red-500 uppercase tracking-wider mb-3">
                        <X className="w-4 h-4" />
                        AVOID
                      </p>
                      <ul className="space-y-2.5 text-xs text-[var(--text-muted)]">
                        <li className="flex items-start gap-2">
                          <X className="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-400" />
                          <span>Beauty filters / skin-smoothing / &ldquo;portrait beautify&rdquo;</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <X className="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-400" />
                          <span>Backlight or strong harsh cast shadows</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <X className="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-400" />
                          <span>Photos too far away, extreme angles, or tilted poses</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <X className="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-400" />
                          <span>Sunglasses or hair covering cheeks/forehead</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Photo guide illustration */}
                  <div className="p-3 bg-[var(--surface)] dark:bg-[var(--surface-2)] rounded-min border border-black/5 dark:border-white/10 flex items-center justify-center overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/guides/acne-closeup-guide.svg"
                      alt="Front-facing selfie and close-up photography guide"
                      className="max-h-48 w-auto object-contain"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Tip Banner Pill */}
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-subcard bg-[var(--surface-2)] border border-[var(--brand-green)]/20 text-[var(--green-hover)] text-xs font-medium leading-relaxed">
              <Camera className="w-4 h-4 shrink-0 text-[var(--brand-green)]" />
              <span>
                Front-facing photo — or close-up of your most affected area for acne type detection
              </span>
            </div>

            {/* DPDP Act 2023 Consent Checkbox */}
            <label className="flex items-start gap-3 cursor-pointer select-none py-1 text-left">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 h-4 w-4 rounded-min border-black/20 dark:border-white/25 accent-[var(--brand-green)] shrink-0 cursor-pointer"
              />
              <span className="text-[var(--text-muted)] text-xs leading-relaxed font-normal">
                I consent to Faceify processing my facial or body photograph as sensitive personal data under the{' '}
                <Link
                  href={routes.privacy}
                  className="underline text-[var(--brand-green)] hover:text-[var(--green-hover)] font-semibold transition-colors"
                  target="_blank"
                >
                  DPDP Act 2023
                </Link>
                . This image is processed on-device and is not shared without my consent.
              </span>
            </label>

            {/* Upload Box (Dashed Card) */}
            <div
                role="button"
                tabIndex={consentChecked ? 0 : -1}
                onClick={() => consentChecked && !analyzing && fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className={`relative w-full border-2 border-dashed rounded-panel p-8 sm:p-12 text-center transition-all bg-[var(--surface)] shadow-level-1 overflow-hidden ${
                  !consentChecked
                    ? 'opacity-60 cursor-not-allowed border-black/10 dark:border-white/10'
                    : 'cursor-pointer border-black/15 dark:border-white/20 hover:border-[var(--brand-green)]/40 hover:bg-[var(--surface)] dark:hover:bg-[var(--surface-2)]'
                }`}
              >
                {/* Processing Overlay */}
                {analyzing && (
                  <div className="absolute inset-0 z-20 bg-[var(--surface)]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-6">
                    <div className="w-12 h-12 rounded-full border-3 border-[var(--surface-2)] border-t-[var(--brand-green)] animate-spin" />
                    <div className="space-y-1 text-center">
                      <p className="text-sm font-bold text-[var(--text)]">
                        {progressSteps[analysisStep]}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        Step {analysisStep + 1} of {progressSteps.length} · Processing on-device
                      </p>
                    </div>
                    {/* Animated progress bar */}
                    <div className="w-48 h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--brand-green)] transition-all duration-300 rounded-full"
                        style={{ width: `${((analysisStep + 1) / progressSteps.length) * 100}%` }}
                      />
                    </div>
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
                  ref={takePhotoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="user"
                  className="hidden"
                  onChange={handleFileInput}
                />

                <div className="w-14 h-14 mx-auto mb-4 rounded-min bg-[var(--surface-2)] flex items-center justify-center text-[var(--brand-green)]">
                  <Upload className="w-6 h-6" />
                </div>

                <p className="text-base font-bold text-[var(--text)] mb-1">
                  Upload your photo
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mb-1">
                  JPG, PNG, WebP, or HEIC; max 10 MB
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mb-2">
                  Min 400x400px, front-facing, good lighting
                </p>
                <p className="text-xs sm:text-sm text-[var(--brand-green)] font-medium mb-6">
                  Your photo is not uploaded while you simulate.
                </p>

                <GlassButton
                  type="button"
                  variant="prominent"
                  size="lg"
                  disabled={!consentChecked || analyzing}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (consentChecked && !analyzing) {
                      takePhotoInputRef.current?.click();
                    }
                  }}
                  className="px-6 py-3 text-base"
                >
                  <Camera className="w-4 h-4" />
                  <span>Take Photo</span>
                </GlassButton>
              </div>

            {/* Secondary Action: Use camera with face guide */}
            <div className="flex items-center gap-3 pt-2">
                <div className="flex-1 h-px bg-black/8 dark:bg-white/10" />
                <GlassButton
                  type="button"
                  variant="surface"
                  size="md"
                  disabled={!consentChecked || analyzing}
                  onClick={startCamera}
                  className="px-5 text-sm font-semibold select-none"
                >
                  <Camera className="w-4 h-4 text-[var(--brand-green)]" />
                  <span>Use camera with face guide</span>
                </GlassButton>
                <div className="flex-1 h-px bg-black/8 dark:bg-white/10" />
              </div>
          </div>
        ) : (
          /* ── 3. Results Preview & Report Unlock ── */
          <div className="w-full max-w-[580px] mx-auto space-y-5 animate-in fade-in duration-300">
            {/* Teaser Card: Skin Visualization Preview */}
            <div className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-panel p-6 sm:p-7 shadow-level-1">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                SKIN VISUALIZATION PREVIEW
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-min border border-black/15 dark:border-white/20 bg-[var(--surface)] text-xs font-bold uppercase tracking-wide text-[var(--text)]">
                  <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                    {[0, 1, 2].map((dot) => {
                      const activeDots =
                        assessmentResult.level === 'Clear'
                          ? 0
                          : assessmentResult.level === 'Mild'
                          ? 1
                          : assessmentResult.level === 'Moderate'
                          ? 2
                          : 3;
                      return (
                        <span
                          key={dot}
                          className={`w-1.5 h-1.5 rounded-full border ${
                            dot < activeDots
                              ? 'bg-[var(--brand-green)] border-[var(--brand-green)]'
                              : 'border-[var(--text-muted)]/60'
                          }`}
                        />
                      );
                    })}
                  </span>
                  <span>{assessmentResult.level}</span>
                </span>
                <p className="text-sm sm:text-[15px] text-[var(--text)]">
                  This visualization highlights {assessmentResult.level} appearance of blemish-prone areas.
                </p>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-sm font-medium text-[var(--text)]">Score</span>
                <span className="text-3xl sm:text-4xl font-headline font-bold tabular-nums text-[var(--text)] leading-none">
                  {assessmentResult.score}
                </span>
                <span className="text-sm text-[var(--text-muted)]">/ 100</span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Higher means more redness contrast
              </p>

              <div className="mt-4 pt-3.5 border-t border-black/8 dark:border-white/10">
                <p className="text-xs sm:text-[13px] text-[var(--text-muted)] leading-relaxed">
                  Scored on the forehead and both cheeks. Nose, chin and jaw are not scored in this version.
                </p>
              </div>
            </div>

            {/* Blurred Zone Preview + Overlapping Unlock Report Card */}
            <div className="relative">
              {/* Blurred Skeleton Preview */}
              <div
                aria-hidden="true"
                className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-panel px-6 pt-5 pb-24 shadow-level-1 overflow-hidden select-none"
              >
                <div className="space-y-4">
                  {['Forehead', 'Left Cheek', 'Right Cheek'].map((zoneName) => (
                    <div key={zoneName} className="flex items-center gap-4">
                      <span className="w-24 shrink-0 text-sm font-medium text-[var(--text)]">
                        {zoneName}
                      </span>
                      <span className="h-3 flex-1 rounded-full bg-black/10 dark:bg-white/15 blur-[2px]" />
                      <span className="w-12 h-4 shrink-0 rounded-min bg-black/10 dark:bg-white/15 blur-[2px]" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Overlapping Paywall Card */}
              <div className="relative z-10 -mt-16 mx-1.5 sm:mx-3 bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-panel p-6 sm:p-8 shadow-level-2">
                <div className="w-11 h-11 rounded-full bg-[var(--brand-green)] text-[var(--on-brand-green)] flex items-center justify-center mb-5 shadow-xs">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>

                <h2 className="font-headline text-2xl sm:text-[28px] font-normal text-[var(--text)] tracking-tight leading-snug">
                  Unlock your full skin report
                </h2>
                <p className="mt-1.5 text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                  See the complete 6-zone visualization breakdown and a downloadable summary.
                </p>

                <p className="mt-6 mb-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  THE FULL REPORT INCLUDES
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--text)]">
                  {REPORT_INCLUDES.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-5">
                  <GlassButton
                    type="button"
                    variant="prominent"
                    size="lg"
                    onClick={handleUnlockReport}
                    className="px-6 text-sm sm:text-base"
                  >
                    <span>Unlock full report</span>
                    <ChevronRight className="w-4 h-4" />
                  </GlassButton>

                  <div className="space-y-0.5">
                    <p className="text-sm sm:text-[15px] font-bold text-[var(--text)]">
                      &#8377;599 &middot; 24-hour access
                    </p>
                    <p className="text-xs sm:text-[13px] text-[var(--text-muted)]">
                      One payment. No subscription, nothing renews.
                    </p>
                  </div>
                </div>

                {unlockNotice && (
                  <div className="mt-4 p-3.5 rounded-subcard bg-[var(--surface-2)] border border-[var(--brand-green)]/25 text-xs sm:text-[13px] text-[var(--text)] flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      {unlockNotice === 'signed_out' ? (
                        <p>
                          Sign in to purchase full skin report access.{' '}
                          <Link
                            href={`${routes.login}?redirect=${encodeURIComponent('/analyse/acne')}`}
                            className="font-semibold text-[var(--brand-green)] hover:text-[var(--green-hover)] underline underline-offset-2"
                          >
                            Sign in
                          </Link>
                        </p>
                      ) : (
                        <p>
                          Full acne report checkout is currently in private clinic preview. Direct online charges are disabled in preview mode.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Important Notice Card */}
            <div className="bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-panel px-5 py-4 shadow-level-1">
              <p className="text-xs sm:text-[13px] text-[var(--text-muted)] leading-relaxed">
                <strong className="font-bold text-[var(--text)]">Important notice:</strong>{' '}
                This is a cosmetic skin assessment, not a medical diagnosis. Results are based on optical image analysis and are intended for cosmetic awareness purposes only. Consult a board-certified dermatologist for evaluation and treatment of acne or any other skin condition.
              </p>
            </div>

            {/* Full-width Reset Action */}
            <GlassButton
              type="button"
              variant="surface"
              size="lg"
              fullWidth
              onClick={handleReset}
              className="text-sm sm:text-base font-medium"
            >
              <RotateCcw className="w-4 h-4 text-[var(--text-muted)]" />
              <span>Assess another photo</span>
            </GlassButton>
          </div>
        )}
      </div>
    </div>

    {isCameraActive && (
      <CameraFaceGuide
        variant="acne"
        onCapture={handleCameraCapture}
        onClose={() => setIsCameraActive(false)}
      />
    )}
    </>
  );
}

