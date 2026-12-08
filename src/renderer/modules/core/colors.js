import { CONFIG } from './state.js';

// Fallback for anything without a color (matches DEFAULT_COLOR in src/db.js).
export const DEFAULT_COLOR = '#6b7280';

// kind: 'taskTypes' | 'priorities'
export function colorFor(kind, name) {
  return (CONFIG.colors && CONFIG.colors[kind] && CONFIG.colors[kind][name]) || DEFAULT_COLOR;
}

// Black or white, whichever reads better on the given #rrggbb background.
export function contrastText(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return lum > 0.5 ? '#111111' : '#ffffff';
}

// Paints a capsule (type/priority badge) with the configured color.
export function paintBadge(el, kind, name) {
  const bg = colorFor(kind, name);
  el.style.background = bg;
  el.style.borderColor = bg;
  el.style.color = contrastText(bg);
}
