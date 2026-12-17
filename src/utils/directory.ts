import type { App, FilterState, WilayaItem } from '../types/mihwar';
import { CATEGORIES } from '../data/categories';

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').trim().toLowerCase();
}

export function isAppAvailableInWilaya(app: App, wilayaCode: number): boolean {
  if (app.coverage === 'national') {
    return true;
  }
  return app.coverage.includes(wilayaCode);
}

export function countAppsByWilaya(apps: App[], wilayas: WilayaItem[]): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const w of wilayas) {
    let total = 0;
    for (const app of apps) {
      if (isAppAvailableInWilaya(app, w.code)) {
        total += 1;
      }
    }
    counts[w.code] = total;
  }
  return counts;
}

export function filterApps(
  apps: App[],
  options: {
    query?: string;
    filters: FilterState;
    selectedWilaya: number | null;
    wilayas?: WilayaItem[];
  }
): App[] {
  const rawQuery = normalizeSearch(options.query ?? '');
  const matchedWilayaCodes =
    rawQuery && options.wilayas
      ? options.wilayas
          .filter(
            (w) =>
              normalizeSearch(w.nameAr).includes(rawQuery) ||
              normalizeSearch(w.nameFr).includes(rawQuery) ||
              String(w.code).padStart(2, '0') === rawQuery ||
              String(w.code) === rawQuery
          )
          .map((w) => w.code)
      : [];

  return apps.filter((app) => {
    if (options.filters.category && app.category !== options.filters.category) {
      return false;
    }
    if (options.filters.freeOnly && (app.cost !== 'free'||app.costVerified===false)) {
      return false;
    }
    if (options.filters.arabicOnly && (app.arabicSupport === 'none'||app.arabicSupportVerified===false)) {
      return false;
    }
    if (options.selectedWilaya !== null) {
      if (!isAppAvailableInWilaya(app, options.selectedWilaya)) {
        return false;
      }
    }

    if (rawQuery) {
      const category = CATEGORIES.find(c=>c.id===app.category);
      const haystack = normalizeSearch([
        app.category, category?.labelAr, category?.labelFr,
        app.nameAr,
        app.nameFr,
        app.taglineAr,
        app.taglineFr,
        app.descriptionAr,
        app.descriptionFr,
        app.whoAr,
        app.whoFr,
      ]
        .join(' '));

      const textMatches = haystack.includes(rawQuery);
      const wilayaMatches = matchedWilayaCodes.some((code) => isAppAvailableInWilaya(app, code));
      if (!textMatches && !wilayaMatches) {
        return false;
      }
    }

    return true;
  });
}

export function sortWilayaApps(apps: App[], wilayaCode: number | null): App[] {
  if (wilayaCode === null) {
    return apps;
  }
  return [...apps].sort((a, b) => {
    const aLocal = a.coverage !== 'national' && a.coverage.includes(wilayaCode) ? 0 : 1;
    const bLocal = b.coverage !== 'national' && b.coverage.includes(wilayaCode) ? 0 : 1;
    return aLocal - bLocal;
  });
}

export function filterWilayasList(wilayas: WilayaItem[], query: string): WilayaItem[] {
  const q = normalizeSearch(query);
  if (!q) {
    return wilayas;
  }
  return wilayas.filter(
    (w) =>
      normalizeSearch(w.nameAr).includes(q) ||
      normalizeSearch(w.nameFr).includes(q) ||
      String(w.code).padStart(2, '0').includes(q) ||
      String(w.code) === q
  );
}
