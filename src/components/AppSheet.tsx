import { useEffect, useRef } from 'react';
import { useDesignContent } from './DesignContent';
import {
  formatArabicSupport,
  formatOwner,
  formatPlatform,
} from '../data/i18n';
import type { App, Lang } from '../types/mihwar';
import { CloseIcon } from './Icons';
import {ProductIcon} from './ProductIcon';
import {ChannelButton} from './Channels';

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
    return () => {
      window.removeEventListener('keydown', onKeyDown);background.forEach(el=>el.inert=false);document.body.style.overflow=oldOverflow;
      // Search can replace the original card while the sheet is open.
      const target=previous?.isConnected&&previous!==document.body?previous:
        document.querySelector<HTMLElement>(`[data-results] a[data-app="${CSS.escape(app.id)}"]`)??document.querySelector<HTMLElement>('#mihwar-global-search');
      target?.focus();
    };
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
  const platformsLabel = app.platforms.map((p) => formatPlatform(p, lang)).join(' · ');
  const coverageLabel =
    app.coverage === 'national'
      ? t.sheetCoverageNational
      : t.sheetCoverageLocal(app.coverage.length);
  const howToStart = lang === 'fr' ? app.howToStartFr : app.howToStartAr;

  return (
    <div
      ref={panel}
      className={standalone ? 'flex justify-center py-6' : "fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 bg-[#050214]/76"}
      role={standalone ? undefined : 'dialog'}
      aria-modal={standalone ? undefined : true}
      aria-labelledby={standalone?'product-title':'app-sheet-title'}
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
            <ProductIcon app={app} lang={lang} size={56}/>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[var(--accent-bright)]">
                {ownerLabel} · {categoryLabel}
              </p>
              <Heading
                id={standalone?'product-title':'app-sheet-title'}
                className="mt-1 text-[length:var(--text-h2)] font-bold text-[var(--text-primary)] leading-[var(--leading-heading)]"
              >
                {name}
              </Heading>
              <p className="mt-0.5 text-[length:var(--text-xs)] text-[var(--text-secondary)]">
                {tagline}
              </p>
              {!!app.translation?.fields.length&&<p className="mt-0.5 text-[10px] text-[var(--text-muted)]">{lang==='fr'?'Texte traduit automatiquement ; nom officiel conservé':'نص مترجم آلياً؛ الاسم الرسمي محفوظ'}</p>}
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
          {app.tls==='invalid'&&<p role="status" className="text-[length:var(--text-xs)] text-[var(--status-warning)]">{lang==='fr'?'Le certificat TLS n’a pas pu être validé lors du contrôle.':'تعذر التحقق من شهادة TLS أثناء الفحص.'}</p>}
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

          {who&&<section className="space-y-1 pt-3 border-t border-[var(--border-hairline)]">
            <SectionHeading className="text-[length:var(--text-xs)] font-bold text-[var(--text-primary)]">
              {t.sheetWhoFor}:
            </SectionHeading>
            <p className="text-[length:var(--text-sm)] text-[var(--text-secondary)] leading-relaxed">
              {who}
            </p>
          </section>}

          <section className="space-y-1 pt-3 border-t border-[var(--border-hairline)]">
            {howToStart&&<><SectionHeading className="text-[length:var(--text-xs)] font-bold text-[var(--text-primary)]">
              {t.sheetHowToStart}:
            </SectionHeading>
            <p className="text-[length:var(--text-sm)] text-[var(--text-secondary)] leading-relaxed">
              {howToStart}
            </p></>}
            <p className="text-[11px] text-[var(--text-muted)] tabular-nums pt-0.5">
              {coverageLabel}
            </p>
            {!fixture&&<p className="text-[11px] text-[var(--text-muted)] tabular-nums pt-0.5">
              {lang==='fr'?'Dernier contrôle du lien : ':'آخر فحص للرابط: '}{new Intl.DateTimeFormat(lang==='fr'?'fr-DZ':'ar-DZ-u-nu-latn',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(app.lastChecked+'T00:00:00Z'))}
            </p>}
            {app.evidenceUrl&&<p data-link-context="evidence" className="text-[11px] text-[var(--text-muted)] pt-0.5">{lang==='fr'?'Répertoire source : ':'الدليل المصدر: '}<a href={app.evidenceUrl} data-link-tier="evidence" rel="nofollow noopener noreferrer" className="underline">{lang==='fr'?'consulter la page':'عرض الصفحة'}</a></p>}
          </section>
          {!!app.related?.length&&<section><SectionHeading>{lang==='fr'?'Services associés':'خدمات ذات صلة'}</SectionHeading><div className="flex flex-wrap gap-2 mt-2">{app.related.map(id=><a key={id} data-app={id} href={`${lang==='fr'?'/fr':''}/app/${id}/`} className="min-h-[32px] px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] text-[var(--text-secondary)]">{id}</a>)}</div></section>}
        </div>

        {/* Stacked Full-Width Action Buttons */}
        <div className="px-5 sm:px-6 py-4 border-t border-[var(--border-hairline)] bg-white/[0.02] flex flex-col gap-2.5">
          {app.channels.map(c=><ChannelButton key={c.kind+c.url} channel={c} lang={lang}/>)}
          <p className="text-[11px] text-[var(--text-muted)]">{lang==='fr'?"Les icônes appartiennent à leurs titulaires, usage d'identification":"الأيقونات ملك لأصحابها وتُستعمل للتعريف فقط"} <a data-link-tier="feedback" href="https://github.com/abderrahimebenmessahel/mihwar-dz/issues/new?title=Icon%20removal" className="underline">{lang==='fr'?'Demander un retrait':'طلب إزالة'}</a></p>
        </div>
      </div>
    </div>
  );
}
