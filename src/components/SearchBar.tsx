import type { SyntheticEvent } from 'react';
import { useDesignContent } from './DesignContent';
import type { Lang } from '../types/mihwar';
import { CloseIcon, SearchIcon } from './Icons';

export interface SearchBarProps {
  value: string;
  onChange: (nextValue: string) => void;
  onSubmit: (query: string) => void;
  lang?: Lang;
}

export function SearchBar({ value, onChange, onSubmit, lang = 'ar' }: SearchBarProps) {
  const {strings:STRINGS}=useDesignContent();
  const t = STRINGS[lang];

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <form action={`${lang === "fr" ? "/fr" : ""}/search/`} method="get"
      onSubmit={handleSubmit}
      role="search"
      aria-label={t.searchSubmit}
      className="relative group flex items-center gap-2.5 w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-white/[0.075] px-4 py-1.5 backdrop-blur-md shadow-[var(--shadow-card)] transition-all duration-200 focus-within:border-[var(--border-accent)] focus-within:bg-white/[0.11] focus-within:shadow-[0_18px_48px_-12px_rgba(168,85,247,0.42),inset_0_1px_0_rgba(255,255,255,0.28)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />
      <SearchIcon className="w-4 h-4 shrink-0 text-[var(--accent-bright)]" />
      <label htmlFor="mihwar-global-search" className="sr-only">
        {t.searchPlaceholder}
      </label>
      <input
        id="mihwar-global-search" name="q"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={e=>{if(e.key==='ArrowDown'){const first=document.querySelector<HTMLAnchorElement>('[data-results] article:not([hidden]) a[data-app]');if(first){e.preventDefault();first.focus();}}}}
        placeholder={t.searchPlaceholder}
        className="w-full min-h-[42px] bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-[length:var(--text-sm)] focus:outline-none"
      />
      {value.trim().length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={t.searchClear}
          className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/[0.10] transition-colors active:scale-95 shrink-0 cursor-pointer"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      )}
      <button
        type="submit"
        className="min-h-[36px] px-4 py-1.5 rounded-[var(--radius-sm)] bg-[image:var(--gradient-cta)] hover:bg-[image:var(--gradient-cta-hover)] shadow-[var(--glow-button)] text-[var(--text-on-accent)] text-[length:var(--text-xs)] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.96] cursor-pointer"
      >
        {t.searchSubmit}
      </button>
    </form>
  );
}
