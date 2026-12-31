// Why this file exists: rule 23 asks for 4.5:1 text contrast and readable control edges. Checking
// the token pairs here means a colour tweak that breaks contrast fails CI before any screen uses it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

function token(name: string): string {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-f]{6});`, 'i').exec(css);
  if (match?.[1] === undefined) throw new Error(`Token --${name} is missing or not a hex colour`);
  return match[1];
}

// WCAG 2 relative luminance: https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const [r = 0, g = 0, b = 0] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

const surfaces = ['color-bg', 'color-surface', 'color-surface-raised', 'color-surface-selected'];
const textOnSurfaces = [
  'color-text',
  'color-text-soft',
  'color-text-muted',
  'color-accent-text',
  'color-negative-text',
];
const filledPairs: [foreground: string, background: string][] = [
  ['color-on-accent', 'color-accent'],
  ['color-on-accent-soft', 'color-accent-soft'],
  ['color-on-negative-soft', 'color-negative-soft'],
];

describe('design tokens', () => {
  describe.each(textOnSurfaces)('%s', (text) => {
    it.each(surfaces)('reaches 4.5:1 on %s', (surface) => {
      expect(contrast(token(text), token(surface))).toBeGreaterThanOrEqual(4.5);
    });
  });

  it.each(filledPairs)('%s reaches 4.5:1 on %s', (text, fill) => {
    expect(contrast(token(text), token(fill))).toBeGreaterThanOrEqual(4.5);
  });

  // WCAG 1.4.11 asks 3:1 for the edges of controls against what surrounds them.
  it.each(['color-control-border', 'color-control-border-selected'])(
    '%s reaches 3:1 on the backgrounds controls sit on',
    (border) => {
      for (const surface of ['color-bg', 'color-surface', 'color-surface-raised']) {
        expect(contrast(token(border), token(surface))).toBeGreaterThanOrEqual(3);
      }
    },
  );

  it('refuses a pair that fails, so the check itself can be trusted', () => {
    expect(contrast(token('color-divider'), token('color-bg'))).toBeLessThan(3);
  });
});
