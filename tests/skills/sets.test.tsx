import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { LIGHT_TILE_SKILLS, SKILL_SETS } from '../../src/config';
import { PATHS } from '../../src/components/skills/config';
import { THEMES } from '../../src/components/general/config';

const allKeys = ([] as string[]).concat(...Object.values(SKILL_SETS));

test('every skill key has an icon', () => {
  allKeys.forEach((key) => expect(Object.keys(PATHS)).toContain(key));
});

test('a skill sits in one set only', () => {
  expect(new Set(allKeys).size).toBe(allKeys.length);
});

test('every icon is shown in some set', () => {
  Object.keys(PATHS).forEach((key) => expect(allKeys).toContain(key));
});

test('light-tile skills exist', () => {
  LIGHT_TILE_SKILLS.forEach((key) => expect(Object.keys(PATHS)).toContain(key));
});

// WCAG relative luminance contrast of a hex colour against the dark tile
const contrast = (hex: string, against: string): number => {
  const lum = (h: string) => {
    let s = h.slice(1);
    if (s.length === 3) s = s.split('').map((c) => c + c).join('');
    const [r, g, b] = [0, 2, 4]
      .map((i) => parseInt(s.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(hex), lum(against)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
};

test('an icon with only dark colours marks them as ink, so the dark theme can light them up', () => {
  const tile = THEMES.dark['--tile-bg'];
  const unmarked = Object.entries(PATHS).filter(([key, Icon]) => {
    const html = renderToStaticMarkup(<Icon />);
    if (html.includes('class="ink') || LIGHT_TILE_SKILLS.includes(key)) return false;
    const colours = (html.match(/(?:fill|stroke|stop-color)="#[0-9a-fA-F]{3,6}"/g) ?? [])
      .map((attr) => attr.split('"')[1]);
    return colours.length > 0 && colours.every((c) => contrast(c, tile) < 1.6);
  }).map(([key]) => key);
  expect(unmarked).toEqual([]);
});

test('icons say what they fill: ConvertSVG sets fill="none", which an unfilled path inherits', () => {
  const blank = Object.entries(PATHS)
    .filter(([, Icon]) => {
      const html = renderToStaticMarkup(<Icon />);
      return !/(fill|stroke)="(#|url)/.test(html) && !html.includes('<image');
    })
    .map(([key]) => key);
  expect(blank).toEqual([]);
});

test('icons that use xlink declare its namespace, or the whole image fails to load', () => {
  const broken = Object.entries(PATHS)
    .filter(([, Icon]) => {
      const html = renderToStaticMarkup(<Icon />);
      return html.includes('xlink:') && !html.includes('xmlns:xlink');
    })
    .map(([key]) => key);
  expect(broken).toEqual([]);
});
