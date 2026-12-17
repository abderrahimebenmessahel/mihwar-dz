import { useDesignContent } from './DesignContent';
import type { Lang } from '../types/mihwar';
import { AtlasEmblemIcon } from './Icons';

export interface EmptyStateProps {
  kind: 'no-results' | 'no-wilaya' | 'error' | 'offline';
  lang?: Lang;
  onAction?: () => void;
}

export function EmptyState({ kind, lang = 'ar', onAction }: EmptyStateProps) {
  const {strings:STRINGS}=useDesignContent();
  const t = STRINGS[lang];

  const copy =
    kind === 'offline'
      ? {title:lang==='fr'?'Vous êtes hors connexion':'أنت غير متصل',body:lang==='fr'?'Consultez le catalogue enregistré. Les sites externes nécessitent une connexion.':'يمكنك تصفح الدليل المحفوظ. تحتاج المواقع الخارجية إلى اتصال.',action:t.emptyActionReset}
      : kind === 'no-wilaya'
      ? {
          title: t.emptyNoWilayaTitle,
          body: t.emptyNoWilayaBody,
          action: t.emptyActionReset,
        }
      : kind === 'error'
      ? {
          title: t.emptyErrorTitle,
          body: t.emptyErrorBody,
          action: t.emptyActionHome,
        }
      : {
          title: t.emptyNoResultsTitle,
          body: t.emptyNoResultsBody,
          action: t.emptyActionReset,
        };

  return (
    <div
      className="surface-glass rounded-[var(--radius-lg)] border border-[var(--border-hairline)] px-6 py-12 text-center flex flex-col items-center justify-center gap-4"
      role={kind === 'error' ? 'alert' : 'status'}
    >
      <div
        className={`w-14 h-14 rounded-[var(--radius-md)] flex items-center justify-center border shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] ${
          kind === 'error'
            ? 'border-[var(--status-error)]/40 bg-[var(--status-error-tint)] text-[var(--status-error)]'
            : 'border-[var(--border-subtle)] bg-[var(--accent-tint)] text-[var(--accent-bright)]'
        }`}
      >
        <AtlasEmblemIcon kind={kind==='offline'?'no-results':kind} className="w-8 h-8" />
      </div>
      <div className="max-w-md space-y-2">
        <h2 className="text-[length:var(--text-h2)] font-semibold text-[var(--text-primary)]">
          {copy.title}
        </h2>
        <p className="text-[length:var(--text-body)] text-[var(--text-secondary)]">
          {copy.body}
        </p>
      </div>
      {onAction && (
        <a
          href={`${lang === "fr" ? "/fr" : ""}/${kind === "error" ? "" : "apps/"}`}
          
          className="mt-2 min-h-[44px] px-6 py-2.5 rounded-[var(--radius-sm)] bg-[image:var(--gradient-cta)] hover:bg-[image:var(--gradient-cta-hover)] shadow-[var(--glow-button)] text-[var(--text-on-accent)] text-[length:var(--text-sm)] font-semibold transition-all cursor-pointer"
        >
          {copy.action}
        </a>
      )}
    </div>
  );
}
