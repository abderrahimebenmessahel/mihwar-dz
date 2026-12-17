import { useDesignContent } from './DesignContent';
import {
  formatArabicSupport,
  formatOwner,
  formatPlatform,
} from '../data/i18n';
import type { App, Lang } from '../types/mihwar';
import { ArrowDirectionalIcon, CategoryGlyph, DownloadIcon, ExternalLinkIcon } from './Icons';

export interface AppCardProps {
  app: App;
  variant?: 'tile' | 'row' | 'compact';
  onOpen: (app: App) => void;
  lang?: Lang;
  index?: number;
}

const BRAND_TONE: Record<string, string> = {
  finance: 'bg-gradient-to-br from-violet-400/30 to-indigo-600/25 text-[#EDE9FE] border-violet-300/35',
  transport: 'bg-gradient-to-br from-fuchsia-400/30 to-purple-600/25 text-[#FAE8FF] border-fuchsia-300/35',
  health: 'bg-gradient-to-br from-emerald-400/30 to-teal-600/25 text-[#D1FAE5] border-emerald-300/35',
  education: 'bg-gradient-to-br from-sky-400/30 to-blue-600/25 text-[#E0F2FE] border-sky-300/35',
  utilities: 'bg-gradient-to-br from-amber-400/30 to-orange-600/25 text-[#FEF3C7] border-amber-300/35',
  housing: 'bg-gradient-to-br from-indigo-400/30 to-violet-600/25 text-[#E0E7FF] border-indigo-300/35',
  commerce: 'bg-gradient-to-br from-pink-400/30 to-rose-600/25 text-[#FCE7F3] border-pink-300/35',
  civic: 'bg-gradient-to-br from-purple-400/30 to-indigo-600/25 text-[#F3E8FF] border-purple-300/35',
};

