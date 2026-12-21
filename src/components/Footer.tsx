import { useDesignContent } from './DesignContent';
import type { Lang } from '../types/mihwar';

export interface FooterProps {
  lang: Lang;
  onNavigateNotFound: () => void;
}

export function Footer({ lang }: FooterProps) {
  const {strings:STRINGS,fixture}=useDesignContent();
  const t = STRINGS[lang];

  return (
    <footer className="relative mt-20 border-t border-[var(--border-hairline)] bg-white/[0.03] backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[length:var(--text-sm)] text-[var(--text-secondary)]">
        <div className="max-w-3xl leading-[var(--leading-body-ar)] text-[var(--text-secondary)]">
          <p data-owner-line lang="ar" dir="rtl" className="mb-2 text-[length:var(--text-sm)] text-[var(--text-primary)]">الجزائر تحبكم فلا تتخلو عنها</p>
          <p>{t.footerDisclaimer}</p>
          {!fixture&&<p data-link-context="attribution" className="text-[length:var(--text-xs)] text-[var(--text-secondary)]">
            {lang==='fr'?'Carte : © contributeurs ':'الخريطة: © مساهمو '}<a href="https://www.openstreetmap.org/copyright" data-link-tier="attribution" rel="noopener noreferrer" className="underline">OpenStreetMap</a>{' · '}<a href="https://opendatacommons.org/licenses/odbl/1-0/" data-link-tier="attribution" rel="noopener noreferrer" className="underline">ODbL</a>
          </p>}
        </div>
        <a
          href={`https://github.com/abderrahimebenmessahel/mihwar-dz/issues/new?title=${encodeURIComponent(lang==='fr'?'Correction du répertoire':'تصحيح الدليل')}&body=${encodeURIComponent(lang==='fr'?'Produit concerné :\nCorrection proposée :\nSource officielle :\nN’incluez aucune donnée personnelle.':'المنتج المعني:\nالتصحيح المقترح:\nالمصدر الرسمي:\nلا تذكر بيانات شخصية.')}`}
          data-link-tier="feedback" rel="noopener noreferrer"
          
          className="text-[length:var(--text-xs)] text-[var(--text-muted)] hover:text-[var(--text-primary)] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {fixture?t.testNotFoundTrigger:lang==='fr'?'Signaler une correction':'اقتراح تصحيح'}
        </a>
      </div>
    </footer>
  );
}
