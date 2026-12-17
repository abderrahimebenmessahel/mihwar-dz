import { useEffect, useMemo, useState } from 'react';
import { AppCard } from './components/AppCard';
import { AppSheet } from './components/AppSheet';
import { CategoryRail } from './components/CategoryRail';
import { EmptyState } from './components/EmptyState';
import { FilterChips } from './components/FilterChips';
import { Footer } from './components/Footer';
import { Header, type ActiveRoute } from './components/Header';
import { ArrowDirectionalIcon } from './components/Icons';
import { SearchBar } from './components/SearchBar';
import { WilayaMap } from './components/WilayaMap';
import { APPS } from './data/apps';
import { CATEGORIES } from './data/categories';
import { STRINGS } from './data/i18n';
import { WILAYAS, WILAYA_BY_CODE } from './data/wilayas';
import type { App, FilterGroup, FilterState, Lang } from './types/mihwar';
import { countAppsByWilaya, filterApps, sortWilayaApps } from './utils/directory';

const MOST_USED_IDS = [
  'baridimob',
  'elhanaa',
  'yassir',
  'my-idoom',
  'progres',
];

function getInitialRoute(): ActiveRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname;
  if (path !== '/' && path !== '/index.html') {
    return 'not-found';
  }
  return 'home';
}

