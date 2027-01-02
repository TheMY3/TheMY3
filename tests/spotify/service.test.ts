import { getImageData } from '../../src/services/general';
import {
  convertTrackToMinimumData,
  getNowPlaying,
  getTopPlayed,
  getTracksAudioFeatures,
} from '../../src/services/spotify';
import { ITrackObject } from '../../src/types/spotify';

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const NOW_PLAYING = 'https://api.spotify.com/v1/me/player/currently-playing';
const TOP_PLAYED = 'https://api.spotify.com/v1/me/top/tracks?limit=5&time_range=short_term';

const fetchMock = jest.spyOn(global, 'fetch');
const urlOf = (input: unknown) => String(input);

beforeEach(() => fetchMock.mockReset());
afterAll(() => fetchMock.mockRestore());

test('getImageData downloads the image into a base64 data URI', async () => {
  fetchMock.mockResolvedValue(new Response(Buffer.from('jpeg-bytes')));

  const uri = await getImageData('https://i.scdn.co/image/x');

  expect(urlOf(fetchMock.mock.calls[0][0])).toBe('https://i.scdn.co/image/x');
  expect(uri).toBe(`data:image/jpeg;base64,${Buffer.from('jpeg-bytes').toString('base64')}`);
});

test('getImageData skips an empty URL', async () => {
  expect(await getImageData('')).toBeUndefined();
  expect(fetchMock).not.toHaveBeenCalled();
});

// The token cache lives in the module, so these run in order on one cache.

test('a failed token refresh throws with Spotify\'s reason', async () => {
  fetchMock.mockResolvedValue(Response.json(
    { error: 'invalid_grant', error_description: 'Refresh token revoked' },
    { status: 400 },
  ));

  await expect(getNowPlaying()).rejects.toThrow('Spotify token refresh failed (400): invalid_grant - Refresh token revoked');
});

test('fetches a token once, posts the refresh form and reuses the token', async () => {
  fetchMock.mockImplementation(async (input) => (urlOf(input) === TOKEN_URL
    ? Response.json({ access_token: 'abc', expires_in: 3600 })
    : Response.json({ items: [{ name: 'invisible' }] })));

  expect(await getTopPlayed('short_term')).toEqual([{ name: 'invisible' }]);
  await getTopPlayed('short_term');

  const tokenCalls = fetchMock.mock.calls.filter(([input]) => urlOf(input) === TOKEN_URL);
  expect(tokenCalls).toHaveLength(1);
  expect(tokenCalls[0][1].method).toBe('POST');
  expect(String(tokenCalls[0][1].body)).toContain('grant_type=refresh_token');
  expect(fetchMock).toHaveBeenCalledWith(TOP_PLAYED, { headers: { Authorization: 'Bearer abc' } });
});

test('a 401 refreshes the token and retries once', async () => {
  let apiCalls = 0;
  fetchMock.mockImplementation(async (input) => {
    if (urlOf(input) === TOKEN_URL) {
      return Response.json({ access_token: 'fresh', expires_in: 3600 });
    }
    apiCalls += 1;
    return apiCalls === 1
      ? new Response(null, { status: 401 })
      : Response.json({ is_playing: true, item: null });
  });

  const data = await getNowPlaying();

  expect(data.is_playing).toBe(true);
  expect(data.Authorization).toBe('Bearer fresh');
  expect(fetchMock).toHaveBeenLastCalledWith(NOW_PLAYING, { headers: { Authorization: 'Bearer fresh' } });
});

test('nothing playing (204) gives the default empty response', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

  const data = await getNowPlaying();

  expect(data.is_playing).toBe(false);
  expect(data.item).toBeNull();
});

test('audio features Spotify refuses come back as null, so the bars fall back to defaults', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 403 }));

  expect(await getTracksAudioFeatures('track-id')).toBeNull();
});

// Cards put track.image straight into <img src>: it must be a data URI, never
// a link (GitHub's image proxy would not load it, and React 19 would add a
// <link rel="preload"> in front of the SVG).
test.each([
  ['with album art', { album: { images: [{ url: 'https://i.scdn.co/image/x' }] } }],
  ['without album art (default cover)', {}],
])('convertTrackToMinimumData embeds the cover as a data URI, %s', async (_, track) => {
  fetchMock.mockResolvedValue(new Response(Buffer.from('img')));

  const { image } = await convertTrackToMinimumData(track as unknown as ITrackObject);

  expect(image).toMatch(/^data:image\//);
});

// Spotify lists a cover's sizes widest first; width may be null.
test.each([
  ['the smallest that stays sharp', [640, 300, 64], 1],
  ['the widest when all are too small', [100, 64], 0],
  ['the first when sizes are unknown', [null, null], 0],
])('convertTrackToMinimumData downloads one cover: %s', async (_, widths, expected) => {
  fetchMock.mockResolvedValue(new Response(Buffer.from('img')));
  const images = widths.map((width, index) => ({ width, url: `https://i.scdn.co/image/${index}` }));

  await convertTrackToMinimumData({ album: { images } } as unknown as ITrackObject);

  expect(fetchMock.mock.calls.map(([input]) => urlOf(input))).toEqual([`https://i.scdn.co/image/${expected}`]);
});