export function AppCard({
  app,
  variant = 'tile',
  lang = 'ar',
  index = 0,
}: AppCardProps) {
  const {strings:STRINGS,categories:CATEGORIES,formatCost}=useDesignContent();
  const t = STRINGS[lang];
  const name = lang === 'fr' ? app.nameFr : app.nameAr;
  const splitParts = app.nameAr.split('—');
  const primaryTitle = lang === 'fr' ? app.nameFr : splitParts[0].trim();
  const secondarySubtitle = lang === 'fr' ? '' : (splitParts[1]?.trim() ?? app.nameFr);

  const tagline = lang === 'fr' ? app.taglineFr : app.taglineAr;
  const categoryObj = CATEGORIES.find((c) => c.id === app.category);
  const categoryLabel = categoryObj
    ? lang === 'fr' && categoryObj.labelFr
      ? categoryObj.labelFr
      : categoryObj.labelAr
    : app.category;

  const ownerLabel = formatOwner(app.owner, lang);
  const costLabel = app.costVerified===false?(lang==='fr'?'Coût non vérifié':'التكلفة غير متحققة'):formatCost(app.cost, lang);
  const arabicLabel = app.arabicSupportVerified===false?(lang==='fr'?'Arabe non vérifié':'دعم العربية غير متحقق'):formatArabicSupport(app.arabicSupport, lang);
  const platformSummary = app.platforms
    .slice(0, 2)
    .map((p) => formatPlatform(p, lang))
    .join(' / ');

  const isFree = app.cost === 'free';
  const dir = lang === 'fr' ? 'ltr' : 'rtl';
  const toneCategory=({money:'finance',social:'health',work:'commerce',market:'commerce',documents:'civic',reference:'civic',safety:'civic'} as Record<string,string>)[app.category]??app.category;
  const toneClass = BRAND_TONE[toneCategory] ?? BRAND_TONE.civic;
  const downloadUrl = app.androidUrl ?? app.iosUrl;

  if (variant === 'compact') {
    return (
      <a
        href={`${lang === "fr" ? "/fr" : ""}/app/${app.id}/`} data-app={app.id}
        
        style={{ '--item-index': index } as React.CSSProperties}
        className="list-item-stagger surface-glass-interactive w-full min-h-[56px] p-3.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] hover:border-[var(--border-accent)] flex items-center justify-between gap-3 text-start cursor-pointer"
      >
        <div className="min-w-0">
          <div className="text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] truncate">
            {name}
          </div>
          <div className="mt-0.5 text-[length:var(--text-xs)] text-[var(--text-muted)] truncate">
            {categoryLabel} · {costLabel}
          </div>
        </div>
        <ArrowDirectionalIcon dir={dir} className="w-4 h-4 text-[var(--accent-bright)] shrink-0" />
      </a>
    );
  }

  if (variant === 'row') {
    return (
      <article
        style={{ '--item-index': index } as React.CSSProperties}
        className="list-item-stagger surface-glass-interactive group w-full p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] hover:border-[var(--border-accent)] hover:-translate-y-0.5"
      >
        <a
          href={`${lang === "fr" ? "/fr" : ""}/app/${app.id}/`} data-app={app.id}
          
          className="w-full flex items-start justify-between gap-3 text-start cursor-pointer"
        >
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div className={`w-11 h-11 rounded-[var(--radius-sm)] border flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-200 group-hover:scale-105 ${toneClass}`}>
              <CategoryGlyph name={categoryObj?.icon ?? 'compass'} className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[length:var(--text-h3)] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-bright)] transition-colors">
                {primaryTitle}
              </h2>
              <p className="mt-0.5 text-[length:var(--text-xs)] text-[var(--text-secondary)] line-clamp-1">
                {tagline}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--text-muted)]">
                <span>{categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{arabicLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{platformSummary}</span>
              </div>
            </div>
          </div>

          <span
            className={`text-[11px] font-semibold whitespace-nowrap shrink-0 pt-0.5 ${
              isFree ? 'text-[var(--status-success)]' : 'text-[var(--accent-bright)]'
            }`}
          >
            {costLabel}
          </span>
        </a>

        {/* Direct Action Row */}
        <div className="mt-3.5 pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
          {downloadUrl && (
            <a
              href={downloadUrl}
              data-link-tier="service" target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-3.5 py-1.5 rounded-[var(--radius-sm)] bg-[image:var(--gradient-cta)] hover:bg-[image:var(--gradient-cta-hover)] shadow-[var(--glow-button)] text-[var(--text-on-accent)] text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 active:scale-[0.96]"
            >
              <DownloadIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.sheetDownloadApp}</span>
            </a>
          )}
          {app.webUrl && (
            <a
              href={app.webUrl}
              data-link-tier="service" target="_blank"
              rel="noopener noreferrer"
              className={`min-h-[36px] px-3.5 py-1.5 rounded-[var(--radius-sm)] border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 active:scale-[0.96] ${
                downloadUrl
                  ? 'border-[var(--border-subtle)] bg-white/[0.06] hover:bg-white/[0.12] hover:border-[var(--border-accent)] text-[var(--text-primary)]'
                  : 'border-transparent bg-[image:var(--gradient-cta)] hover:bg-[image:var(--gradient-cta-hover)] shadow-[var(--glow-button)] text-[var(--text-on-accent)]'
              }`}
            >
              <ExternalLinkIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.sheetOpenWeb}</span>
            </a>
          )}
          <a
            href={`${lang === "fr" ? "/fr" : ""}/app/${app.id}/`} data-app={app.id}
            
            className="ms-auto min-h-[36px] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--accent-bright)] inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>{lang === 'fr' ? 'Détails' : 'التفاصيل'}</span>
            <ArrowDirectionalIcon dir={dir} className="w-3 h-3" />
          </a>
        </div>
      </article>
    );
  }

  // Default: "tile" (2026 Glassmorphism Bento Tile)
  return (
    <a
      href={`${lang === "fr" ? "/fr" : ""}/app/${app.id}/`} data-app={app.id}
      
      style={{ '--item-index': index } as React.CSSProperties}
      className="list-item-stagger surface-glass-interactive group w-full h-full p-4 sm:p-4.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] hover:border-[var(--border-accent)] flex flex-col justify-between gap-3.5 text-start hover:-translate-y-1 cursor-pointer"
    >
      <div>
        <div className="flex items-start gap-3">
          <span
            className={`w-10 h-10 rounded-[var(--radius-sm)] border flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-200 group-hover:scale-110 ${toneClass}`}
          >
            <CategoryGlyph name={categoryObj?.icon ?? 'compass'} className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[length:var(--text-sm)] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-bright)] transition-colors truncate">
              {primaryTitle}
            </h3>
            {secondarySubtitle && (
              <p className="text-[11px] text-[var(--text-muted)] truncate font-mono">
                {secondarySubtitle}
              </p>
            )}
          </div>
        </div>

        <p className="mt-3 text-[length:var(--text-xs)] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
          {tagline}
        </p>
      </div>

      <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[var(--text-muted)] truncate">{ownerLabel}</span>
        <span
          className={`font-semibold shrink-0 ${
            isFree ? 'text-[var(--status-success)]' : 'text-[var(--accent-bright)]'
          }`}
        >
          {costLabel}
        </span>
      </div>
    </a>
  );
}
