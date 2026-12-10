import Link from 'next/link';
import { ArrowRight, Home, Sparkles } from 'lucide-react';
import { Section, Container } from '@/components/layout/Container';
import { routes } from '@/config/routes';
import { GlassButton } from '@/components/ui/GlassButton';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-144px)] flex items-center justify-center py-20 bg-[var(--background)]">
      <Container>
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="text-8xl font-black font-display text-[var(--accent-muted)]/30 select-none">
            404
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-display text-[var(--foreground)]">
              Page Not Found
            </h1>
            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
              The clinical guide or simulation page you requested could not be located.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <GlassButton asChild variant="prominent" size="sm" className="px-5 text-xs font-bold gap-2">
              <Link href={routes.home}>
                <Home className="w-3.5 h-3.5" />
                <span>Return Home</span>
              </Link>
            </GlassButton>

            <GlassButton asChild variant="soft" size="sm" className="px-5 text-xs font-bold">
              <Link href={routes.procedures}>
                Browse 85+ Procedures
              </Link>
            </GlassButton>
          </div>
        </div>
      </Container>
    </div>
  );
}
