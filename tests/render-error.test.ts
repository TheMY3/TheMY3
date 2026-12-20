import { VercelRequest, VercelResponse } from '@vercel/node';

// The card element builds fine and fails while rendering, deep inside, the
// way a broken icon or Text would.
const mockBrokenCard = () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createElement } = require('react');
  const Broken = () => { throw new Error('broken card'); };
  return createElement('svg', null, createElement(Broken));
};

jest.mock('../src/components/chess/LastGame', () => ({
  LastGame: () => mockBrokenCard(),
}));
jest.mock('../src/components/spotify/NowPlaying', () => ({
  Player: () => mockBrokenCard(),
}));
jest.mock('../src/components/spotify/TopPlayed', () => ({
  TopPlayed: () => mockBrokenCard(),
}));
jest.mock('../src/components/skills/Skills', () => ({
  Skills: () => mockBrokenCard(),
}));
jest.mock('../src/services/chess', () => ({
  getChessCardData: jest.fn(async () => ({ game: null })),
}));
jest.mock('../src/services/spotify', () => ({
  getNowPlaying: jest.fn(async () => ({ item: null })),
  getLastPlayed: jest.fn(async () => ({ item: null })),
  getTracksAudioFeatures: jest.fn(),
  getTopPlayed: jest.fn(async () => []),
  getSavedTracks: jest.fn(async () => []),
  getRecentlyPlayedTracks: jest.fn(async () => []),
  convertTrackToMinimumData: jest.fn(),
}));

import chess from '../api/chess';
import nowPlaying from '../api/now-playing';
import topPlayed from '../api/top-played';
import skills from '../api/skills';
import { ERROR_MESSAGE_500 } from '../src/config';

test.each([
  ['chess', chess],
  ['now-playing', nowPlaying],
  ['top-played', topPlayed],
  ['skills', skills],
])('%s: a failed render is a plain 500, not an image the edge caches', async (_, api) => {
  const setHeader = jest.fn();
  const send = jest.fn();
  const status = jest.fn(() => ({ send }));
  const res = { setHeader, send, status } as unknown as VercelResponse;
  jest.spyOn(console, 'error').mockImplementation(() => undefined);

  await api({ url: '/api/x', query: { set: 'languages' } } as unknown as VercelRequest, res);

  expect(status).toHaveBeenCalledWith(500);
  expect(send).toHaveBeenCalledWith(ERROR_MESSAGE_500);
  expect(setHeader).not.toHaveBeenCalled();
});
