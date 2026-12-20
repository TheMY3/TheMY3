import { renderToString } from 'react-dom/server';

import { Theme } from '../../src/types/general';

import { Player } from '../../src/components/spotify/NowPlaying';
import { TopPlayed } from '../../src/components/spotify/TopPlayed';
import { IAudioFeaturesResponse, IConvertedTrackObject } from '../../src/types/spotify';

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

test('now-playing bars: default speed and colour without audio features, the track\'s own with them', () => {
  const bars = (audioFeatures: IAudioFeaturesResponse | null) => renderToString(Player({
    audioFeatures, duration: 1000, isPlaying: true, progress: 0, track,
  }));

  expect(bars(null)).toContain('animation: bars 1s');
  expect(bars(null)).not.toContain('NaN');
  expect(bars({ tempo: 120, energy: 1, valence: 0, danceability: 0 } as IAudioFeaturesResponse))
    .toContain('animation: bars 2s');
});
