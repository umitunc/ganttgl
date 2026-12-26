import type { RGBA } from '../types/gantt';

export interface PaletteColor {
  hex: string;
  rgba: RGBA;
}

export const GROUP_PALETTE: PaletteColor[] = [
  { hex: '#2563eb', rgba: [0.145, 0.388, 0.922, 1] },
  { hex: '#0d9488', rgba: [0.051, 0.58, 0.533, 1] },
  { hex: '#d97706', rgba: [0.851, 0.467, 0.024, 1] },
  { hex: '#7c3aed', rgba: [0.486, 0.227, 0.929, 1] },
  { hex: '#e11d48', rgba: [0.882, 0.114, 0.282, 1] },
  { hex: '#16a34a', rgba: [0.086, 0.639, 0.29, 1] },
  { hex: '#0284c7', rgba: [0.008, 0.518, 0.78, 1] },
  { hex: '#9333ea', rgba: [0.576, 0.2, 0.918, 1] },
];

export const HIGHLIGHT_PALETTE: PaletteColor = {
  hex: '#d97706',
  rgba: [0.851, 0.467, 0.024, 1],
};

/** Parses a 3- or 6-digit hex color string into normalized WebGL RGBA. */
export function hexToRgba(hex: string, alpha = 1): RGBA {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return [r, g, b, alpha];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return [r, g, b, alpha];
  }
  return GROUP_PALETTE[0].rgba;
}
