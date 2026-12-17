import { STRINGS } from '../data/i18n';
import type { Lang } from '../types/mihwar';

export interface FooterProps {
  lang: Lang;
  onNavigateNotFound: () => void;
}

export function Footer({ lang, onNavigateNotFound }: FooterProps) {
  const t = STRINGS[lang];

  return (
    <footer className="relative mt-20 border-t border-[var(--border-hairline)] bg-white/[0.03] backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[length:var(--text-sm)] text-[var(--text-secondary)]">
        <p className="max-w-3xl leading-[var(--leading-body-ar)] text-[var(--text-secondary)]">
          {t.footerDisclaimer}
        </p>
        <button
          type="button"
          onClick={onNavigateNotFound}
          className="text-[length:var(--text-xs)] text-[var(--text-muted)] hover:text-[var(--text-primary)] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {t.testNotFoundTrigger}
        </button>
      </div>
    </footer>
  );
}
