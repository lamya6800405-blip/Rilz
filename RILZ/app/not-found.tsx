import Link from 'next/link';
import { AtelierProximityText } from '@/components/AtelierProximityText';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--color-background)] text-[var(--color-text-primary)] p-6">
      <div className="max-w-md w-full rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] p-8 text-center space-y-4 shadow-[var(--shadow-md)]">
        <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--color-text-muted)]">
          RILZ ATELIER
        </p>
        <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)]">
          <AtelierProximityText>Page Not Found</AtelierProximityText>
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
          The boutique view you requested is unavailable or has moved.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-2.5 text-xs font-semibold transition-colors"
          >
            Return to RILZ Home
          </Link>
        </div>
      </div>
    </main>
  );
}
