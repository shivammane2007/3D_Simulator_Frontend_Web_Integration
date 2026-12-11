'use client';

import { ArrowRight } from 'lucide-react';
import { GlassButton } from '@/components/ui/GlassButton';
import { cn } from '@/lib/utils';

export interface AcneQuestionnaireData {
  ageRange: string | null;
  gender: string | null;
  skinFeel: string | null;
  allergyOrSting: string | null;
  irritatingIngredients: string[];
  currentRoutine: string[];
  hormonePattern: string | null;
  triggers: string[];
  sunReaction: string | null;
}

export const INITIAL_ACNE_QUESTIONNAIRE: AcneQuestionnaireData = {
  ageRange: null,
  gender: null,
  skinFeel: null,
  allergyOrSting: null,
  irritatingIngredients: [],
  currentRoutine: [],
  hormonePattern: null,
  triggers: [],
  sunReaction: null,
};

const AGE_OPTIONS = ['Under 18', '18 to 24', '25 to 34', '35 to 44', '45 or over'];
const GENDER_OPTIONS = ['Female', 'Male', 'Prefer not to say'];
const SKIN_FEEL_OPTIONS = [
  'Oily',
  'Dry',
  'Combination (oily T-zone)',
  'Normal',
  'Sensitive',
  'Not sure',
];
const STING_OPTIONS = ['Yes', 'No', 'Not sure'];
const IRRITANT_OPTIONS = [
  'Benzoyl peroxide',
  'Salicylic acid (BHA)',
  'Retinoids (adapalene, retinol)',
  'Glycolic or lactic acid (AHA)',
  'Fragrance',
];
const CURRENT_USE_OPTIONS = [
  'Gentle cleanser',
  'Salicylic acid',
  'Benzoyl peroxide',
  'Retinoid',
  'AHA exfoliant',
  'Niacinamide',
  'Moisturiser',
  'Sunscreen',
  'A prescription acne treatment',
];
const HORMONE_OPTIONS = ['Yes', 'No', 'Sometimes', 'Prefer not to say'];
const TRIGGER_OPTIONS = [
  'Makeup or foundation',
  'Hair oils, pomades or styling products',
  'Helmets, caps, straps or masks',
  'Shaving',
  'Phone, pillowcase or hands on the face',
  'Certain foods',
];
const SUN_REACTION_OPTIONS = [
  { code: 'I', label: 'Always burns, never tans' },
  { code: 'II', label: 'Usually burns, tans minimally' },
  { code: 'III', label: 'Sometimes burns, tans gradually' },
  { code: 'IV', label: 'Rarely burns, tans easily' },
  { code: 'V', label: 'Very rarely burns, tans very easily' },
  { code: 'VI', label: 'Never burns, deeply pigmented skin' },
  { code: '?', label: 'Not sure' },
];

function ChoiceChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'min-h-[44px] px-4 py-2 rounded-full border text-sm font-medium transition-all cursor-pointer select-none',
        selected
          ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)] border-transparent shadow-xs font-semibold'
          : 'bg-[var(--surface)] border-black/15 dark:border-white/15 text-[var(--text)] hover:border-[var(--brand-green)]/45 hover:bg-[var(--surface-2)]'
      )}
    >
      {label}
    </button>
  );
}

