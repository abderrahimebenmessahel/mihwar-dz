import { WilayaMap } from './WilayaMap';
import { WILAYAS } from '../data/wilayas';
import type { Lang } from '../types/mihwar';

export default function MapIsland({ lang, selected, appCounts, compact = false }: {
  lang: Lang; selected: number | null; appCounts: Record<number, number>; compact?: boolean;
}) {
  return <WilayaMap wilayas={WILAYAS} selected={selected} lang={lang} appCounts={appCounts} compact={compact} poster
    onSelect={code => location.assign(`${lang === 'fr' ? '/fr' : ''}/${code === null ? '' : `wilaya/${String(code).padStart(2, '0')}/`}`)} />;
}
