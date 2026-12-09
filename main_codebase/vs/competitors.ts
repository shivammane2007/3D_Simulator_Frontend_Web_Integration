/**
 * Competitor data for `/vs/<slug>` comparison pages.
 *
 * GEO/SEO target: high-intent commercial keywords like
 * "crisalix vs faceify", "vectra alternative", "facetouchup competitor".
 * These pages tend to convert at 3-5× the rate of generic marketing
 * pages because the searcher is already in evaluation mode.
 *
 * Each competitor entry needs:
 *   - Name + canonical URL
 *   - One-paragraph honest summary
 *   - 6-8 comparison rows (price, hardware, procedures, etc.)
 *   - 3-5 "when to choose them" honest-broker callouts
 *   - 3-5 "when to choose Faceify" callouts
 *
 * All claims are verifiable from public sources at time of writing
 * (2026-05). Update if competitors change pricing/features.
 */

import type { DataTranslator } from "@/lib/i18n/data-keys";

export interface ComparisonRow {
    feature: string;
    competitor: string;
    faceify: string;
    /** "win" | "lose" | "neutral": drives the icon color in the table. */
    verdict: 'win' | 'lose' | 'neutral';
}

export interface Competitor {
    slug: string;
    name: string;
    /** Canonical homepage. */
    url: string;
    tagline: string;
    summary: string;
    /** When you'd pick the competitor honestly. */
    whenToChooseThem: string[];
    /** When Faceify Labs is the better fit. */
    whenToChooseFaceify: string[];
    rows: ComparisonRow[];
}

