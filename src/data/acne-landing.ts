export type SeverityLevel = 'Clear' | 'Mild' | 'Moderate' | 'Severe';

export interface AcneZoneSample {
  name: string;
  level: SeverityLevel;
  score: number;
  closestMatch?: string;
}

export interface SpotMarker {
  x: number;
  y: number;
  w?: number;
}

export interface AcneSampleCase {
  id: 'clear' | 'mild' | 'moderate' | 'severe';
  imageSrc: string;
  overallLevel: SeverityLevel;
  overallScore: number;
  spotsMarked: number;
  zones: AcneZoneSample[];
  pinMarkers?: { label: '1' | '2'; x: number; y: number }[];
  spotBoxes: SpotMarker[];
  zoneFill: string;
  caption: string;
  alt: string;
}

export const ACNE_LANDING_COPY = {
  metaTitle: 'Acne Analyser: Your Acne, Mapped Zone by Zone',
  metaDescription:
    'One selfie, your forehead and both cheeks scored for redness in your browser, with every number pinned to your photo. Your overall result is free. Cosmetic awareness, not a diagnosis.',
  hero: {
    eyebrow: 'ACNE ANALYSER',
    heading: 'Your acne, mapped on your own photo.',
    subtext:
      'One selfie. Your forehead and both cheeks, each scored for redness in your browser, with every number pinned to the place it came from.',
    cta: 'Analyse my skin',
    priceNote: 'Your overall result is free. The full report is ₹599 for 24 hours.',
    figureLabel: 'Real analyser output',
    figureCaption:
      "Unedited output from the Acne Analyser on a sample face, not a patient's photo. Forehead and cheeks are scored; nose, chin and jaw are not scored in this version.",
  },
  stats: {
    label: 'The analyser in numbers',
    items: [
      {
        figure: '3',
        text: 'zones scored on their own: forehead, left cheek and right cheek',
      },
      {
        figure: '5',
        text: 'lesion types it can name as the closest match, from red spots or a close-up of one spot',
      },
      {
        figure: 'Seconds',
        text: 'to a result, worked out on your device',
      },
      {
        figure: '6',
        text: 'skin types to choose from by how your skin reacts to sun. Asked, never guessed from the photo',
      },
    ],
  },
  steps: {
    eyebrow: 'How it works',
    heading: 'From one selfie to a map of your skin.',
    items: [
      {
        id: 'photo',
        imageSrc: '/images/acne-analyser/step-selfie.jpg',
        imageAlt: 'Person holding a smartphone toward natural window daylight to take a straight-on selfie',
        title: 'Take one selfie',
        body: 'Face a window, pull your hair back and take one straight-on photo of bare skin, with no filters.',
      },
      {
        id: 'map',
        imageSrc: '/images/acne-analyser/step-result.jpg',
        imageAlt: 'Smartphone and laptop on a minimalist oak desk illustrating on-device browser scoring',
        title: 'See your overall result',
        body: 'Your browser works out your overall level and score in seconds. It is free, and you do not need an account.',
      },
      {
        id: 'report',
        imageSrc: '/images/acne-analyser/step-report.jpg',
        imageAlt: 'Notebook, fountain pen, and glass of water representing the full 24-hour skin report',
        title: 'Unlock the full report',
        body: 'One payment opens the zone scores, closest-match lesion types, a treatment ladder and a routine for 24 hours.',
      },
    ],
  },
  report: {
    eyebrow: 'The full report',
    heading: 'Everything the score is made of.',
    subtext: 'Your overall level and score are free. The full report is everything underneath them.',
    items: [
      {
        id: 'zoneMap',
        title: 'A zone map on your photo',
        body: 'Your forehead and both cheeks drawn on your own face and tinted by level, so you can see where each number comes from.',
      },
      {
        id: 'zoneScores',
        title: 'A score for each zone',
        body: 'Forehead, left cheek and right cheek, each with its own score out of 100 and its level. Nose, chin and jaw are not scored in this version.',
      },
      {
        id: 'lesionTypes',
        title: 'The closest lesion type, where there is redness',
        body: 'Where a zone shows redness, an image model looks at close crops of the inflamed spots it finds and names the closest of five types: blackheads, whiteheads, papules, pustules or cysts. Clear skin gets no label, and a match is never a diagnosis.',
      },
      {
        id: 'ladder',
        title: 'A treatment ladder',
        body: 'The care options in the 2024 American Academy of Dermatology acne guideline, grouped by how firmly the evidence supports each one, to discuss with a dermatologist.',
      },
      {
        id: 'routine',
        title: 'A morning and evening routine',
        body: 'Cleanse, treat, moisturise and protect, with the active ingredients to look for. If you tan easily or have darker skin, it adds care against the dark marks acne can leave. Ingredients, never brands.',
      },
      {
        id: 'share',
        title: 'A printable report and a dermatologist summary',
        body: "Print the report or save it, and copy a short summary in a dermatologist's terms to bring to an appointment.",
      },
      {
        id: 'history',
        title: 'Scan history',
        body: 'Save a scan to your account and compare each zone the next time you check.',
      },
    ],
  },
  different: {
    eyebrow: 'Why it is different',
    heading: 'A skin score you can check.',
    columns: {
      work: {
        title: 'It shows its work.',
        body: 'Every score sits on your own photo, zone by zone, so you can see where a number came from instead of taking one figure on trust.',
      },
      skinTone: {
        title: 'Honest about darker skin.',
        body: 'Your skin type is asked, never guessed from the photo. Tell us how your skin reacts to sun and your routine adds care against the dark marks acne can leave, which often bother people as much as the acne itself. And we say plainly where the analyser reads darker skin less well.',
        stat: '58.2%',
        statText:
          'of patients consulting a dermatologist for acne in an Asian Acne Board study had dark marks left by acne.',
        statCitation: 'Abad-Casintahan et al, 2016.',
        statNote:
          '324 patients across seven Asian countries. A figure for people who saw a dermatologist, not for everyone with acne.',
      },
      language: {
        title: "A dermatologist's vocabulary, not a dermatologist's verdict.",
        body: 'Zone scores, closest-match lesion types and a treatment ladder set out in the terms of the 2024 American Academy of Dermatology guideline. It never claims an IGA, GAGS or Hayashi grade: those scales are built for a trained examiner, and GAGS also scores the chest and back.',
      },
    },
  },
  gallery: {
    eyebrow: 'Real output',
    heading: 'Clear to severe, unedited.',
    subtext:
      "Each card is the analyser's own result on a sample face, with nothing retouched. Forehead and cheeks are scored and tinted; nose, chin and jaw are not scored in this version.",
    overall: 'Overall',
    unscoredZones: 'Nose, chin, jaw',
    notScored: 'Not scored',
    spotsMarkedLabel: 'Spots marked',
    caption: 'Sample face, not a patient. Unedited analyser output.',
    shortCaption: 'Sample face, not a patient. Unedited',
    note: 'The darker the skin, the less contrast redness has in a photo, so acne on darker skin can read a level lower than it looks. If your skin is darker, treat a low result as a floor, not a verdict.',
  },
  limits: {
    eyebrow: 'Honest limits',
    heading: 'What a photo can and cannot see.',
    subtext: 'What the analyser does not see, with the studies behind the limits that have one.',
    disclaimer:
      'The Acne Analyser is for cosmetic awareness. It is not a diagnosis and does not replace an examination by a dermatologist. If your acne is painful, leaving scars or getting worse, see one.',
    sourcesHeading: 'Sources',
    items: [
      {
        id: 'comedones',
        title: 'Blackheads and whiteheads are not red.',
        body: 'The analyser reads redness, so a face with only blackheads and whiteheads can read Clear. Photographs miss small, non-inflamed spots in general. These types are matched only from a close-up photo of a single spot.',
      },
      {
        id: 'zones',
        title: 'Nose, chin and jaw are not scored.',
        body: 'Stubble, lips and nostrils read as redness there, so this version leaves those zones out. Acne along the jawline does not change your result.',
      },
      {
        id: 'marks',
        title: 'Dark marks are not measured.',
        body: 'The marks old spots leave behind are not scored. Even dermatologists disagree on whether a mark is redness or a dark mark, most of all when active acne is present.',
      },
      {
        id: 'darkerSkin',
        title: 'Darker skin can read lower.',
        body: 'Redness shows less contrast on darker skin, so the same acne can score a level lower. Research on software that grades acne from photos is also narrow: a 2025 review found most studies used photos of only a few ethnic groups. Read a low result on darker skin with extra caution.',
      },
      {
        id: 'depth',
        title: 'A photo cannot feel depth.',
        body: 'Nodules and cysts are judged partly by touch and depth, which no camera can supply. Treat a cyst match as a reason to see a dermatologist, not as a finding.',
      },
      {
        id: 'notDermatologist',
        title: 'Software is not a dermatologist.',
        body: "The Acne Analyser has not been through a clinical study, so it makes no claim about how often it agrees with one. A dermatologist's examination remains the standard.",
      },
    ],
    sources: [
      'Reynolds RV, Yeung H, Cheng CE, et al. Guidelines of care for the management of acne vulgaris. Journal of the American Academy of Dermatology. 2024.',
      'Abad-Casintahan F, Chow SK, Goh CL, et al. Frequency and characteristics of acne-related post-inflammatory hyperpigmentation (Asian Acne Board study, n = 324 across seven Asian countries). Journal of Dermatology. 2016.',
      '2025 systematic review on demographic and skin-tone representation in automated photographic acne grading software.',
    ],
  },
  price: {
    eyebrow: 'Pricing',
    heading: 'Start free. Pay once for the full report.',
    subtext:
      'The analysis and your overall result cost nothing. If you want the detail zone by zone, one payment opens the full report for 24 hours.',
    cardLabel: 'Full report',
    amount: '₹599',
    per: 'for 24 hours of access',
    terms: 'One payment. No subscription, nothing renews.',
    checklist: [
      'The zone map on your own photo',
      'A score and level for your forehead and each cheek',
      'A treatment ladder and a morning and evening routine',
      'A printable report and a dermatologist summary',
      'Saved scans to compare over time',
    ],
    cta: 'Start with the free result',
    ctaNote: 'You see your overall result before you decide.',
  },
  faq: {
    heading: 'Questions, answered.',
    items: [
      {
        id: 'diagnosis',
        q: 'Is this a diagnosis?',
        a: 'No. The Acne Analyser is a cosmetic awareness tool. It describes what your photo shows, zone by zone, and points to the kinds of care the 2024 American Academy of Dermatology guideline describes. It does not diagnose acne or any other condition, and it does not replace a dermatologist.',
      },
      {
        id: 'upload',
        q: 'Does my photo get uploaded?',
        a: 'The analysis runs in your browser, so your photo is not uploaded to be analysed. If you choose to save a scan to your history, a small thumbnail and your result are stored in your account so your history can show them. Your full-size photo is not part of a saved scan.',
      },
      {
        id: 'photo',
        q: 'What makes a good photo?',
        a: 'Face a window for even, natural light. Use clean, bare skin with no makeup or tinted sunscreen, pull your hair back, and hold the phone straight on so your whole face, forehead to chin, is in frame. Turn off beauty filters. JPEG, PNG and WebP photos all work.',
      },
      {
        id: 'includes',
        q: 'What do I get?',
        a: 'Every analysis shows your overall level and score. The full report adds the zone map on your photo, a score for your forehead and each cheek, the closest-match lesion type where inflamed spots are found, a treatment ladder set out against the 2024 American Academy of Dermatology guideline, a morning and evening routine, a printable report, a summary for your dermatologist and your scan history.',
      },
      {
        id: 'types',
        q: 'How does it name lesion types?',
        a: 'Only where a zone shows redness. An image model looks at close crops of the inflamed spots the analyser finds and names the closest of five types: blackheads, whiteheads, papules, pustules or cysts. Clear skin never gets a type. It is a closest match, not a diagnosis. Blackheads and whiteheads are not red, so they are matched only from a close-up photo of a single spot.',
      },
      {
        id: 'zones',
        q: 'Why are the nose, chin and jaw not scored?',
        a: 'In those zones, stubble, lips and nostrils look like redness to a camera, and the scores they produced were misleading. So this version scores your forehead and both cheeks, and shows the nose, chin and jaw as not scored. Acne along the jawline does not change your result, so mention it to your dermatologist.',
      },
      {
        id: 'skinTones',
        q: 'Does it work on my skin tone?',
        a: 'It runs on every skin tone, but redness, which is what it measures, shows less contrast on darker skin, so the same acne can read a level lower. Your skin type is never guessed from your photo: you can answer one optional question about how your skin reacts to sun, and your routine adds care against dark marks. On darker skin, read a low result with extra caution.',
      },
      {
        id: 'dermatologist',
        q: 'Can I share it with my dermatologist?',
        a: "Yes. The full report includes a printable report and a short plain-text summary in a dermatologist's terms, which you can paste into a message or bring to an appointment. It is a starting point for that conversation, not a substitute for the examination.",
      },
      {
        id: 'access',
        q: 'How long does access last?',
        a: 'One payment opens the full report for 24 hours. Every analysis you run in that window shows the full report, and the scans you save stay in your account. There is no subscription and nothing renews.',
      },
    ],
  },
  closing: {
    heading: 'Your overall result is free. See where you stand.',
    cta: 'Analyse my skin',
  },
} as const;

