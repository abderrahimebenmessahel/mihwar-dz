export const MIN_MAP_SCALE = 1;
export const MAX_MAP_SCALE = 5;
export const MAP_ZOOM_FACTOR = 1.5;

export function clampScale(scale) {
  return Math.min(MAX_MAP_SCALE, Math.max(MIN_MAP_SCALE, Number.isFinite(scale) ? scale : MIN_MAP_SCALE));
}

export function clampTranslation(state, viewport) {
  const scale = clampScale(state.scale);
  const width = Math.max(0, viewport.width || 0);
  const height = Math.max(0, viewport.height || 0);
  return {
    scale,
    x: Math.min(0, Math.max(width * (1 - scale), Number.isFinite(state.x) ? state.x : 0)),
    y: Math.min(0, Math.max(height * (1 - scale), Number.isFinite(state.y) ? state.y : 0)),
  };
}

export function zoomAt(state, factor, focal, viewport) {
  const scale = clampScale(state.scale * factor);
  if (scale === state.scale) return clampTranslation(state, viewport);
  const ratio = scale / state.scale;
  return clampTranslation({
    scale,
    x: focal.x - (focal.x - state.x) * ratio,
    y: focal.y - (focal.y - state.y) * ratio,
  }, viewport);
}

export function mapZoomReducer(state, action, viewport) {
  switch (action.type) {
    case 'in':
      return zoomAt(state, MAP_ZOOM_FACTOR, { x: viewport.width / 2, y: viewport.height / 2 }, viewport);
    case 'out':
      return zoomAt(state, 1 / MAP_ZOOM_FACTOR, { x: viewport.width / 2, y: viewport.height / 2 }, viewport);
    case 'wheel':
      return zoomAt(state, action.deltaY < 0 ? 1.2 : 1 / 1.2, action.focal, viewport);
    case 'zoom':
      return zoomAt(state, action.factor, action.focal, viewport);
    case 'pan':
      return clampTranslation({ ...state, x: state.x + action.dx, y: state.y + action.dy }, viewport);
    case 'reset':
      return { scale: MIN_MAP_SCALE, x: 0, y: 0 };
    default:
      return state;
  }
}