export default function AcneSkinQuestionnaire({
  value,
  onChange,
  onContinue,
  onSkip,
}: {
  value: AcneQuestionnaireData;
  onChange: (next: AcneQuestionnaireData) => void;
  onContinue: () => void;
  onSkip: () => void;
}) {
  const toggleSingle = (
    field: 'ageRange' | 'gender' | 'skinFeel' | 'allergyOrSting' | 'hormonePattern' | 'sunReaction',
    option: string
  ) => {
    onChange({
      ...value,
      [field]: value[field] === option ? null : option,
    });
  };

  const toggleMulti = (
    field: 'irritatingIngredients' | 'currentRoutine' | 'triggers',
    option: string
  ) => {
    const current = value[field];
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    onChange({
      ...value,
      [field]: next,
    });
  };

  return (
    <div className="w-full max-w-[680px] mx-auto bg-[var(--surface)] rounded-panel border border-black/10 dark:border-white/10 shadow-level-1 p-6 sm:p-8 text-left space-y-6">
      {/* Step Header */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--brand-green)]">
          STEP 1 OF 2
        </p>
        <h2 className="font-headline text-2xl sm:text-3xl font-normal text-[var(--text)] tracking-tight">
          Personalize your results
        </h2>
        <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
          Answer a few optional questions before your photo so your report is tailored from the start. Skip any you prefer not to answer.
        </p>
      </div>

      {/* Section: YOUR SKIN */}
      <div className="border-t border-black/8 dark:border-white/10 pt-5 space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
          YOUR SKIN
        </p>

        {/* Age range */}
        <div className="space-y-2.5">
          <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
            Your age range
          </p>
          <div className="flex flex-wrap gap-2">
            {AGE_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.ageRange === opt}
                onClick={() => toggleSingle('ageRange', opt)}
              />
            ))}
          </div>
        </div>

        {/* Gender */}
        <div className="space-y-2.5">
          <div>
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
              Your gender
            </p>
            <p className="text-xs sm:text-[13px] text-[var(--text-muted)] mt-0.5">
              Optional. It adds advice for patterns that differ between women and men, never your scores.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {GENDER_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.gender === opt}
                onClick={() => toggleSingle('gender', opt)}
              />
            ))}
          </div>
        </div>

        {/* Skin feel */}
        <div className="space-y-2.5">
          <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
            How does your skin usually feel?
          </p>
          <div className="flex flex-wrap gap-2">
            {SKIN_FEEL_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.skinFeel === opt}
                onClick={() => toggleSingle('skinFeel', opt)}
              />
            ))}
          </div>
        </div>

        {/* Stinging / Allergies */}
        <div className="space-y-2.5">
          <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
            Do products often sting, burn or redden your skin, or do you have known skin allergies?
          </p>
          <div className="flex flex-wrap gap-2">
            {STING_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.allergyOrSting === opt}
                onClick={() => toggleSingle('allergyOrSting', opt)}
              />
            ))}
          </div>
        </div>

        {/* Irritating ingredients */}
        <div className="space-y-2.5">
          <div>
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
              Ingredients that irritate you or that you prefer to avoid
            </p>
            <p className="text-xs sm:text-[13px] text-[var(--text-muted)] mt-0.5">
              Choose any that apply, or none.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {IRRITANT_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.irritatingIngredients.includes(opt)}
                onClick={() => toggleMulti('irritatingIngredients', opt)}
              />
            ))}
          </div>
        </div>

        {/* Current routine */}
        <div className="space-y-2.5">
          <div>
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
              What do you use now?
            </p>
            <p className="text-xs sm:text-[13px] text-[var(--text-muted)] mt-0.5">
              Choose any that apply, or none.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CURRENT_USE_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.currentRoutine.includes(opt)}
                onClick={() => toggleMulti('currentRoutine', opt)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Section: POSSIBLE TRIGGERS */}
      <div className="border-t border-black/8 dark:border-white/10 pt-5 space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
          POSSIBLE TRIGGERS
        </p>

        {/* Hormonal pattern */}
        <div className="space-y-2.5">
          <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
            Do your breakouts seem to follow your cycle or other hormone changes?
          </p>
          <div className="flex flex-wrap gap-2">
            {HORMONE_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.hormonePattern === opt}
                onClick={() => toggleSingle('hormonePattern', opt)}
              />
            ))}
          </div>
        </div>

        {/* Lifestyle / contact triggers */}
        <div className="space-y-2.5">
          <div>
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
              Do any of these seem linked to your breakouts?
            </p>
            <p className="text-xs sm:text-[13px] text-[var(--text-muted)] mt-0.5">
              Choose any that apply, or none.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {TRIGGER_OPTIONS.map((opt) => (
              <ChoiceChip
                key={opt}
                label={opt}
                selected={value.triggers.includes(opt)}
                onClick={() => toggleMulti('triggers', opt)}
              />
            ))}
          </div>
        </div>

        {/* Fitzpatrick skin reaction */}
        <div className="border-t border-black/8 dark:border-white/10 pt-5 space-y-3">
          <div>
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
              How does your skin react to the sun?
            </p>
            <p className="text-xs sm:text-[13px] text-[var(--text-muted)] mt-0.5">
              Optional. It adjusts the routine and the peel advice, never your scores.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SUN_REACTION_OPTIONS.map((opt) => {
              const selected = value.sunReaction === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => toggleSingle('sunReaction', opt.code)}
                  aria-pressed={selected}
                  className={cn(
                    'min-h-[48px] px-3.5 py-2.5 rounded-subcard border text-left flex items-center gap-3 transition-all cursor-pointer select-none',
                    selected
                      ? 'border-[var(--brand-green)] bg-[var(--brand-green)]/10 ring-1 ring-[var(--brand-green)]/30 text-[var(--text)]'
                      : 'border-black/10 dark:border-white/15 bg-[var(--surface)] hover:border-[var(--brand-green)]/40 hover:bg-[var(--surface-2)] text-[var(--text)]'
                  )}
                >
                  <span
                    className={cn(
                      'w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors',
                      selected
                        ? 'bg-[var(--brand-green)] text-[var(--on-brand-green)]'
                        : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                    )}
                  >
                    {opt.code}
                  </span>
                  <span className="text-sm font-medium leading-snug">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="border-t border-black/8 dark:border-white/10 pt-5 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[44px] inline-flex items-center px-2 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
        >
          Skip the questions
        </button>

        <GlassButton
          type="button"
          variant="prominent"
          size="lg"
          onClick={onContinue}
          className="px-7 text-base font-semibold"
        >
          <span>Continue to photo</span>
          <ArrowRight className="w-4 h-4" />
        </GlassButton>
      </div>
    </div>
  );
}