export const ACNE_SAMPLE_CASES: AcneSampleCase[] = [
  {
    id: 'clear',
    imageSrc: '/images/acne-analyser/sample-clear.jpg',
    overallLevel: 'Clear',
    overallScore: 15,
    spotsMarked: 0,
    zoneFill: 'rgba(110, 148, 128, 0.24)',
    zones: [
      { name: 'Forehead', level: 'Clear', score: 2 },
      { name: 'Left cheek', level: 'Mild', score: 20 },
      { name: 'Right cheek', level: 'Mild', score: 21 },
    ],
    spotBoxes: [],
    caption: 'Sample face, not a patient. Unedited',
    alt: "A sample face with its acne zones tinted by level. Overall level: Clear.",
  },
  {
    id: 'mild',
    imageSrc: '/images/acne-analyser/sample-mild.jpg',
    overallLevel: 'Mild',
    overallScore: 36,
    spotsMarked: 23,
    zoneFill: 'rgba(138, 168, 124, 0.26)',
    zones: [
      { name: 'Forehead', level: 'Mild', score: 33 },
      { name: 'Left cheek', level: 'Moderate', score: 47, closestMatch: 'Pustules' },
      { name: 'Right cheek', level: 'Mild', score: 28, closestMatch: 'Papules' },
    ],
    spotBoxes: [
      { x: 43, y: 27, w: 3 },
      { x: 54, y: 29, w: 3 },
      { x: 35, y: 54, w: 3.5 },
      { x: 38, y: 57, w: 3 },
      { x: 33, y: 58, w: 3 },
      { x: 65, y: 53, w: 3 },
      { x: 68, y: 56, w: 3.5 },
      { x: 64, y: 58, w: 3 },
      { x: 61, y: 61, w: 3 },
    ],
    caption: 'Sample face, not a patient. Unedited',
    alt: "A sample face with its acne zones tinted by level. Overall level: Mild.",
  },
  {
    id: 'moderate',
    imageSrc: '/images/acne-analyser/sample-moderate.jpg',
    overallLevel: 'Moderate',
    overallScore: 52,
    spotsMarked: 25,
    zoneFill: 'rgba(205, 168, 92, 0.30)',
    pinMarkers: [
      { label: '2', x: 33, y: 52.5 },
      { label: '1', x: 67, y: 52.5 },
    ],
    zones: [
      { name: 'Forehead', level: 'Moderate', score: 46, closestMatch: 'Papules' },
      { name: 'Left cheek', level: 'Moderate', score: 55, closestMatch: 'Papules' },
      { name: 'Right cheek', level: 'Moderate', score: 55, closestMatch: 'Pustules' },
    ],
    spotBoxes: [
      { x: 39, y: 29, w: 3.2 },
      { x: 44, y: 31, w: 3 },
      { x: 52, y: 26, w: 3 },
      { x: 57, y: 29, w: 3.2 },
      { x: 61, y: 31, w: 3 },
      { x: 31, y: 56, w: 3.2 },
      { x: 34, y: 58, w: 3.4 },
      { x: 32, y: 61, w: 3 },
      { x: 36, y: 62, w: 3 },
      { x: 64, y: 55, w: 3.2 },
      { x: 68, y: 57, w: 3.4 },
      { x: 66, y: 60, w: 3 },
    ],
    caption: 'Sample face, not a patient. Unedited',
    alt: "A sample face with the Acne Analyser's zone map drawn over it. Overall level: Moderate, 52 out of 100.",
  },
  {
    id: 'severe',
    imageSrc: '/images/acne-analyser/sample-severe.jpg',
    overallLevel: 'Severe',
    overallScore: 79,
    spotsMarked: 91,
    zoneFill: 'rgba(205, 108, 92, 0.32)',
    zones: [
      { name: 'Forehead', level: 'Severe', score: 73, closestMatch: 'Pustules' },
      { name: 'Left cheek', level: 'Severe', score: 81, closestMatch: 'Papules' },
      { name: 'Right cheek', level: 'Severe', score: 82, closestMatch: 'Pustules' },
    ],
    spotBoxes: [
      { x: 37, y: 25, w: 3.2 },
      { x: 42, y: 27, w: 3.2 },
      { x: 48, y: 24, w: 3.4 },
      { x: 54, y: 28, w: 3.2 },
      { x: 59, y: 25, w: 3.2 },
      { x: 30, y: 50, w: 3.4 },
      { x: 34, y: 54, w: 3.4 },
      { x: 32, y: 58, w: 3.2 },
      { x: 37, y: 59, w: 3.2 },
      { x: 39, y: 63, w: 3 },
      { x: 62, y: 50, w: 3.4 },
      { x: 66, y: 53, w: 3.4 },
      { x: 64, y: 57, w: 3.2 },
      { x: 68, y: 59, w: 3.2 },
      { x: 60, y: 62, w: 3 },
    ],
    caption: 'Sample face, not a patient. Unedited',
    alt: "A sample face with its acne zones tinted by level. Overall level: Severe.",
  },
];
