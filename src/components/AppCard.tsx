import { useDesignContent } from './DesignContent';
import {
  formatArabicSupport,
} from '../data/i18n';
import type { App, Lang } from '../types/mihwar';
import { ArrowDirectionalIcon } from './Icons';
import {ProductIcon} from './ProductIcon';
import {ChannelGlyphs,ChannelButton} from './Channels';
import {orderedChannels} from '../lib/product-order.mjs';

export interface AppCardProps {
  app: App;
  variant?: 'tile' | 'row' | 'compact';
  onOpen: (app: App) => void;
  lang?: Lang;
  index?: number;
}

export function AppCard({
  app,
  variant = 'tile',
  lang = 'ar',
  index = 0,
}: AppCardProps) {
  const {categories:CATEGORIES,formatCost,formatOwner,fixture}=useDesignContent();
  const channels=fixture?app.channels:orderedChannels(app.channels);
  const productHref=fixture?`?app=${app.id}`:`${lang==='fr'?'/fr':''}/app/${app.id}/`;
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

  const isFree = app.cost === 'free';
  const dir = lang === 'fr' ? 'ltr' : 'rtl';

  if (variant === 'compact') {
    return (
      <a
        href={productHref} data-app={app.id}
        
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
          href={productHref} data-app={app.id}
          
          className="w-full flex items-start justify-between gap-3 text-start cursor-pointer"
        >
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <ProductIcon app={app} lang={lang} index={index}/>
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
                <ChannelGlyphs app={app} lang={lang}/>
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
          {channels.filter(c=>c.primary).map(c=><ChannelButton key={c.kind} channel={c} lang={lang} compact/>)}
          <a
            href={productHref} data-app={app.id}
            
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
      href={productHref} data-app={app.id}
      
      style={{ '--item-index': index } as React.CSSProperties}
      className="list-item-stagger surface-glass-interactive group w-full h-full p-4 sm:p-4.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] hover:border-[var(--border-accent)] flex flex-col justify-between gap-3.5 text-start hover:-translate-y-1 cursor-pointer"
    >
      <div>
        <div className="flex items-start gap-3">
          <ProductIcon app={app} lang={lang} index={index}/>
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
        <div className="mt-2 text-[var(--text-muted)]"><ChannelGlyphs app={app} lang={lang}/></div>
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
