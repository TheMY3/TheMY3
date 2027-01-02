import { VercelRequest, VercelResponse } from '@vercel/node';

jest.mock('../../src/services/spotify', () => ({
  getTopPlayed: jest.fn(async () => []),
  getSavedTracks: jest.fn(async () => []),
  getRecentlyPlayedTracks: jest.fn(async () => []),
  convertTrackToMinimumData: jest.fn(),
}));

import { TOP_PLAYED_LIST_TITLES } from '../../src/components/spotify/config';
import handler from '../../src/handlers/spotify/top-played';
import {
  getRecentlyPlayedTracks,
  getSavedTracks,
  getTopPlayed,
} from '../../src/services/spotify';

beforeEach(() => jest.clearAllMocks());

const call = async (query: Record<string, string>) => {
  const setHeader = jest.fn();
  const send = jest.fn();

  await handler({ query } as unknown as VercelRequest, { setHeader, send } as unknown as VercelResponse);
  return { setHeader, svg: send.mock.calls[0][0] as string };
};

const titles = (svg: string) => TOP_PLAYED_LIST_TITLES.filter((title) => svg.includes(title));

test('top-played is edge-cached for 10 minutes, so two theme variants do not double Spotify calls', async () => {
  const { setHeader, svg } = await call({ theme: 'dark' });

  expect(setHeader).toHaveBeenCalledWith('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
  expect(svg).toContain('#161b22');
});

test('layout=narrow draws one column and asks Spotify only for its tracks', async () => {
  const { svg } = await call({ layout: 'narrow' });

  expect(titles(svg)).toEqual(TOP_PLAYED_LIST_TITLES.slice(0, 1));
  expect(svg).toMatch(/^<svg[^>]* width="267"/);
  expect(getTopPlayed).toHaveBeenCalledTimes(1);
  expect(getSavedTracks).not.toHaveBeenCalled();
  expect(getRecentlyPlayedTracks).not.toHaveBeenCalled();
});

test('without a layout all three columns are drawn', async () => {
  const { svg } = await call({});

  expect(titles(svg)).toEqual(TOP_PLAYED_LIST_TITLES);
  expect(svg).toMatch(/^<svg[^>]* width="800"/);
});
