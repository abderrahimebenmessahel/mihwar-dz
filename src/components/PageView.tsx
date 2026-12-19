import type { ReactNode } from 'react';
import { AppCard } from './AppCard';
import { CategoryRail } from './CategoryRail';
import { EmptyState } from './EmptyState';
import { ArrowDirectionalIcon } from './Icons';
import { useDesignContent } from './DesignContent';
import { WILAYAS, WILAYA_BY_CODE } from '../data/wilayas';
import { sortWilayaApps, isAppAvailableInWilaya } from '../utils/directory';
import type { App, Lang } from '../types/mihwar';
import {sortProducts,homeProducts} from '../lib/product-order.mjs';
interface Props { lang: Lang; route: string; selectedWilaya?: number | null; apps: App[]; total?:number; page?:number; pageBase?:string; pageCount?:number; previous?:string; next?:string; header?: ReactNode; footer?: ReactNode; map?: ReactNode; search?: ReactNode; filtersUI?: ReactNode; children?: ReactNode; }
export function PageView({lang,route,selectedWilaya=null,apps:APPS,total=APPS.length,page=1,pageBase,pageCount=1,previous,next,header,footer,map,search,filtersUI,children}:Props) {
  const {strings:STRINGS,categories:CATEGORIES,fixture}=useDesignContent();
  const prefix = lang === 'fr' ? '/fr' : '';
  const dir = lang === 'fr' ? 'ltr' : 'rtl';
  const t = STRINGS[lang];
  const activeWilayaInfo = selectedWilaya === null ? null : WILAYA_BY_CODE[selectedWilaya];
  const mostUsedApps = fixture?['baridimob','elhanaa','yassir','my-idoom','progres'].map(id=>APPS.find(a=>a.id===id)).filter((a): a is App=>!!a):homeProducts(APPS);
  const searchResults = fixture?APPS:sortProducts(APPS);
  const available = APPS.filter(a=>selectedWilaya===null || isAppAvailableInWilaya(a,selectedWilaya));
  // Gate A keeps the fixture's explicit order, including its original local grouping.
  const wilayaApps = fixture?(selectedWilaya===null?available:[...available].sort((a,b)=>Number(a.coverage==='national')-Number(b.coverage==='national'))):sortWilayaApps(available,selectedWilaya);
  const filters = {category:null,freeOnly:false,arabicOnly:false,wilayaOnly:false};
  const effectiveWilayaForFilter = selectedWilaya ?? 31;
  const navigateHome = () => {};
  const handleSelectCategory = () => {};
  const handleSelectWilaya = (_code: number|null) => {};
  const setSelectedWilaya = (_code: number|null) => {};
  const setActiveApp = (_app: App) => {};
  const setQuery = (_query: string) => {};
  const setFilters = (_filters: unknown) => {};
  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)]">
{header}

      <main id="main" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {(route === 'not-found'||route==='offline') && (
          <section className="max-w-2xl mx-auto py-8">
            <EmptyState kind={route==='offline'?'offline':'error'} lang={lang} onAction={navigateHome} />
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
                <div>{search}</div>
                <div className="flex justify-center">
                  {filtersUI}
                </div>
              </div>
            </section>

            {/* Centerpiece: Floating 3D 69-Wilaya Algeria Map */}
            <div>{map}</div>

            {/* Most Used Row (5 Bento cards on desktop, horizontal scroll on mobile) */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[length:var(--text-h2)] font-bold text-[var(--text-primary)]">
                  {t.mostUsedTitle}
                </h2>
                <a
                  href={prefix + "/apps/"}
                  className="text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-semibold text-[var(--accent-bright)] hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all active:scale-95"
                >
                  <span>{t.mostUsedAction}</span>
                  <ArrowDirectionalIcon dir={dir} className="w-4 h-4" />
                </a>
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
                <a
                  href={prefix + "/"}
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
                </a>

                <div className="inline-flex items-center gap-2">
                  <label htmlFor="wilaya-top-picker" className="sr-only">
                    {t.mapTitle}
                  </label>
                  <select
                    id="wilaya-top-picker" data-wilaya-picker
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
                    <a
                      key={quickCode}
                      href={`${prefix}/wilaya/${String(quickCode).padStart(2,"0")}/`}
                      aria-current={isSel?'page':undefined}
                      className={`min-h-[32px] px-2.5 py-1 rounded-[var(--radius-pill)] border text-[11px] font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
                        isSel
                          ? 'bg-[image:var(--gradient-cta)] border-transparent text-white shadow-[var(--glow-button)]'
                          : 'border-[var(--border-hairline)] bg-white/[0.05] text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.11]'
                      }`}
                    >
                      {lang === 'fr' ? w.nameFr : w.nameAr}
                    </a>
                  );
                })}
                <span className="ms-1 text-[length:var(--text-xs)] text-[var(--text-muted)] tabular-nums">
                  {t.resultsCount(total)}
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
                  {map}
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
                      <div>{search}</div>
                      <div>{filtersUI}</div>
                    </div>

                    {wilayaApps.length > 0 ? (
                      <div data-results data-total={total} className="space-y-3">
                        {wilayaApps.map((app, i) => (
                          <AppCard
                            key={app.id}
                            app={app}
                            variant="row"
                            onOpen={setActiveApp}
                            lang={lang}
                            index={(page-1)*24+i}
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
            {!fixture&&<noscript><p className="text-[length:var(--text-sm)] text-[var(--text-secondary)]">{lang==='fr'?'Le catalogue est paginé par groupes de 24. La recherche interactive nécessite JavaScript.':'الدليل مقسّم إلى صفحات تضم 24 منتجاً. يتطلب البحث التفاعلي تشغيل JavaScript.'}</p></noscript>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h1 className="text-[length:var(--text-h1)] font-bold text-[var(--text-primary)]">
                  {t.resultsTitle}
                </h1>
                <p data-result-count aria-live="polite" className="text-[length:var(--text-sm)] text-[var(--text-secondary)] tabular-nums">
                  {t.resultsCount(total)}
                </p>
              </div>
              <a
                href={prefix + "/"}
                className="min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.04] hover:bg-white/[0.08] hover:border-[var(--border-accent)] text-[length:var(--text-sm)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-all backdrop-blur-md"
              >
                {t.emptyActionHome}
              </a>
            </div>

            <div>{search}</div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {filtersUI}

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
              <div data-results data-total={total} className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {searchResults.map((app, i) => (
                  <AppCard
                    key={app.id}
                    app={app}
                    variant="row"
                    onOpen={setActiveApp}
                    lang={lang}
                    index={(page-1)*24+i}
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
        {(route === 'search'||route === 'wilaya') && <><div data-empty hidden><EmptyState kind="no-results" lang={lang} onAction={navigateHome}/></div><p data-search-error hidden role="status">{lang==='fr'?'Recherche indisponible. Consultez les pages du catalogue.':'البحث غير متاح. تصفّح صفحات الدليل.'}</p>{pageBase&&pageCount>1&&<Pagination lang={lang} base={pageBase} page={page} pages={pageCount} previous={previous} next={next}/>}</>}
        {children}
      </main>

{footer}


    </div>
  );
}

function Pagination({lang,base,page,pages,previous,next}:{lang:Lang;base:string;page:number;pages:number;previous?:string;next?:string}){
  const start=Math.max(1,Math.min(page-2,pages-4)),end=Math.min(pages,start+4);
  const href=(number:number)=>`${base}/page/${number}/`;
  const linkClass='min-w-12 min-h-12 px-3 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.04] text-[length:var(--text-xs)] text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.10] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)]';
  const currentClass='min-w-10 min-h-10 px-3 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-transparent bg-[image:var(--gradient-cta)] text-[length:var(--text-xs)] font-semibold text-white shadow-[var(--glow-button)]';
  return <nav aria-label={lang==='fr'?'Pagination':'ترقيم الصفحات'} className="mt-12 mb-6 flex flex-wrap items-center justify-center gap-2" data-pagination>
    <a className={linkClass} href={href(1)} aria-label={lang==='fr'?'Première page':'الصفحة الأولى'}>{lang==='fr'?'Première':'الأولى'}</a>
    {previous&&<a className={linkClass} href={previous} rel="prev" aria-label={lang==='fr'?'Page précédente':'الصفحة السابقة'}>{lang==='fr'?'Précédente':'السابقة'}</a>}
    {start>1&&<><a className={linkClass} href={href(1)}>1</a>{start>2&&<span aria-hidden="true" className="px-1 text-[var(--text-muted)]">…</span>}</>}
    {Array.from({length:end-start+1},(_,index)=>start+index).map(number=>number===page?<span key={number} className={currentClass} aria-current="page">{number}</span>:<a key={number} className={linkClass} href={href(number)}>{number}</a>)}
    {end<pages&&<>{end<pages-1&&<span aria-hidden="true" className="px-1 text-[var(--text-muted)]">…</span>}<a className={linkClass} href={href(pages)}>{pages}</a></>}
    {next&&<a className={linkClass} href={next} rel="next" aria-label={lang==='fr'?'Page suivante':'الصفحة التالية'}>{lang==='fr'?'Suivante':'التالية'}</a>}
    <a className={linkClass} href={href(pages)} aria-label={lang==='fr'?'Dernière page':'الصفحة الأخيرة'}>{lang==='fr'?'Dernière':'الأخيرة'}</a>
  </nav>;
}
