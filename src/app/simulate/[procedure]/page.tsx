import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import SimulatorShell from '@/components/simulator/SimulatorShell';
import { procedures } from '@/data/procedures';
import { routes } from '@/config/routes';

interface SimulateProcedureProps {
  params: Promise<{ procedure: string }>;
}

export async function generateStaticParams() {
  return procedures.map((p) => ({
    procedure: p.simulatorSlug,
  }));
}

export async function generateMetadata({ params }: SimulateProcedureProps): Promise<Metadata> {
  const { procedure: procSlug } = await params;
  const procedure = procedures.find(
    (p) => p.simulatorSlug === procSlug || p.slug === procSlug
  );

  const title = procedure ? procedure.name : 'Cosmetic Procedure';

  return {
    title: `${title} Simulator: AI Before & After Preview | Faceify`,
    description: `Preview ${title} outcomes with AI simulation. Adjust parameters and inspect 468 landmark tracking on your local GPU with zero server uploads.`,
    openGraph: {
      title: `${title} Simulator`,
      description: `Preview ${title} outcomes in real time with AI simulation. Private by design.`,
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `${title} Simulator: Faceify Labs`,
        },
      ],
    },
  };
}

export default async function SimulateProcedurePage({ params }: SimulateProcedureProps) {
  const { procedure: procSlug } = await params;
  const procedure = procedures.find(
    (p) => p.simulatorSlug === procSlug || p.slug === procSlug
  ) || procedures[0];

  return (
    <div className="bg-[var(--background)] min-h-screen text-[var(--text)] pt-6 pb-20">
      <Container>
        {/* Breadcrumb Header */}
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-[13px] sm:text-sm font-medium text-[var(--text-muted)] mb-4">
            <Link href={routes.home} className="min-h-[44px] inline-flex items-center hover:text-[var(--brand-green)] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <Link href={routes.simulate} className="min-h-[44px] inline-flex items-center hover:text-[var(--brand-green)] transition-colors">
              Simulator
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[var(--brand-green)] font-semibold">{procedure.name}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)] mb-1 block">
                {procedure.categoryLabel} Simulation
              </span>
              <h1 className="text-3xl sm:text-4xl font-normal font-headline text-[var(--text)]">
                {procedure.name}{' '}
                <span className="italic text-[var(--brand-green)] font-normal">
                  Simulator
                </span>
              </h1>
            </div>
            <p className="text-base text-[var(--text-muted)] max-w-md leading-relaxed sm:text-right">
              Adjust parameters below to visualize structural changes. Real-time inference operates 100% on-device in your browser.
            </p>
          </div>
        </div>

        {/* Main Simulator Workspace */}
        <div className="mb-12 rounded-[32px] overflow-hidden border border-black/10 dark:border-white/10 shadow-level-2 bg-[var(--surface)]">
          <SimulatorShell initialProcedureSlug={procedure.slug} />
        </div>

        {/* Guide Card */}
        <div className="p-6 sm:p-8 rounded-[24px] bg-[var(--surface)] border border-black/10 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-level-1">
          <div>
            <h3 className="text-xl font-normal font-headline text-[var(--text)]">
              Want in-depth clinical information about {procedure.name}?
            </h3>
            <p className="text-base text-[var(--text-muted)] mt-1">
              Read our comprehensive clinical guide covering candidate criteria, recovery timelines, and surgical techniques.
            </p>
          </div>
          <Link
            href={routes.procedure(procedure.slug)}
            className="min-h-[48px] px-7 py-3 rounded-full bg-[var(--action)] hover:bg-[var(--action-hover)] active:bg-[var(--action-pressed)] text-white text-base font-semibold shrink-0 transition-all inline-flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <span>Read {procedure.name} Guide</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>
      </Container>
    </div>
  );
}
