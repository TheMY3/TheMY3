import { VercelRequest, VercelResponse } from '@vercel/node';

jest.mock('../../src/services/spotify', () => ({
  getTopPlayed: jest.fn(async () => []),
  getSavedTracks: jest.fn(async () => []),
  getRecentlyPlayedTracks: jest.fn(async () => []),
  convertTrackToMinimumData: jest.fn(),
}));

import handler from '../../src/handlers/spotify/top-played';

test('top-played is edge-cached for 10 minutes, so two theme variants do not double Spotify calls', async () => {
  const setHeader = jest.fn();
  const send = jest.fn();
  const res = { setHeader, send } as unknown as VercelResponse;

  await handler({ query: { theme: 'dark' } } as unknown as VercelRequest, res);

  expect(setHeader).toHaveBeenCalledWith('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
  expect(send.mock.calls[0][0]).toContain('#161b22');
});
