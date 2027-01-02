import { readFileSync } from 'fs';
import { join } from 'path';

const readme = readFileSync(join(__dirname, '../README.md'), 'utf8');
const sources = [...readme.matchAll(/<source media="([^"]*)" srcset="([^"]*)">/g)]
  .map(([, media, srcset]) => ({ media, srcset }));

test('a phone gets the one-column top-played card, dark and light, before the wide ones', () => {
  expect(sources.filter(({ srcset }) => srcset.includes('/api/top-played'))).toEqual([
    {
      media: '(max-width: 600px) and (prefers-color-scheme:dark)',
      srcset: 'https://themy3.vercel.app/api/top-played?layout=narrow&theme=dark',
    },
    {
      media: '(max-width: 600px)',
      srcset: 'https://themy3.vercel.app/api/top-played?layout=narrow',
    },
    {
      media: '(prefers-color-scheme: dark)',
      srcset: 'https://themy3.vercel.app/api/top-played?theme=dark',
    },
  ]);
});

// For a visitor who picked a theme in GitHub's settings, its <themed-picture>
// script finds "prefers-color-scheme: dark" (with the space) and replaces the
// whole media attribute with one that always matches: a desktop would get the
// phone card. Without the space the script leaves the source alone; the price
// is that the phone card follows the system theme, not the one set on GitHub.
test('a source with a width never spells the theme the way GitHub rewrites', () => {
  const rewritten = sources.filter(({ media }) => /prefers-color-scheme: (light|dark)/.test(media));

  expect(rewritten.length).toBeGreaterThan(0);
  rewritten.forEach(({ media }) => expect(media).not.toContain('width'));
});