export default function AppShell() {
  const [lang, setLang] = useState<Lang>('ar');
  const [route, setRoute] = useState<ActiveRoute>(getInitialRoute);
  const [query, setQuery] = useState('');
  const [selectedWilaya, setSelectedWilaya] = useState<number | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    category: null,
    freeOnly: false,
    arabicOnly: false,
    wilayaOnly: false,
  });
  const [activeApp, setActiveApp] = useState<App | null>(null);

  const t = STRINGS[lang];
  const dir = lang === 'fr' ? 'ltr' : 'rtl';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const appCountsByWilaya = useMemo(() => countAppsByWilaya(APPS, WILAYAS), []);

  const mostUsedApps = useMemo(
    () =>
      MOST_USED_IDS.map((id) => APPS.find((a) => a.id === id)).filter(
        (item): item is App => Boolean(item)
      ),
    []
  );

  const effectiveWilayaForFilter = selectedWilaya ?? 31;
  const activeWilayaInfo =
    selectedWilaya !== null ? WILAYA_BY_CODE[selectedWilaya] ?? null : null;
  const filterWilayaInfo = WILAYA_BY_CODE[effectiveWilayaForFilter];

  const filterGroups: FilterGroup[] = useMemo(
    () => [
      {
        id: 'category',
        labelAr: t.filterCategoryLabel,
        labelFr: STRINGS.fr.filterCategoryLabel,
        type: 'single',
        options: [
          { id: 'all', labelAr: t.allCategories, labelFr: STRINGS.fr.allCategories },
          ...CATEGORIES.map((c) => ({
            id: c.id,
            labelAr: c.labelAr,
            labelFr: c.labelFr,
          })),
        ],
      },
      {
        id: 'freeOnly',
        labelAr: t.filterFreeLabel,
        labelFr: STRINGS.fr.filterFreeLabel,
        type: 'toggle',
        options: [
          {
            id: 'free',
            labelAr: t.filterFreeLabel,
            labelFr: STRINGS.fr.filterFreeLabel,
          },
        ],
      },
      {
        id: 'arabicOnly',
        labelAr: t.filterArabicLabel,
        labelFr: STRINGS.fr.filterArabicLabel,
        type: 'toggle',
        options: [
          {
            id: 'arabic',
            labelAr: t.filterArabicLabel,
            labelFr: STRINGS.fr.filterArabicLabel,
          },
        ],
      },
      {
        id: 'wilayaOnly',
        labelAr: t.filterWilayaLabel(
          filterWilayaInfo ? (lang === 'fr' ? filterWilayaInfo.nameFr : filterWilayaInfo.nameAr) : undefined
        ),
        labelFr: STRINGS.fr.filterWilayaLabel(filterWilayaInfo?.nameFr),
        type: 'toggle',
        options: [
          {
            id: 'wilaya',
            labelAr: t.filterWilayaLabel(
              filterWilayaInfo
                ? lang === 'fr'
                  ? filterWilayaInfo.nameFr
                  : filterWilayaInfo.nameAr
                : undefined
            ),
            labelFr: STRINGS.fr.filterWilayaLabel(filterWilayaInfo?.nameFr),
          },
        ],
      },
    ],
    [t, lang, filterWilayaInfo]
  );

  const searchResults = useMemo(
    () =>
      filterApps(APPS, {
        query,
        filters,
        selectedWilaya: filters.wilayaOnly ? effectiveWilayaForFilter : null,
        wilayas: WILAYAS,
      }),
    [query, filters, effectiveWilayaForFilter]
  );

  const wilayaApps = useMemo(() => {
    if (selectedWilaya === null) return [];
    const matched = filterApps(APPS, {
      query,
      filters: { ...filters, wilayaOnly: true },
      selectedWilaya,
      wilayas: WILAYAS,
    });
    return sortWilayaApps(matched, selectedWilaya);
  }, [selectedWilaya, query, filters]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const navigateHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setSelectedWilaya(null);
    setQuery('');
    setFilters({ category: null, freeOnly: false, arabicOnly: false, wilayaOnly: false });
    setRoute('home');
    scrollToTop();
  };

  const handleHeaderNavigate = (target: 'home' | 'explore' | 'wilayas' | 'not-found') => {
    if (target === 'home') {
      navigateHome();
      return;
    }
    if (window.location.pathname !== '/' && target !== 'not-found') {
      window.history.pushState({}, '', '/');
    }
    if (target === 'explore') {
      setRoute('search');
      scrollToTop();
      return;
    }
    if (target === 'wilayas') {
      if (selectedWilaya === null) {
        setSelectedWilaya(31);
      }
      setRoute('wilaya');
      scrollToTop();
      return;
    }
    if (target === 'not-found') {
      window.history.pushState({}, '', '/404');
      setRoute('not-found');
      scrollToTop();
    }
  };

  const handleSearchSubmit = (submittedQuery: string) => {
    setQuery(submittedQuery);
    if (route !== 'wilaya') {
      setRoute('search');
    }
  };

  const handleSearchChange = (nextQuery: string) => {
    setQuery(nextQuery);
    if (nextQuery.trim().length > 0 && route === 'home') {
      setRoute('search');
    }
  };

  const handleHomeFilterChange = (next: FilterState) => {
    setFilters(next);
    if (next.wilayaOnly && selectedWilaya === null) {
      setSelectedWilaya(31);
    }
    setRoute('search');
    scrollToTop();
  };

  const handleSelectWilaya = (code: number | null) => {
    setSelectedWilaya(code);
    if (code === null) {
      setRoute('home');
    } else {
      setQuery('');
      setFilters({ category: null, freeOnly: false, arabicOnly: false, wilayaOnly: false });
      if (route !== 'wilaya') {
        setRoute('wilaya');
        scrollToTop();
      }
    }
  };

  const handleSelectCategory = (categoryId: string) => {
    setFilters((prev) => ({ ...prev, category: categoryId }));
    setRoute('search');
    scrollToTop();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <Header
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'fr' : 'ar'))}
        route={route}
        onNavigate={handleHeaderNavigate}
        searchValue={query}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {route === 'not-found' && (
          <section className="max-w-2xl mx-auto py-8">
            <EmptyState kind="error" lang={lang} onAction={navigateHome} />
          </section>
        )}

        {route === 'home' && (
          <div className="space-y-10 sm:space-y-14">
            {/* Centered Open Hero + Spotlight Search + 4 Filter Controls */}
            <section className="max-w-3xl mx-auto text-center space-y-3.5">
              <p className="text-[11px] sm:text-[length:var(--text-xs)] font-semibold tracking-wide text-[var(--accent-bright)]">
                {t.heroKicker}
              </p>
              <h1
                className={`hero-pearlescent text-[length:var(--text-hero)] font-bold leading-[var(--leading-hero)] ${
                  lang === 'fr' ? 'tracking-tight' : ''
                }`}
                style={{ textWrap: 'balance' }}
              >
                {t.heroTitle}
              </h1>
              <p className="text-[length:var(--text-sm)] sm:text-[length:var(--text-body)] text-[var(--text-secondary)] max-w-xl mx-auto">
                {t.heroSubtitle}
              </p>

              <div className="max-w-xl mx-auto pt-2 space-y-3.5">
                <SearchBar
                  value={query}
                  onChange={handleSearchChange}
                  onSubmit={handleSearchSubmit}
                  lang={lang}
                />
                <div className="flex justify-center">
                  <FilterChips
                    groups={filterGroups}
                    value={filters}
                    onChange={handleHomeFilterChange}
                    lang={lang}
                  />
                </div>
              </div>
            </section>

            {/* Centerpiece: Floating 3D 69-Wilaya Algeria Map */}
            <WilayaMap
              wilayas={WILAYAS}
              selected={selectedWilaya}
              onSelect={handleSelectWilaya}
              lang={lang}
              appCounts={appCountsByWilaya}
            />

            {/* Most Used Row (5 Bento cards on desktop, horizontal scroll on mobile) */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[length:var(--text-h2)] font-bold text-[var(--text-primary)]">
                  {t.mostUsedTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setRoute('search');
                    scrollToTop();
                  }}
                  className="text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-semibold text-[var(--accent-bright)] hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all active:scale-95"
                >
                  <span>{t.mostUsedAction}</span>
                  <ArrowDirectionalIcon dir={dir} className="w-4 h-4" />
                </button>
              </div>
              <div className="flex overflow-x-auto gap-3.5 pb-2 snap-x snap-mandatory no-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-5 sm:gap-4 sm:overflow-visible sm:pb-0">
                {mostUsedApps.map((app, i) => (
                  <div key={app.id} className="min-w-[228px] sm:min-w-0 snap-start">
                    <AppCard
                      app={app}
                      variant="tile"
                      onOpen={setActiveApp}
                      lang={lang}
                      index={i}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Category Rail ("القطاعات") */}
            <section className="space-y-4">
              <h2 className="text-[length:var(--text-h2)] font-bold text-[var(--text-primary)]">
                {t.categoriesTitle}
              </h2>
              <CategoryRail
                categories={CATEGORIES}
                onSelect={handleSelectCategory}
                selectedId={filters.category}
                lang={lang}
              />
            </section>
          </div>
        )}

        {route === 'wilaya' && (
          <div className="space-y-5 sm:space-y-6">
            {/* Top Glassmorphism Bar: Back Breadcrumb + Quick 69-Wilaya Switcher */}
            <div className="surface-glass rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectWilaya(null)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.075] hover:bg-white/[0.13] hover:border-[var(--border-accent)] text-[length:var(--text-sm)] font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer transition-all active:scale-[0.97]"
                >
                  <span className="text-[var(--text-muted)]">{t.wilayaBreadcrumbRoot}</span>
                  <span aria-hidden="true" className="text-[var(--accent-bright)]">
                    ›
                  </span>
                  <span>
                    {activeWilayaInfo
                      ? lang === 'fr'
                        ? activeWilayaInfo.nameFr
                        : activeWilayaInfo.nameAr
                      : t.mapResetNational}
                  </span>
                </button>

                <div className="inline-flex items-center gap-2">
                  <label htmlFor="wilaya-top-picker" className="sr-only">
                    {t.mapTitle}
                  </label>
                  <select
                    id="wilaya-top-picker"
                    value={selectedWilaya ?? 31}
                    onChange={(e) => handleSelectWilaya(Number(e.target.value))}
                    className="min-h-[38px] px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.08] hover:border-[var(--border-accent)] text-[var(--text-primary)] text-[length:var(--text-xs)] font-semibold focus:outline-none cursor-pointer transition-colors"
                  >
                    {WILAYAS.map((w) => (
                      <option key={w.code} value={w.code} className="bg-[#120B26] text-[var(--text-primary)]">
                        {String(w.code).padStart(2, '0')} — {lang === 'fr' ? w.nameFr : w.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[16, 31, 25, 19, 23, 30, 59].map((quickCode) => {
                  const w = WILAYA_BY_CODE[quickCode];
                  if (!w) return null;
                  const isSel = selectedWilaya === quickCode;
                  return (
                    <button
                      key={quickCode}
                      type="button"
                      onClick={() => handleSelectWilaya(quickCode)}
                      aria-pressed={isSel}
                      className={`min-h-[32px] px-2.5 py-1 rounded-[var(--radius-pill)] border text-[11px] font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
                        isSel
                          ? 'bg-[image:var(--gradient-cta)] border-transparent text-white shadow-[var(--glow-button)]'
                          : 'border-[var(--border-hairline)] bg-white/[0.05] text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.11]'
                      }`}
                    >
                      {lang === 'fr' ? w.nameFr : w.nameAr}
                    </button>
                  );
                })}
                <span className="ms-1 text-[length:var(--text-xs)] text-[var(--text-muted)] tabular-nums">
                  {t.resultsCount(wilayaApps.length)}
                </span>
              </div>
            </div>

            {/* Map-First Layout: Map ALWAYS renders at top on mobile/tablet (order-1), side-by-side on desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
              {/* Persistent Floating 3D Map Column (First on mobile/tablet; Left side on desktop) */}
              <div
                className={`order-1 lg:col-span-6 lg:sticky lg:top-20 ${
                  dir === 'ltr' ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <div className="surface-glass rounded-[var(--radius-lg)] border border-[var(--border-hairline)] p-3 sm:p-4">
                  <WilayaMap
                    wilayas={WILAYAS}
                    selected={selectedWilaya}
                    onSelect={handleSelectWilaya}
                    lang={lang}
                    appCounts={appCountsByWilaya}
                    compact
                  />
                </div>
              </div>

              {/* Results Column (Below map on mobile/tablet; Right side on desktop) */}
              <div
                className={`order-2 lg:col-span-6 space-y-4 ${
                  dir === 'ltr' ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                {activeWilayaInfo ? (
                  <>
                    <div className="space-y-1">
                      <h1 className="text-[length:var(--text-h1)] font-bold text-[var(--text-primary)]">
                        {t.wilayaViewTitle(
                          lang === 'fr' ? activeWilayaInfo.nameFr : activeWilayaInfo.nameAr,
                          activeWilayaInfo.code
                        )}
                      </h1>
                      <p className="text-[length:var(--text-xs)] text-[var(--text-secondary)]">
                        {t.wilayaNationalNote}
                      </p>
                    </div>

                    {/* Inline Search + Filter Chips */}
                    <div className="space-y-2.5">
                      <SearchBar
                        value={query}
                        onChange={setQuery}
                        onSubmit={setQuery}
                        lang={lang}
                      />
                      <FilterChips
                        groups={filterGroups.filter((g) => g.id !== 'wilayaOnly')}
                        value={filters}
                        onChange={setFilters}
                        lang={lang}
                      />
                    </div>

                    {wilayaApps.length > 0 ? (
                      <div className="space-y-3">
                        {wilayaApps.map((app, i) => (
                          <AppCard
                            key={app.id}
                            app={app}
                            variant="row"
                            onOpen={setActiveApp}
                            lang={lang}
                            index={i}
                          />
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        kind="no-results"
                        lang={lang}
                        onAction={() => {
                          setQuery('');
                          setFilters({
                            category: null,
                            freeOnly: false,
                            arabicOnly: false,
                            wilayaOnly: false,
                          });
                        }}
                      />
                    )}
                  </>
                ) : (
                  <EmptyState
                    kind="no-wilaya"
                    lang={lang}
                    onAction={() => handleSelectWilaya(31)}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {route === 'search' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h1 className="text-[length:var(--text-h1)] font-bold text-[var(--text-primary)]">
                  {t.resultsTitle}
                </h1>
                <p className="text-[length:var(--text-sm)] text-[var(--text-secondary)] tabular-nums">
                  {t.resultsCount(searchResults.length)}
                </p>
              </div>
              <button
                type="button"
                onClick={navigateHome}
                className="min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.04] hover:bg-white/[0.08] hover:border-[var(--border-accent)] text-[length:var(--text-sm)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-all backdrop-blur-md"
              >
                {t.emptyActionHome}
              </button>
            </div>

            <SearchBar
              value={query}
              onChange={handleSearchChange}
              onSubmit={handleSearchSubmit}
              lang={lang}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <FilterChips
                groups={filterGroups}
                value={filters}
                onChange={setFilters}
                lang={lang}
              />

              {filters.wilayaOnly && (
                <div className="inline-flex items-center gap-2">
                  <label htmlFor="search-wilaya-picker" className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
                    {t.filterWilayaLabel()}
                  </label>
                  <select
                    id="search-wilaya-picker"
                    value={effectiveWilayaForFilter}
                    onChange={(e) => setSelectedWilaya(Number(e.target.value))}
                    className="min-h-[36px] px-3 py-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.045] text-[var(--text-primary)] text-[length:var(--text-xs)] backdrop-blur-md"
                  >
                    {WILAYAS.map((w) => (
                      <option key={w.code} value={w.code} className="bg-[#120B26] text-[var(--text-primary)]">
                        {String(w.code).padStart(2, '0')} — {lang === 'fr' ? w.nameFr : w.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {searchResults.map((app, i) => (
                  <AppCard
                    key={app.id}
                    app={app}
                    variant="row"
                    onOpen={setActiveApp}
                    lang={lang}
                    index={i}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                kind="no-results"
                lang={lang}
                onAction={() => {
                  setQuery('');
                  setFilters({
                    category: null,
                    freeOnly: false,
                    arabicOnly: false,
                    wilayaOnly: false,
                  });
                }}
              />
            )}
          </div>
        )}
      </main>

      <Footer
        lang={lang}
        onNavigateNotFound={() => handleHeaderNavigate('not-found')}
      />

      <AppSheet
        app={activeApp}
        open={activeApp !== null}
        onClose={() => setActiveApp(null)}
        lang={lang}
      />
    </div>
  );
}
