import { useEffect, useRef } from 'react';
import { useDesignContent } from './DesignContent';
import {
  formatArabicSupport,
  formatOwner,
  formatPlatform,
} from '../data/i18n';
import type { App, Lang } from '../types/mihwar';
import { CategoryGlyph, CloseIcon, DownloadIcon, ExternalLinkIcon } from './Icons';

export interface AppSheetProps {
  app: App | null;
  open: boolean;
  onClose: () => void;
  lang?: Lang;
  standalone?: boolean;
}

export function AppSheet({ app, open, onClose, lang = 'ar', standalone = false }: AppSheetProps) {
  const {strings:STRINGS,categories:CATEGORIES,formatCost,fixture}=useDesignContent();
  const t = STRINGS[lang];
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !app || standalone) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = panel.current;
    const focusable = () => Array.from(root?.querySelectorAll<HTMLElement>('a[href],button,input,select,[tabindex="0"]') ?? []).filter(el=>!el.hasAttribute('disabled'));
    focusable()[0]?.focus();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const background = Array.from(document.querySelectorAll<HTMLElement>('header,main,footer,nav'));
    background.forEach(el=>el.inert=true);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      if (e.key === 'Tab') {
        const nodes = focusable();
        const first=nodes[0],last=nodes[nodes.length-1];
        if(e.shiftKey && document.activeElement===first) { e.preventDefault(); last?.focus(); }
        else if(!e.shiftKey && document.activeElement===last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => { window.removeEventListener('keydown', onKeyDown); background.forEach(el=>el.inert=false); document.body.style.overflow=oldOverflow; previous?.focus(); };
  }, [open, app?.id, onClose, standalone]);

  if (!open || !app) {
    return null;
  }

  const name = lang === 'fr' ? app.nameFr : app.nameAr;
  const Heading = standalone ? 'h1' : 'h2';
  const SectionHeading = standalone ? 'h2' : 'h3';
  const tagline = lang === 'fr' ? app.taglineFr : app.taglineAr;
  const description = lang === 'fr' ? app.descriptionFr : app.descriptionAr;
  const who = lang === 'fr' ? app.whoFr : app.whoAr;

  const categoryObj = CATEGORIES.find((c) => c.id === app.category);
  const categoryLabel = categoryObj
    ? lang === 'fr' && categoryObj.labelFr
      ? categoryObj.labelFr
      : categoryObj.labelAr
    : app.category;

  const costLabel = app.costVerified===false?(lang==='fr'?'Coût non vérifié':'التكلفة غير متحققة'):formatCost(app.cost, lang);
  const arabicLabel = app.arabicSupportVerified===false?(lang==='fr'?'Arabe non vérifié':'دعم العربية غير متحقق'):formatArabicSupport(app.arabicSupport, lang);
  const ownerLabel = formatOwner(app.owner, lang);
  const mobilePlatforms = app.platforms
    .filter((p) => p === 'android' || p === 'ios')
    .map((p) => formatPlatform(p, lang))
    .join(' / ');
  const platformsLabel = app.platforms.map((p) => formatPlatform(p, lang)).join(' · ');
  const coverageLabel =
    app.coverage === 'national'
      ? t.sheetCoverageNational
      : t.sheetCoverageLocal(app.coverage.length);
  const howToStart = lang === 'fr' ? app.howToStartFr : app.howToStartAr;
  const downloadUrl = app.androidUrl ?? app.iosUrl;
  const downloadButtonLabel = mobilePlatforms
    ? `${t.sheetDownloadApp} (${mobilePlatforms})`
    : t.sheetDownloadApp;

  return (
    <div
      ref={panel}
      className={standalone ? 'flex justify-center py-6' : "fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 bg-[#050214]/76"}
      role={standalone ? undefined : 'dialog'}
      aria-modal={standalone ? undefined : true}
      aria-labelledby="app-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="sheet-panel-enter relative w-full md:max-w-[470px] rounded-t-[var(--radius-sheet)] md:rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[#140A32]/88 backdrop-blur-md shadow-[var(--shadow-sheet)] max-h-[88vh] flex flex-col overflow-hidden">
        {/* Specular Top Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />

        {/* Mobile Sheet Grabber */}
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-white/30" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="px-5 sm:px-6 pt-4 md:pt-5 pb-4 border-b border-[var(--border-hairline)] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[var(--radius-sm)] border border-white/25 bg-gradient-to-br from-fuchsia-500/30 via-violet-500/25 to-indigo-600/30 flex items-center justify-center text-white shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
              <CategoryGlyph name={categoryObj?.icon ?? 'compass'} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[var(--accent-bright)]">
                {ownerLabel} · {categoryLabel}
              </p>
              <Heading
                id="app-sheet-title"
                className="mt-1 text-[length:var(--text-h2)] font-bold text-[var(--text-primary)] leading-[var(--leading-heading)]"
              >
                {name}
              </Heading>
              <p className="mt-0.5 text-[length:var(--text-xs)] text-[var(--text-secondary)]">
                {tagline}
              </p>
            </div>
          </div>

          <a
            href={`${lang==='fr'?'/fr':''}/apps/`}
            onClick={e=>{if(!standalone){e.preventDefault();onClose();}}}
            aria-label={t.sheetClose}
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-white/[0.07] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.14] hover:border-[var(--border-accent)] shrink-0 transition-all active:scale-95 cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </a>
        </div>

        {/* Scrollable Editorial Details */}
        <div className="px-5 sm:px-6 py-4 overflow-y-auto space-y-4 text-[length:var(--text-sm)]">
          {app.linkStatus==='broken'&&<p role="status">{lang==='fr'?'Lien indisponible lors de deux contrôles hebdomadaires consécutifs.':'الرابط غير متاح في فحصين أسبوعيين متتاليين.'}</p>}
          {app.linkStatus==='unknown'&&<p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">{lang==='fr'?'Disponibilité du lien non confirmée.':'توفر الرابط غير مؤكد.'}</p>}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[length:var(--text-xs)] text-[var(--text-muted)]">
            <span
              className={
                app.cost === 'free'
                  ? 'text-[var(--status-success)] font-semibold'
                  : 'font-medium text-[var(--text-primary)]'
              }
            >
              {costLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{arabicLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{platformsLabel}</span>
          </div>

          <section className="space-y-1">
            <SectionHeading className="text-[length:var(--text-xs)] font-bold text-[var(--text-primary)]">
              {t.sheetWhatItDoes}:
            </SectionHeading>
            <p className="text-[length:var(--text-sm)] text-[var(--text-secondary)] leading-relaxed">
              {description}
            </p>
          </section>

          <section className="space-y-1 pt-3 border-t border-[var(--border-hairline)]">
            <SectionHeading className="text-[length:var(--text-xs)] font-bold text-[var(--text-primary)]">
              {t.sheetWhoFor}:
            </SectionHeading>
            <p className="text-[length:var(--text-sm)] text-[var(--text-secondary)] leading-relaxed">
              {who}
            </p>
          </section>

          <section className="space-y-1 pt-3 border-t border-[var(--border-hairline)]">
            <SectionHeading className="text-[length:var(--text-xs)] font-bold text-[var(--text-primary)]">
              {t.sheetHowToStart}:
            </SectionHeading>
            <p className="text-[length:var(--text-sm)] text-[var(--text-secondary)] leading-relaxed">
              {howToStart}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] tabular-nums pt-0.5">
              {coverageLabel}
            </p>
            {!fixture&&<p className="text-[11px] text-[var(--text-muted)] tabular-nums pt-0.5">
              {lang==='fr'?'Dernier contrôle du lien : ':'آخر فحص للرابط: '}{new Intl.DateTimeFormat(lang==='fr'?'fr-DZ':'ar-DZ-u-nu-latn',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(app.lastChecked+'T00:00:00Z'))}
            </p>}
          </section>
        </div>

        {/* Stacked Full-Width Action Buttons */}
        <div className="px-5 sm:px-6 py-4 border-t border-[var(--border-hairline)] bg-white/[0.02] flex flex-col gap-2.5">
          {downloadUrl && (
            <a
              href={downloadUrl}
              data-link-tier="service" target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-[var(--radius-sm)] bg-[image:var(--gradient-cta)] hover:bg-[image:var(--gradient-cta-hover)] shadow-[var(--glow-button)] text-[var(--text-on-accent)] text-[length:var(--text-sm)] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all"
            >
              <DownloadIcon className="w-4 h-4 shrink-0" />
              <span>{downloadButtonLabel}</span>
            </a>
          )}

          {app.webUrl && (
            <a
              href={app.webUrl}
              data-link-tier="service" target="_blank"
              rel="noopener noreferrer"
              className={`w-full min-h-[44px] px-4 py-2.5 rounded-[var(--radius-sm)] border text-[length:var(--text-sm)] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all ${
                downloadUrl
                  ? 'border-[var(--border-subtle)] bg-white/[0.04] hover:bg-white/[0.08] hover:border-[var(--border-accent)] text-[var(--text-primary)]'
                  : 'border-transparent bg-[image:var(--gradient-cta)] hover:bg-[image:var(--gradient-cta-hover)] shadow-[var(--glow-button)] text-[var(--text-on-accent)]'
              }`}
            >
              <ExternalLinkIcon className="w-4 h-4 shrink-0" />
              <span>{t.sheetOpenWeb}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
