import { renderToString } from 'react-dom/server';

import { Theme } from '../../src/types/general';

import { Player } from '../../src/components/spotify/NowPlaying';
import { TopPlayed } from '../../src/components/spotify/TopPlayed';
import { IConvertedTrackObject } from '../../src/types/spotify';

const track: IConvertedTrackObject = {
  image: null,
  artist: 'Gareth Emery',
  name: 'invisible',
  href: '#',
};

const player = (theme?: Theme) => renderToString(Player({
  audioFeatures: null,
  duration: 1000,
  isPlaying: false,
  progress: 0,
  track,
  theme,
}));

const topPlayed = (theme?: Theme) => renderToString(TopPlayed({
  trackLists: [[track]],
  theme,
}));

test('now-playing: dark theme draws the dark palette, default stays light', () => {
  expect(player('dark')).toContain('#161b22');
  expect(player()).not.toContain('#161b22');
});

test('top-played: dark theme draws the dark palette, default stays light', () => {
  expect(topPlayed('dark')).toContain('#161b22');
  expect(topPlayed()).not.toContain('#161b22');
});
