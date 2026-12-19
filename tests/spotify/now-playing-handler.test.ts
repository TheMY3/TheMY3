import { VercelRequest, VercelResponse } from '@vercel/node';

const getNowPlaying = jest.fn(async () => ({ item: null }));

jest.mock('../../src/services/spotify', () => ({
  getNowPlaying: (...args: unknown[]) => getNowPlaying(...(args as [])),
  getLastPlayed: jest.fn(async () => ({ item: null })),
  getTracksAudioFeatures: jest.fn(),
  convertTrackToMinimumData: jest.fn(),
}));

import handler from '../../src/handlers/spotify/now-playing';

test('?theme=dark renders the dark now-playing card', async () => {
  const send = jest.fn();
  const res = { setHeader: jest.fn(), send } as unknown as VercelResponse;

  await handler({ url: '/api/now-playing?theme=dark', query: { theme: 'dark' } } as unknown as VercelRequest, res);

  expect(send.mock.calls[0][0]).toContain('#161b22');
});

test('?open&theme=dark still redirects to the track', async () => {
  getNowPlaying.mockResolvedValueOnce({
    item: { external_urls: { spotify: 'https://open.spotify.com/track/x' } },
  } as never);
  const writeHead = jest.fn();
  const res = { writeHead, end: jest.fn() } as unknown as VercelResponse;

  await handler({ url: '/api/now-playing?open&theme=dark', query: { open: '', theme: 'dark' } } as unknown as VercelRequest, res);

  expect(writeHead).toHaveBeenCalledWith(302, { Location: 'https://open.spotify.com/track/x' });
});