export const COMPETITORS: Record<string, Competitor> = {
    crisalix: {
        slug: 'crisalix',
        name: 'Crisalix',
        url: 'https://www.crisalix.com',
        tagline: '3D consultation platform with mobile capture hardware',
        summary:
            'Crisalix is one of the longest-standing aesthetic simulation vendors. It pairs a mobile capture device (Crisalix S | Mobile Studio) with a cloud-rendered 3D model used during consultation. Strong fit for high-end clinics that already own the hardware and want a true 3D scan rather than a 2D mesh preview.',
        whenToChooseThem: [
            'You want a true 3D scan from a hardware capture device.',
            'You already own a Crisalix S unit or budget allows the hardware purchase.',
            'You\'re a single specialty (breast) clinic where their breast module excels.',
            'Your consult workflow is desk-anchored and you don\'t need iPad mobility.',
        ],
        whenToChooseFaceify: [
            'You want to start same-day with no hardware purchase or installation.',
            'Patient privacy is non-negotiable. Simulation runs in your browser: your photo is not uploaded while you simulate.',
            'You need 85 procedures across face, body, dental, and hair, not just breast.',
            'You want to demo to patients via a free /demo URL before they book.',
            'Budget is a constraint: Crisalix typically runs €15k–25k upfront + annual fees.',
        ],
        rows: [
            { feature: 'Hardware required', competitor: '3D capture device (Crisalix S)', faceify: 'Any modern browser', verdict: 'win' },
            { feature: 'Photo processing', competitor: 'Cloud upload', faceify: 'Runs in your browser', verdict: 'win' },
            { feature: 'Procedure count', competitor: '~10 (face + breast focus)', faceify: '90 across 6 categories', verdict: 'win' },
            { feature: 'Free demo for patients', competitor: 'No (clinic-only)', faceify: 'Yes: /demo, no signup', verdict: 'win' },
            { feature: '3D model', competitor: 'True scan-based 3D', faceify: '2D mesh + 3D viewer (12 procedures)', verdict: 'lose' },
            { feature: 'Starting price', competitor: 'Hardware + €5k+/yr', faceify: 'Annual seat, priced by country', verdict: 'win' },
            { feature: 'Setup time', competitor: 'Days (hardware install + training)', faceify: '60 seconds', verdict: 'win' },
            { feature: 'iPad / mobile', competitor: 'Limited', faceify: 'Native browser, all devices', verdict: 'win' },
        ],
    },

    vectra: {
        slug: 'vectra',
        name: 'Vectra (Canfield Scientific)',
        url: 'https://www.canfieldsci.com/imaging-systems/vectra-h2-3d-imaging-system/',
        tagline: 'Premium hardware-based 3D imaging for high-volume practices',
        summary:
            'Vectra (made by Canfield) is the industry-standard 3D camera system in high-end aesthetic surgery. Multi-camera systems (Vectra XT, M3, H2) capture true 3D meshes used by surgeons for measurement, simulation, and patient education. The gold standard if budget is no object, but the $25k–60k+ entry cost rules it out for most clinics.',
        whenToChooseThem: [
            'You operate a high-volume practice that can amortize $25k–60k+ in hardware.',
            'You need pre/post-op measurement-grade 3D mesh accuracy for research or training.',
            'You\'re running a hospital surgery department with capital budget.',
            'You want the marketing prestige of having "Vectra" branding in your consult room.',
        ],
        whenToChooseFaceify: [
            'You\'re a 1-3 surgeon clinic without hospital-grade capital budget.',
            'You want a privacy-first design. Simulation runs in your browser: your photo is not uploaded while you simulate.',
            'You need to start charging next week, not after a 6-week installation.',
            'Your patients are mobile-first: 90% of demo traffic is iPad / phone.',
            'You want patient self-serve previews (Vectra requires the surgeon present).',
        ],
        rows: [
            { feature: 'Hardware cost', competitor: '$25,000–$60,000+', faceify: '$0 (browser only)', verdict: 'win' },
            { feature: 'Setup time', competitor: '4-6 weeks (delivery + training)', faceify: 'Same day', verdict: 'win' },
            { feature: 'Procedure count', competitor: '~6 surgical (face + breast)', faceify: '90 across 6 categories', verdict: 'win' },
            { feature: 'Patient privacy', competitor: 'Cloud-stored 3D scans', faceify: 'Runs in your browser', verdict: 'win' },
            { feature: '3D fidelity', competitor: 'True multi-camera 3D (best in class)', faceify: '2D mesh + 3D viewer for some procedures', verdict: 'lose' },
            { feature: 'Subscription', competitor: 'Annual contract, hardware lock-in', faceify: 'Annual seat, no hardware', verdict: 'win' },
            { feature: 'Patient self-serve demo', competitor: 'No', faceify: 'Yes: every procedure free at /demo', verdict: 'win' },
            { feature: 'Multi-procedure consultation', competitor: 'Single procedure per session', faceify: 'Stack multiple procedures live', verdict: 'win' },
        ],
    },

    facetouchup: {
        slug: 'facetouchup',
        name: 'FaceTouchUp',
        url: 'https://www.facetouchup.com',
        tagline: 'Manual brush-based rhinoplasty editor with mobile app',
        summary:
            'FaceTouchUp is a long-running consumer-facing app focused on manual photo editing: the user uses brush tools (shrink, grow, reshape) to manually morph specific facial areas. Strong rhinoplasty community, low barrier to entry, but lacks the parametric clinical precision surgeons need for consultation planning.',
        whenToChooseThem: [
            'You want a simple consumer-facing photo editor patients use solo.',
            'You\'re primarily evaluating rhinoplasty changes via manual freehand brush edits.',
            'You don\'t need clinical safety constraints: patient is just exploring.',
            'You like the existing FaceTouchUp community and shared transformations.',
        ],
        whenToChooseFaceify: [
            'You need parametric (slider-based) controls calibrated to clinical dosing.',
            'You want anatomical safety constraints: Faceify clamps eye/lip displacement to prevent distortion.',
            'You need 85 procedures, not just nose / lips / eyes.',
            'You want 468-point face mesh, not landmark-free brush warping.',
            'You want share links that preserve the exact parameter state for surgeon review.',
        ],
        rows: [
            { feature: 'Procedure model', competitor: 'Manual brush warp', faceify: 'Parametric clinical sliders', verdict: 'win' },
            { feature: 'Procedure count', competitor: '~6 (rhino, lips, eyes)', faceify: '90 across 6 categories', verdict: 'win' },
            { feature: 'Face mesh', competitor: 'Landmark-free brush', faceify: '468-point anatomical mesh', verdict: 'win' },
            { feature: 'Safety constraints', competitor: 'None: user can warp freely', faceify: 'Per-procedure anatomical clamps', verdict: 'win' },
            { feature: 'Consultation share link', competitor: 'No', faceify: 'One-click share with state preserved', verdict: 'win' },
            { feature: 'Entry barrier', competitor: 'Lower (consumer-friendly)', faceify: 'Slightly higher (clinical sliders)', verdict: 'lose' },
            // COMPLIANCE KILL-SWITCH: no patient price on public comparison
            // pages while patient checkout is gated. Surgeon pricing stays.
            { feature: 'Pricing model', competitor: 'In-app purchases per procedure', faceify: 'Credit: 24h access to one simulator', verdict: 'neutral' },
            { feature: 'Surgeon-facing tier', competitor: 'No formal SaaS', faceify: 'Annual seat, priced by country', verdict: 'win' },
        ],
    },

    aedit: {
        slug: 'aedit',
        name: 'AEDIT',
        url: 'https://aedit.com',
        tagline: 'Provider discovery network with simulation as a lead-gen tool',
        summary:
            'AEDIT operates as a provider directory + simulation experience. The simulation is the funnel; the business is referral fees from connected providers. Strong fit for patients who want to find a surgeon AND see results, but providers don\'t own the relationship; AEDIT does.',
        whenToChooseThem: [
            'You\'re a patient who wants to discover a new provider, not just visualize.',
            'You\'re comfortable with a multi-tenant marketplace where AEDIT owns the lead.',
            'You want a curated, content-rich consumer experience over a clinical tool.',
        ],
        whenToChooseFaceify: [
            'You\'re a surgeon: Faceify is YOUR tool; you keep the patient relationship.',
            'You need clinical-grade parametric sliders, not consumer "see what you\'d look like" filters.',
            'You want to embed simulators on YOUR clinic website.',
            'Patient privacy: Faceify simulation runs in your browser; AEDIT requires upload + account.',
            'You need 85 procedures with clinical safety constraints, not consumer presets.',
        ],
        rows: [
            { feature: 'Business model', competitor: 'Lead-gen / provider directory', faceify: 'Surgeon SaaS: you own the patient', verdict: 'win' },
            { feature: 'Procedure count', competitor: '~25 face + body', faceify: '90 across 6 categories', verdict: 'win' },
            { feature: 'Patient privacy', competitor: 'Cloud upload + account required', faceify: 'Runs in your browser, no signup for /demo', verdict: 'win' },
            { feature: 'Surgeon embed', competitor: 'No (centralized marketplace)', faceify: 'Yes: embed on clinic site', verdict: 'win' },
            { feature: 'Clinical safety constraints', competitor: 'Consumer presets', faceify: 'Per-procedure anatomical clamps', verdict: 'win' },
            { feature: 'Provider discovery', competitor: 'Yes (lead-gen network)', faceify: 'No: bring your own patients', verdict: 'lose' },
            { feature: 'Audience', competitor: 'Consumer-first', faceify: 'Surgeon-first with patient surfaces', verdict: 'neutral' },
            // COMPLIANCE KILL-SWITCH: patient price removed, see note above.
            { feature: 'Pricing', competitor: 'Free for patients; provider fees', faceify: 'Patient credit / annual surgeon seat', verdict: 'neutral' },
        ],
    },

    arbrea: {
        slug: 'arbrea',
        name: 'Arbrea Labs',
        url: 'https://www.arbrealabs.com',
        tagline: 'Breast augmentation 3D simulator with iPad scanner add-on',
        summary:
            'Arbrea Labs is a Swiss spin-off focused on breast augmentation. They sell an iPad app + optional 3D scanner add-on (Structure Sensor) and a Surface mode for desktop. Excellent depth in breast simulation, narrow scope outside it.',
        whenToChooseThem: [
            'You\'re a breast-only practice (Arbrea\'s deepest expertise).',
            'You want a 3D scan workflow with the iPad + Structure Sensor add-on.',
            'You need patient breast measurement + implant catalogue integration.',
        ],
        whenToChooseFaceify: [
            'You do face + body + injectables, not just breast.',
            'You don\'t want to buy a Structure Sensor or commit to iPad-only workflow.',
            'You want the same tool for in-clinic consultation AND patient self-serve at /demo.',
            'You need browser-based privacy: Arbrea uploads scans to their cloud.',
        ],
        rows: [
            { feature: 'Procedure scope', competitor: 'Breast augmentation focus', faceify: '85 procedures across 6 categories', verdict: 'win' },
            { feature: 'Hardware', competitor: 'iPad + optional Structure Sensor', faceify: 'Any modern browser', verdict: 'win' },
            { feature: 'Patient privacy', competitor: 'Cloud-stored scans', faceify: 'Runs in your browser', verdict: 'win' },
            { feature: 'Breast simulation depth', competitor: 'Best-in-class', faceify: 'Solid (single procedure)', verdict: 'lose' },
            { feature: 'Implant catalogue', competitor: 'Yes (integrated)', faceify: 'Generic implant size/projection sliders', verdict: 'lose' },
            { feature: 'Free patient demo', competitor: 'No', faceify: 'Yes: /demo, no signup', verdict: 'win' },
            { feature: 'Pricing', competitor: 'Annual subscription + hardware', faceify: 'Annual seat, no hardware', verdict: 'win' },
            { feature: 'iPad-only', competitor: 'Yes', faceify: 'Any device with a browser', verdict: 'win' },
        ],
    },
};

export const COMPETITOR_SLUGS = Object.keys(COMPETITORS);

export function localizeCompetitor(c: Competitor, t: DataTranslator): Competitor {
    return {
        ...c,
        tagline: t(`${c.slug}.tagline`),
        summary: t(`${c.slug}.summary`),
        whenToChooseThem: c.whenToChooseThem.map((_, i) => t(`${c.slug}.whenThem.${i}`)),
        whenToChooseFaceify: c.whenToChooseFaceify.map((_, i) => t(`${c.slug}.whenFaceify.${i}`)),
        rows: c.rows.map((row, i) => ({
            ...row,
            feature: t(`${c.slug}.rows.${i}.feature`),
            competitor: t(`${c.slug}.rows.${i}.competitor`),
            faceify: t(`${c.slug}.rows.${i}.faceify`),
        })),
    };
}
