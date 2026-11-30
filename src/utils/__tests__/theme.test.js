import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHARE_CARD_PALETTE } from '../shareCard.js';

const css = readFileSync(new URL('../../tokens.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries(
  Array.from(css.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6});/gi), ([, name, hex]) => [name, hex])
);

function channels(hex) {
  return hex.slice(1).match(/../g).map((channel) => Number.parseInt(channel, 16) / 255);
}

function luminance(hex) {
  const [r, g, b] = (typeof hex === 'string' ? channels(hex) : hex).map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const darkSurfaces = [
  'page', 'sky-glow', 'panel', 'card', 'well', 'inset', 'notice', 'spark-disabled',
  'spark-tint', 'warn-tint', 'azure-tint', 'coral-tint', 'mint-tint', 'mint-tint-soft',
];
const secondaryText = ['muted', 'steel', 'subtle', 'dim'];
const darkSurfaceText = [
  'ink', 'ink-soft', ...secondaryText, 'spark', 'spark-soft', 'azure', 'link', 'coral', 'mint',
];

describe('night-sky palette', () => {
  it('keeps secondary text at least as bright as the muted reference', () => {
    for (const text of secondaryText) {
      expect(luminance(tokens[text]), text).toBeGreaterThanOrEqual(luminance('#B4BCE8'));
    }
  });

  it('meets 4.5:1 for text on dark surfaces, including gradient stops and disabled fills', () => {
    for (const text of darkSurfaceText) {
      for (const surface of darkSurfaces) {
        expect(contrast(tokens[text], tokens[surface]), `${text} on ${surface}`)
          .toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('meets 4.5:1 for text on filled CTAs and the selection highlight', () => {
    for (const surface of ['spark', 'spark-hover', 'ink', 'ink-hover']) {
      expect(contrast(tokens['spark-ink'], tokens[surface]), `spark-ink on ${surface}`)
        .toBeGreaterThanOrEqual(4.5);
    }
  });

  it('meets 4.5:1 for text on the composited ascendant wedge', () => {
    const chart = readFileSync(new URL('../../components/ThaiZodiacWheel.jsx', import.meta.url), 'utf8');
    const [, percent] = chart.match(/var\(--color-spark\)\s+(\d+)%,\s*transparent/);
    const opacity = Number(percent) / 100;
    const overlay = channels(tokens.spark);
    const wedge = channels(tokens.inset).map((channel, index) =>
      channel * (1 - opacity) + overlay[index] * opacity
    );

    for (const text of ['spark', 'spark-soft', 'azure']) {
      expect(contrast(tokens[text], wedge), `${text} on the ascendant wedge`)
        .toBeGreaterThanOrEqual(4.5);
    }
  });

  it('meets 3:1 for field outlines against the fill and surrounding surfaces', () => {
    for (const border of ['control-line', 'spark', 'azure']) {
      for (const surface of ['inset', 'well', 'panel', 'card', 'page', 'sky-glow']) {
        expect(contrast(tokens[border], tokens[surface]), `${border} against ${surface}`)
          .toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('uses matching token values for the share card palette', () => {
    for (const [name, hex] of Object.entries(SHARE_CARD_PALETTE)) {
      expect(hex, name).toBe(tokens[name]);
    }
  });
});
