import type { FormEvent } from 'react';
import { STRINGS } from '../data/i18n';
import type { Lang } from '../types/mihwar';
import { GridIcon, HomeIcon, MapPinIcon, MihwarLogoMark, SearchIcon } from './Icons';

export type ActiveRoute = 'home' | 'wilaya' | 'search' | 'not-found';

export interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
  route: ActiveRoute;
  onNavigate: (target: 'home' | 'explore' | 'wilayas' | 'not-found') => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  onSearchSubmit?: (val: string) => void;
}

export function Header({
  lang,
  onToggleLang,
  route,
  onNavigate,
  searchValue = '',
  onSearchChange,
  onSearchSubmit,
}: HeaderProps) {
  const t = STRINGS[lang];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchValue);
    } else {
      onNavigate('explore');
    }
  };

  const navItems: Array<{
    id: 'home' | 'explore' | 'wilayas';
    label: string;
    active: boolean;
    icon: typeof HomeIcon;
  }> = [
    { id: 'home', label: t.navHome, active: route === 'home', icon: HomeIcon },
    { id: 'explore', label: t.navExplore, active: route === 'search', icon: GridIcon },
    { id: 'wilayas', label: t.navWilayas, active: route === 'wilaya', icon: MapPinIcon },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[#0B061E]/75 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-5">
          {/* Start: Brand Wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent-bright)] transition-colors whitespace-nowrap shrink-0 active:scale-[0.97]"
          >
            <MihwarLogoMark className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <span>{t.brand}</span>
          </a>

          {/* Center: Glassmorphism Navigation (Tablets & Desktop: md+) */}
          <nav
            aria-label={t.brand}
            className="hidden md:flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-white/[0.06] backdrop-blur-md p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={item.active ? 'page' : undefined}
                  className={`min-h-[34px] px-3.5 lg:px-4 py-1 rounded-[var(--radius-pill)] inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.96] cursor-pointer ${
                    item.active
                      ? 'bg-[image:var(--gradient-cta)] text-[var(--text-on-accent)] shadow-[var(--glow-button)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.08]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* End: Compact Search (lg+) + Segmented Glass Language Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 shrink-0">
            {onSearchChange && (
              <form
                onSubmit={handleSubmit}
                className="hidden lg:flex items-center gap-2 w-56 xl:w-64 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-white/[0.06] px-3.5 py-1.5 focus-within:border-[var(--border-accent)] focus-within:bg-white/[0.10] transition-all"
              >
                <SearchIcon className="w-3.5 h-3.5 text-[var(--accent-bright)] shrink-0" />
                <label htmlFor="mihwar-header-search" className="sr-only">
                  {t.searchPlaceholder}
                </label>
                <input
                  id="mihwar-header-search"
                  type="search"
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={t.headerSearchPlaceholder}
                  className="w-full bg-transparent text-[length:var(--text-xs)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </form>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={t.langToggleAria}
              className="min-h-[34px] p-1 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-white/[0.06] hover:border-[var(--border-subtle)] inline-flex items-center gap-0.5 text-[length:var(--text-xs)] font-semibold whitespace-nowrap shrink-0 transition-all active:scale-[0.96] cursor-pointer"
            >
              <span
                className={`px-2.5 py-1 rounded-[var(--radius-pill)] transition-all ${
                  lang === 'ar'
                    ? 'bg-[image:var(--gradient-cta)] text-[var(--text-on-accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                العربية
              </span>
              <span
                className={`px-2.5 py-1 rounded-[var(--radius-pill)] transition-all ${
                  lang === 'fr'
                    ? 'bg-[image:var(--gradient-cta)] text-[var(--text-on-accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                FR
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Glassmorphism Navigation Dock (< md, thumb-zone accessible) */}
      <nav
        aria-label={t.brand}
        className="md:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl border border-[var(--border-subtle)] bg-[#120A2C]/82 backdrop-blur-md p-1.5 shadow-[0_14px_38px_rgba(3,1,14,0.82),inset_0_1px_0_rgba(255,255,255,0.2)] grid grid-cols-3 gap-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={`mobile-${item.id}`}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={item.active ? 'page' : undefined}
              className={`min-h-[44px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 cursor-pointer ${
                item.active
                  ? 'bg-[image:var(--gradient-cta)] text-[var(--text-on-accent)] shadow-[var(--glow-button)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.07]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
