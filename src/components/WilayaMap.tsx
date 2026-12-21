import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useDesignContent } from './DesignContent';
import { ALGERIA_OUTLINE_PATH, WILAYA_BY_CODE, WILAYA_CENTERS } from '../data/wilayas';
import type { Lang, WilayaItem } from '../types/mihwar';
import { filterWilayasList } from '../utils/directory';
import { ChevronDownIcon, CloseIcon, MapPinIcon, SearchIcon } from './Icons';
import { clampTranslation, mapZoomReducer, MIN_MAP_SCALE, MAX_MAP_SCALE } from '../lib/map-zoom.mjs';
import type { MapZoomState } from '../lib/map-zoom.mjs';

export interface WilayaMapProps {
  wilayas: WilayaItem[];
  selected: number | null;
  onSelect: (code: number | null) => void;
  lang?: Lang;
  appCounts?: Record<number, number>;
  compact?: boolean;
  poster?: boolean;
}

const HUB_TARGETS = [31, 13, 25, 23, 5, 30, 47, 8, 37, 1, 11, 56];

export function WilayaMap({
  wilayas,
  selected,
  onSelect,
  lang = 'ar',
  appCounts,
  compact = false,
  poster = false,
}: WilayaMapProps) {
  const {strings:STRINGS,fixture}=useDesignContent();
  const [interactive,setInteractive]=useState(!poster);
  useEffect(()=>{if(!poster)return;const frame=requestAnimationFrame(()=>setInteractive(true));return()=>cancelAnimationFrame(frame);},[poster]);
  const t = STRINGS[lang];
  const [hoveredCode, setHoveredCode] = useState<number | null>(null);
  const [listFilter, setListFilter] = useState('');
  const [scale, setScale] = useState(MIN_MAP_SCALE);
  const [transformVersion, setTransformVersion] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);
  const scaleRef = useRef(MIN_MAP_SCALE);
  const selectedRef = useRef(selected);
  const positionRef = useRef({ x: 0, y: 0 });
  const frameRef = useRef<number | null>(null);
  const pendingTransformRef = useRef<MapZoomState>({ scale: MIN_MAP_SCALE, x: 0, y: 0 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<
    | { type: 'pan'; pointerId: number; startX: number; startY: number; x: number; y: number; moved: boolean }
    | { type: 'pinch'; startDistance: number; startScale: number; mapX: number; mapY: number }
    | null
  >(null);

  const viewportSize = useCallback(() => ({
    width: viewportRef.current?.clientWidth ?? 0,
    height: viewportRef.current?.clientHeight ?? 0,
  }), []);

  const applyTransform = useCallback((next: MapZoomState, options: { updateUi?: boolean; animate?: boolean } = {}) => {
    scaleRef.current = next.scale;
    positionRef.current = { x: next.x, y: next.y };
    pendingTransformRef.current = next;
    const content = contentRef.current;
    if (content) content.style.transitionDuration = options.animate === false || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? '0ms' : '180ms';
    if (frameRef.current === null) {
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        const value = pendingTransformRef.current;
        if (contentRef.current) {
          contentRef.current.style.transform = `translate3d(${value.x}px, ${value.y}px, 0) scale(${value.scale})`;
          contentRef.current.style.setProperty('--map-zoom-scale', String(value.scale));
        }
        if (viewportRef.current) {
          viewportRef.current.dataset.scale = String(value.scale);
          viewportRef.current.dataset.translateX = String(value.x);
          viewportRef.current.dataset.translateY = String(value.y);
        }
        if (liveRef.current) liveRef.current.textContent = lang === 'fr' ? `Zoom ${Math.round(value.scale * 100)}%` : `التكبير ${Math.round(value.scale * 100)}%`;
      });
    }
    if (options.updateUi !== false) setScale(next.scale);
  }, [lang]);

  const performAction = useCallback((type: 'in' | 'out' | 'reset') => {
    const next = mapZoomReducer({ scale: scaleRef.current, ...positionRef.current }, { type }, viewportSize());
    applyTransform(next);
  }, [applyTransform, viewportSize]);

  const resetMap = useCallback(() => {
    applyTransform(mapZoomReducer({ scale: scaleRef.current, ...positionRef.current }, { type: 'reset' }, viewportSize()));
  }, [applyTransform, viewportSize]);

  useEffect(() => () => { if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); }, []);

  useEffect(() => {
    if (selectedRef.current !== selected) {
      selectedRef.current = selected;
      resetMap();
    }
  }, [resetMap, selected]);

  useLayoutEffect(() => {
    const cluster = viewportRef.current?.parentElement?.querySelector<HTMLElement>('[data-map-zoom-controls]');
    const viewport = viewportRef.current;
    if (!cluster || !viewport) return;
    const clusterRect = cluster.getBoundingClientRect();
    for (const label of viewport.querySelectorAll<HTMLElement>('[data-map-callout]')) {
      const labelRect = label.getBoundingClientRect();
      const overlaps = labelRect.left < clusterRect.right && labelRect.right > clusterRect.left && labelRect.top < clusterRect.bottom && labelRect.bottom > clusterRect.top;
      const baseTop = label.dataset.baseTop;
      if (baseTop !== undefined) label.style.top = overlaps ? `calc(${baseTop}% + ${Math.ceil((clusterRect.bottom - labelRect.top + 8) / Math.max(1, scale))}px)` : `${baseTop}%`;
    }
  }, [scale, hoveredCode, selected, transformVersion]);

  const onMapKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === '+' || event.key === '=') { event.preventDefault(); performAction('in'); }
    else if (event.key === '-' || event.key === '_') { event.preventDefault(); performAction('out'); }
    else if (event.key === '0') { event.preventDefault(); resetMap(); }
  };

  const onMapWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const next = mapZoomReducer({ scale: scaleRef.current, ...positionRef.current }, {
      type: 'wheel', deltaY: event.deltaY, focal: { x: event.clientX - rect.left, y: event.clientY - rect.top },
    }, viewportSize());
    applyTransform(next);
  };

  const onMapPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointersRef.current.set(event.pointerId, { x: event.clientX - rect.left, y: event.clientY - rect.top });
    const pointers = [...pointersRef.current.values()];
    if (pointers.length >= 2) {
      event.preventDefault();
      for (const id of pointersRef.current.keys()) {
        try { event.currentTarget.setPointerCapture(id); } catch { /* Pointer may already have ended. */ }
      }
      const [first, second] = pointers;
      const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
      const distance = Math.max(1, Math.hypot(first.x - second.x, first.y - second.y));
      gestureRef.current = { type: 'pinch', startDistance: distance, startScale: scaleRef.current,
        mapX: (midpoint.x - positionRef.current.x) / scaleRef.current, mapY: (midpoint.y - positionRef.current.y) / scaleRef.current };
      if (contentRef.current) contentRef.current.style.transitionDuration = '0ms';
    } else if (scaleRef.current > MIN_MAP_SCALE) {
      gestureRef.current = { type: 'pan', pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
        x: positionRef.current.x, y: positionRef.current.y, moved: false };
      if (contentRef.current) contentRef.current.style.transitionDuration = '0ms';
    }
  };

  const onMapPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointersRef.current.set(event.pointerId, { x: event.clientX - rect.left, y: event.clientY - rect.top });
    const pointers = [...pointersRef.current.values()];
    const size = viewportSize();
    if (pointers.length >= 2) {
      event.preventDefault();
      const gesture = gestureRef.current;
      if (!gesture || gesture.type !== 'pinch') return;
      const [first, second] = pointers;
      const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const nextScale = Math.min(MAX_MAP_SCALE, Math.max(MIN_MAP_SCALE, gesture.startScale * distance / gesture.startDistance));
      applyTransform(clampTranslation({ scale: nextScale, x: midpoint.x - gesture.mapX * nextScale, y: midpoint.y - gesture.mapY * nextScale }, size), { updateUi: false, animate: false });
      return;
    }
    const gesture = gestureRef.current;
    if (!gesture || gesture.type !== 'pan' || gesture.pointerId !== event.pointerId || scaleRef.current <= MIN_MAP_SCALE) return;
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (!gesture.moved && Math.hypot(dx, dy) < 4) return;
    if (!gesture.moved) {
      gesture.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    applyTransform(clampTranslation({scale:scaleRef.current,x:gesture.x+dx,y:gesture.y+dy},size), { updateUi: false, animate: false });
  };

  const onMapPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    const remaining = [...pointersRef.current.entries()];
    if (remaining.length === 1 && scaleRef.current > MIN_MAP_SCALE) {
      const [pointerId, point] = remaining[0];
      const rect = event.currentTarget.getBoundingClientRect();
      gestureRef.current = { type: 'pan', pointerId, startX: rect.left + point.x, startY: rect.top + point.y, x: positionRef.current.x, y: positionRef.current.y, moved: false };
      if (contentRef.current) contentRef.current.style.transitionDuration = '0ms';
      return;
    }
    gestureRef.current = null;
    setScale(scaleRef.current);
    setTransformVersion(version=>version+1);
    if (contentRef.current) contentRef.current.style.transitionDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? '0ms' : '180ms';
  };

  const computedCounts = useMemo(
    () => appCounts ?? {},
    [appCounts, wilayas]
  );

  const activeInspectCode = hoveredCode ?? selected;
  const activeInspectWilaya = useMemo(
    () =>
      activeInspectCode !== null
        ? WILAYA_BY_CODE[activeInspectCode] ?? wilayas.find((w) => w.code === activeInspectCode) ?? null
        : null,
    [wilayas, activeInspectCode]
  );

  const filteredList = useMemo(
    () => filterWilayasList(wilayas, listFilter),
    [wilayas, listFilter]
  );

  const algiersPt = WILAYA_CENTERS[16] ?? { x: 335, y: 50 };

  const callouts = useMemo(() => {
    const items: Array<{ code: number; label: string; highlight?: boolean }> = [];
    if (activeInspectWilaya) {
      const name = lang === 'fr' ? activeInspectWilaya.nameFr : activeInspectWilaya.nameAr;
      const count = computedCounts[activeInspectWilaya.code] ?? 0;
      items.push({
        code: activeInspectWilaya.code,
        label: compact ? name : t.mapAppsLabel(name, count),
        highlight: true,
      });
      if (!compact && activeInspectWilaya.code !== 16 && WILAYA_BY_CODE[16]) {
        items.push({
          code: 16,
          label: lang === 'fr' ? 'Alger' : 'الجزائر العاصمة',
        });
      }
      return items;
    }

    if (!compact) {
      const oran = WILAYA_BY_CODE[31];
      const constn = WILAYA_BY_CODE[25];
      items.push({
        code: 16,
        label: lang === 'fr' ? 'Alger' : 'الجزائر العاصمة',
      });
      if (oran) {
        items.push({
          code: 31,
          label: t.mapAppsLabel(lang === 'fr' ? oran.nameFr : oran.nameAr, computedCounts[31] ?? 0),
          highlight: true,
        });
      }
      if (constn) {
        items.push({
          code: 25,
          label: lang === 'fr' ? constn.nameFr : constn.nameAr,
        });
      }
    }
    return items;
  }, [activeInspectWilaya, compact, computedCounts, lang, t]);

  return (
    <section aria-label={t.mapTitle} className="relative overflow-x-clip">
      {/* Atmospheric Radial Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-90"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 64% 56% at 50% 46%, rgba(124, 58, 237, 0.24) 0%, rgba(139, 92, 246, 0.08) 42%, rgba(6, 3, 13, 0) 74%)',
        }}
      />

      {/* Floating Glassmorphism Map Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 mb-2 px-1 relative z-20 mx-auto ${
          compact ? 'max-w-[500px]' : 'max-w-[540px]'
        }`}
      >
        <details className="relative flex items-center gap-2" data-wilaya-list>
          <summary
            className="min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.085] hover:bg-white/[0.14] hover:border-[var(--border-accent)] text-[length:var(--text-xs)] font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 transition-all duration-200 active:scale-[0.97] cursor-pointer backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
          >
            <MapPinIcon className="w-3.5 h-3.5 text-[var(--accent-bright)] shrink-0" />
            <span>
              {activeInspectWilaya
                ? `${String(activeInspectWilaya.code).padStart(2, '0')} · ${
                    lang === 'fr' ? activeInspectWilaya.nameFr : activeInspectWilaya.nameAr
                  }`
                : t.mapTitle}
            </span>
            <ChevronDownIcon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
          </summary>

          {/* Searchable 69-Wilaya Popover */}
          {(
            <div className="absolute top-full mt-2 start-0 w-72 sm:w-80 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[#140A32]/92 backdrop-blur-md shadow-[var(--shadow-sheet)] p-3 z-30">
              <div className="relative mb-2.5">
                <SearchIcon className="w-4 h-4 text-[var(--accent-bright)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <label htmlFor="wilaya-list-filter" className="sr-only">
                  {t.mapSearchPlaceholder}
                </label>
                <input
                  id="wilaya-list-filter"
                  type="text"
                  value={listFilter}
                  onChange={(e) => setListFilter(e.target.value)}
                  placeholder={t.mapSearchPlaceholder}
                  className="w-full min-h-[38px] ps-9 pe-8 py-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.04] text-[length:var(--text-sm)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-accent)] focus:outline-none"
                />
                {listFilter && (
                  <button
                    type="button"
                    onClick={() => setListFilter('')}
                    aria-label={t.searchClear}
                    className="w-7 h-7 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] absolute top-1/2 -translate-y-1/2 end-1"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div
                className="max-h-60 overflow-y-auto divide-y divide-[var(--border-hairline)] pe-1"
                role="navigation"
                aria-label={t.mapTitle}
              >
                {filteredList.map((wilaya) => {
                  const isSel = selected === wilaya.code;
                  const count = computedCounts[wilaya.code] ?? 0;
                  const labelName = lang === 'fr' ? wilaya.nameFr : wilaya.nameAr;
                  return (
                    <a
                      key={wilaya.code}
                      href={`${lang==='fr'?'/fr':''}/wilaya/${String(wilaya.code).padStart(2,'0')}/`}
                      aria-current={isSel?'page':undefined}
                      className={`w-full min-h-[40px] px-2.5 py-1.5 rounded-[var(--radius-xs)] flex items-center justify-between gap-2 text-start text-[length:var(--text-sm)] transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-[var(--accent-tint-strong)] text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-secondary)] hover:bg-white/[0.05] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[length:var(--text-xs)] text-[var(--accent-bright)] tabular-nums shrink-0">
                          {String(wilaya.code).padStart(2, '0')}
                        </span>
                        <span className="truncate">{labelName}</span>
                      </span>
                      <span className="text-[length:var(--text-xs)] text-[var(--text-muted)] tabular-nums shrink-0">
                        {count}
                      </span>
                    </a>
                  );
                })}
                {filteredList.length === 0 && (
                  <p className="py-4 text-center text-[length:var(--text-xs)] text-[var(--text-muted)]">
                    {t.emptyNoResultsTitle}
                  </p>
                )}
              </div>
            </div>
          )}
        </details>

        {selected !== null && (
          <a
            href={lang==='fr'?'/fr/':'/'}
            className="min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.085] hover:bg-white/[0.14] hover:border-[var(--border-accent)] text-[length:var(--text-xs)] font-semibold text-[var(--text-primary)] cursor-pointer transition-all duration-200 active:scale-[0.97] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
          >
            {t.mapResetNational}
          </a>
        )}
      </div>

      {/* 3D Perspective Stage — Floating Extruded Official 69-Wilaya Algeria Silhouette */}
      <div
        className={`relative atlas-perspective-stage mx-auto ${
          compact ? 'max-w-[500px] py-1' : 'max-w-[540px] py-1'
        }`}
      >
        {/* Architectural Coordinate Grid behind 3D Map */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-6 bottom-2 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(196,181,253,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(196,181,253,0.16) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, black 32%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, black 32%, transparent 80%)',
            transform: 'perspective(900px) rotateX(48deg)',
          }}
        />

          <div ref={viewportRef} className="relative overflow-hidden rounded-[var(--radius-md)]" data-map-zoom-viewport data-scale="1"
            role="region" aria-label={t.mapTitle} tabIndex={0} onKeyDown={onMapKeyDown} onWheel={onMapWheel}
            onPointerDown={onMapPointerDown} onPointerMove={onMapPointerMove} onPointerUp={onMapPointerEnd} onPointerCancel={onMapPointerEnd}
            style={{touchAction:'none'}}>
          <div ref={contentRef} className="relative map-zoom-content" style={{transformOrigin:'0 0',willChange:'transform',transitionProperty:'transform'}}>
          <div className="relative atlas-plate-3d">
            {!interactive?<img src={`/maps/${fixture?'fixture-':''}wilayas-69${selected===null?'':`-${selected}`}.svg`} width="600" height="540" alt={t.mapTitle} fetchPriority="high" decoding="async" className="w-full h-auto block select-none overflow-visible"/>:<svg
              viewBox="0 0 600 540"
              role="group"
              aria-label={t.mapTitle}
              className="w-full h-auto block select-none overflow-visible"
            >
              <defs>
                <linearGradient id="algeria-surface-grad" x1="170" y1="20" x2="430" y2="520" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#C084FC" stopOpacity="0.92" />
                  <stop offset="38%" stopColor="#6D28D9" stopOpacity="0.94" />
                  <stop offset="100%" stopColor="#2E1065" stopOpacity="0.98" />
                </linearGradient>
                <linearGradient id="algeria-rim-grad" x1="170" y1="20" x2="430" y2="520" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                  <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#A855F7" stopOpacity="0.38" />
                </linearGradient>
                <radialGradient id="algiers-beacon" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="35%" stopColor="#E9D5FF" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* 3D Extruded Depth Layers of the Official Algeria Boundary */}
              <g pointerEvents="none">
                <path d={ALGERIA_OUTLINE_PATH} transform="translate(0, 22)" fill="#100426" fillOpacity="0.58" />
                <path d={ALGERIA_OUTLINE_PATH} transform="translate(0, 16)" fill="#160731" stroke="#6D28D9" strokeOpacity="0.42" strokeWidth="1" />
                <path d={ALGERIA_OUTLINE_PATH} transform="translate(0, 10)" fill="#220D4A" />
                <path d={ALGERIA_OUTLINE_PATH} transform="translate(0, 4)" fill="#2F1364" />
                <path d={ALGERIA_OUTLINE_PATH} fill="url(#algeria-surface-grad)" stroke="url(#algeria-rim-grad)" strokeWidth="1.5" />
              </g>

              {/* All 69 Official Clickable Wilaya Polygons */}
              <g>
                {wilayas.map((wilaya, index) => {
                  const isSelected = selected === wilaya.code;
                  const isHovered = hoveredCode === wilaya.code;
                  const count = computedCounts[wilaya.code] ?? 0;
                  const wilayaName = lang === 'fr' ? wilaya.nameFr : wilaya.nameAr;
                  const codePadded = String(wilaya.code).padStart(2, '0');
                  const ariaText =
                    lang === 'fr'
                      ? `Wilaya ${wilayaName} (${codePadded}) — ${t.mapAppsCount(count)}`
                      : `ولاية ${wilaya.nameAr} (${codePadded}) — ${t.mapAppsCount(count)}`;

                  const fill = isSelected
                    ? 'rgba(232, 121, 249, 0.72)'
                    : isHovered
                    ? 'rgba(168, 85, 247, 0.62)'
                    : count > 15
                    ? 'rgba(109, 40, 217, 0.36)'
                    : 'rgba(38, 16, 82, 0.24)';

                  const stroke = isSelected
                    ? '#FFFFFF'
                    : isHovered
                    ? '#F5F3FF'
                    : 'rgba(233, 213, 255, 0.28)';

                  return (
                    <path
                      key={wilaya.code}
                      d={wilaya.path}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSelected ? 1.85 : isHovered ? 1.4 : 0.68}
                      strokeLinejoin="round"
                      tabIndex={wilaya.code === (hoveredCode ?? selected ?? 1) ? 0 : -1}
                      role="button"
                      aria-pressed={isSelected}
                      aria-label={ariaText}
                      data-selected={isSelected ? 'true' : 'false'}
                      data-wilaya-code={wilaya.code}
                      style={{ '--wilaya-index': index } as React.CSSProperties}
                      className="wilaya-node"
                      onClick={() => onSelect(wilaya.code)}
                      onMouseEnter={() => setHoveredCode(wilaya.code)}
                      onMouseLeave={() =>
                        setHoveredCode((curr) => (curr === wilaya.code ? null : curr))
                      }
                      onFocus={() => setHoveredCode(wilaya.code)}
                      onBlur={() =>
                        setHoveredCode((curr) => (curr === wilaya.code ? null : curr))
                      }
                      onKeyDown={(e) => {
                        if (['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
                          e.preventDefault();
                          const step = e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1;
                          const next = e.key==='Home'?0:e.key==='End'?wilayas.length-1:(index+step+wilayas.length)%wilayas.length;
                          const target=e.currentTarget.ownerSVGElement?.querySelector<SVGElement>(`[data-wilaya-code="${wilayas[next].code}"]`);
                          target?.focus();
                        }
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelect(wilaya.code);
                        }
                      }}
                    />
                  );
                })}
              </g>

              {/* Luminous Curved Arcs + Subtle Signal Pulse Radiating from Algiers */}
              <g pointerEvents="none">
                {HUB_TARGETS.map((targetCode) => {
                  const pt = WILAYA_CENTERS[targetCode];
                  if (!pt) return null;
                  const midX = (algiersPt.x + pt.x) / 2;
                  const midY = Math.min(algiersPt.y, pt.y) - Math.abs(pt.x - algiersPt.x) * 0.14 - 8;
                  const isTargetActive = activeInspectCode === targetCode;
                  const arcD = `M ${algiersPt.x} ${algiersPt.y} Q ${midX} ${midY} ${pt.x} ${pt.y}`;

                  return (
                    <g key={targetCode}>
                      <path
                        d={arcD}
                        fill="none"
                        stroke={isTargetActive ? 'rgba(255,255,255,0.88)' : 'rgba(221, 214, 254, 0.42)'}
                        strokeWidth={isTargetActive ? 1.55 : 0.95}
                        strokeLinecap="round"
                      />
                      <path
                        d={arcD}
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.25)"
                        strokeWidth={isTargetActive ? 3.2 : 2}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isTargetActive ? 9.5 : 5.5}
                        fill="url(#algiers-beacon)"
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isTargetActive ? 4.4 : 2.8}
                        fill="none"
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth="0.7"
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isTargetActive ? 2.6 : 1.8}
                        fill="#FFFFFF"
                      />
                    </g>
                  );
                })}

                {/* Central Algiers Star Beacon */}
                <circle cx={algiersPt.x} cy={algiersPt.y} r="16" fill="url(#algiers-beacon)" />
                <circle
                  cx={algiersPt.x}
                  cy={algiersPt.y}
                  r="6.2"
                  fill="none"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth="0.8"
                />
                <circle cx={algiersPt.x} cy={algiersPt.y} r="3.2" fill="#FFFFFF" />

                {/* Selected Non-Hub Beacon */}
                {activeInspectCode !== null &&
                  activeInspectCode !== 16 &&
                  !HUB_TARGETS.includes(activeInspectCode) &&
                  WILAYA_CENTERS[activeInspectCode] && (
                    <g>
                      <circle
                        cx={WILAYA_CENTERS[activeInspectCode].x}
                        cy={WILAYA_CENTERS[activeInspectCode].y}
                        r="11"
                        fill="url(#algiers-beacon)"
                      />
                      <circle
                        cx={WILAYA_CENTERS[activeInspectCode].x}
                        cy={WILAYA_CENTERS[activeInspectCode].y}
                        r="3"
                        fill="#FFFFFF"
                      />
                    </g>
                  )}
              </g>
            </svg>}
          </div>

          {/* Floating Frosted Glass Callout Labels Anchored to 3D Map Nodes */}
          <div className="pointer-events-none absolute inset-0 z-10">
            {callouts.map((c) => {
              const pt = WILAYA_CENTERS[c.code];
              if (!pt) return null;
              const leftPct = (pt.x / 600) * 100;
              const rawTopPct = (pt.y / 540) * 100;
              const foreshortenedTopPct = 50 + (rawTopPct - 50) * 0.78;
              const isSecondaryStatic = !c.highlight && !activeInspectWilaya;
              const horizontalOffset =
                c.code === 31
                  ? 'translate(-85%, -105%)'
                  : c.code === 25
                  ? 'translate(-15%, -105%)'
                  : 'translate(-50%, -128%)';

              return (
                <div
                  key={`${c.code}-${c.label}`}
                  data-map-callout data-base-top={Math.max(foreshortenedTopPct - 1, 2)}
                  style={{
                    left: `${Math.min(Math.max(leftPct, 14), 86)}%`,
                    top: `${Math.max(foreshortenedTopPct - 1, 2)}%`,
                    transform: horizontalOffset,
                  }}
                  className={`${
                    isSecondaryStatic ? 'hidden sm:block' : ''
                  } absolute px-3 py-1 rounded-[var(--radius-sm)] border text-[11px] sm:text-[length:var(--text-xs)] font-semibold whitespace-nowrap backdrop-blur-md transition-all ${
                    c.highlight
                      ? 'border-white/30 bg-[#2E146B]/85 text-[var(--text-primary)] shadow-[0_10px_28px_-6px_rgba(168,85,247,0.72),inset_0_1px_0_rgba(255,255,255,0.34)]'
                      : 'border-white/20 bg-white/[0.10] text-[var(--text-secondary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                  }`}
                >
                  {c.label}
                </div>
              );
            })}
          </div>
        </div>
        </div>
        <div data-map-zoom-controls className="absolute z-20 top-2 end-2 inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[#140A32]/90 p-1 backdrop-blur-md shadow-[var(--shadow-sheet)]" aria-label={lang==='fr'?'Commandes de zoom':'أدوات تكبير الخريطة'}>
          <button type="button" data-map-zoom-out aria-label={lang==='fr'?'Réduire la carte':'تصغير الخريطة'} disabled={scale<=MIN_MAP_SCALE} onClick={()=>performAction('out')}
            className="min-h-[38px] min-w-[38px] rounded-[var(--radius-xs)] border border-[var(--border-hairline)] bg-white/[0.06] text-[var(--text-primary)] text-lg font-semibold hover:bg-white/[0.14] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)] disabled:opacity-40 disabled:cursor-not-allowed">−</button>
          <output data-map-zoom-value aria-live="off" className="min-w-[3.25rem] text-center font-mono text-[length:var(--text-xs)] tabular-nums text-[var(--text-primary)]">{Math.round(scale*100)}%</output>
          <button type="button" data-map-zoom-in aria-label={lang==='fr'?'Agrandir la carte':'تكبير الخريطة'} disabled={scale>=MAX_MAP_SCALE} onClick={()=>performAction('in')}
            className="min-h-[38px] min-w-[38px] rounded-[var(--radius-xs)] border border-[var(--border-hairline)] bg-white/[0.06] text-[var(--text-primary)] text-lg font-semibold hover:bg-white/[0.14] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)] disabled:opacity-40 disabled:cursor-not-allowed">+</button>
        </div>
        <span ref={liveRef} data-map-zoom-announcement className="sr-only" aria-live="polite" aria-atomic="true">{lang==='fr'?'Zoom 100%':'التكبير 100%'}</span>
        <span className="sr-only">{lang==='fr'?'Utilisez les touches + et − pour zoomer, 0 pour réinitialiser, ou faites glisser la carte.':'استخدم مفتاحي + و− للتكبير، و0 لإعادة الضبط، أو اسحب الخريطة.'}</span>
      </div>
    </section>
  );
}
