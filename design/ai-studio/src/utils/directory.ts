import type { App, FilterState, WilayaItem } from '../types/mihwar';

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
  const rawQuery = (options.query ?? '').trim().toLowerCase();
  const matchedWilayaCodes =
    rawQuery && options.wilayas
      ? options.wilayas
          .filter(
            (w) =>
              w.nameAr.toLowerCase().includes(rawQuery) ||
              w.nameFr.toLowerCase().includes(rawQuery) ||
              String(w.code).padStart(2, '0') === rawQuery ||
              String(w.code) === rawQuery
          )
          .map((w) => w.code)
      : [];

  return apps.filter((app) => {
    if (options.filters.category && app.category !== options.filters.category) {
      return false;
    }
    if (options.filters.freeOnly && app.cost !== 'free') {
      return false;
    }
    if (options.filters.arabicOnly && app.arabicSupport === 'none') {
      return false;
    }
    if (options.filters.wilayaOnly && options.selectedWilaya !== null) {
      if (!isAppAvailableInWilaya(app, options.selectedWilaya)) {
        return false;
      }
    } else if (options.selectedWilaya !== null && !rawQuery && !options.filters.category) {
      if (!isAppAvailableInWilaya(app, options.selectedWilaya)) {
        return false;
      }
    }

    if (rawQuery) {
      const haystack = [
        app.nameAr,
        app.nameFr,
        app.taglineAr,
        app.taglineFr,
        app.descriptionAr,
        app.descriptionFr,
        app.whoAr,
        app.whoFr,
      ]
        .join(' ')
        .toLowerCase();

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
  const q = query.trim().toLowerCase();
  if (!q) {
    return wilayas;
  }
  return wilayas.filter(
    (w) =>
      w.nameAr.toLowerCase().includes(q) ||
      w.nameFr.toLowerCase().includes(q) ||
      String(w.code).padStart(2, '0').includes(q) ||
      String(w.code) === q
  );
}
