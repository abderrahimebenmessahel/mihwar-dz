export interface MapZoomState { scale: number; x: number; y: number }
export interface MapZoomViewport { width: number; height: number }
export type MapZoomAction =
  | { type: 'in' }
  | { type: 'out' }
  | { type: 'wheel'; deltaY: number; focal: { x: number; y: number } }
  | { type: 'zoom'; factor: number; focal: { x: number; y: number } }
  | { type: 'pan'; dx: number; dy: number }
  | { type: 'reset' };
export const MIN_MAP_SCALE: number;
export const MAX_MAP_SCALE: number;
export const MAP_ZOOM_FACTOR: number;
export function clampScale(scale: number): number;
export function clampTranslation(state: MapZoomState, viewport: MapZoomViewport): MapZoomState;
export function zoomAt(state: MapZoomState, factor: number, focal: {x:number;y:number}, viewport: MapZoomViewport): MapZoomState;
export function mapZoomReducer(state: MapZoomState, action: MapZoomAction, viewport: MapZoomViewport): MapZoomState;
