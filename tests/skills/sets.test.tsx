import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { SKILL_SETS } from '../../src/config';
import { PATHS, SKILL_LABELS } from '../../src/components/skills/config';
import { THEMES } from '../../src/components/general/config';

const allKeys = ([] as string[]).concat(...Object.values(SKILL_SETS));
const icons = Object.entries(PATHS).map(([key, Icon]) => [key, renderToStaticMarkup(<Icon />)]);
const failing = (check: (html: string) => boolean) => icons.filter(([, html]) => check(html)).map(([key]) => key);

test('every skill key has an icon', () => {
  allKeys.forEach((key) => expect(Object.keys(PATHS)).toContain(key));
});

test('every icon has a caption short enough for its 94px tile', () => {
  expect(Object.keys(SKILL_LABELS).sort()).toEqual(Object.keys(PATHS).sort());
  Object.entries(SKILL_LABELS).forEach(([key, label]) => expect([key, label.length <= 14]).toEqual([key, true]));
});

test('a skill sits in one set only', () => {
  expect(new Set(allKeys).size).toBe(allKeys.length);
});

test('every icon is shown in some set', () => {
  Object.keys(PATHS).forEach((key) => expect(allKeys).toContain(key));
});

// Shapes with no fill or stroke of their own or from an ancestor: SVG draws
// them black by default.
const defaultBlackShapes = (html: string): number => {
  const stack: { paints: boolean, hidden: boolean }[] = [];
  let count = 0;
  (html.match(/<\/?[a-zA-Z]+[^>]*>/g) ?? []).forEach((tag) => {
    if (tag.startsWith('</')) {
      stack.pop();
      return;
    }
    const name = (tag.match(/^<([a-zA-Z]+)/) ?? [])[1];
    const parent = stack[stack.length - 1] ?? { paints: false, hidden: false };
    const own = /\s(fill|stroke)="(?!none)[^"]+"/.test(tag);
    const node = {
      paints: parent.paints || own,
      hidden: parent.hidden || /^(defs|mask|clipPath|pattern|symbol)$/.test(name),
    };
    if (/^(path|rect|circle|ellipse|polygon|polyline)$/.test(name) && !node.hidden && !node.paints) count += 1;
    if (!tag.endsWith('/>')) stack.push(node);
  });
  return count;
};

// WCAG contrast ratio between two hex colours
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
  const unmarked = failing((html) => {
    if (html.includes('class="ink') || html.includes('class="light-tile"')) return false;
    const colours = (html.match(/(?:fill|stroke|stop-color)="#[0-9a-fA-F]{3,6}"/g) ?? [])
      .map((attr) => attr.split('"')[1]);
    if (defaultBlackShapes(html) > 0) colours.push('#000');
    // below ~1.6:1 a colour is effectively invisible on the tile
    return colours.length > 0 && colours.every((c) => contrast(c, tile) < 1.6);
  });
  expect(unmarked).toEqual([]);
});


test('icons that use xlink declare its namespace, or the whole image fails to load', () => {
  expect(failing((html) => html.includes('xlink:') && !html.includes('xmlns:xlink'))).toEqual([]);
});


test('ids are unique across all icons, so regrouping sets cannot cross-wire gradients', () => {
  const ids = ([] as string[]).concat(...icons.map(([, html]) => (html.match(/\sid="[^"]+"/g) ?? [])));
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

test('every icon is 70x70, the size the tile grid is computed from', () => {
  expect(failing((html) => !/^<svg[^>]*\swidth="70"[^>]*\sheight="70"|^<svg[^>]*\sheight="70"[^>]*\swidth="70"/.test(html))).toEqual([]);
});
