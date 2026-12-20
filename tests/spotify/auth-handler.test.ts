import { VercelRequest, VercelResponse } from '@vercel/node';

// The handler only runs in development, and config reads NODE_ENV on import.
process.env.NODE_ENV = 'development';
process.env.STATE = 'test-state';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const handler = require('../../src/handlers/development/auth').default;

const fetchMock = jest.spyOn(global, 'fetch');
const request = { query: { code: 'the-code', state: 'test-state' } } as unknown as VercelRequest;

beforeEach(() => fetchMock.mockReset());
afterAll(() => fetchMock.mockRestore());

test('trades the code for a refresh token and shows it', async () => {
  fetchMock.mockResolvedValue(Response.json({ refresh_token: 'the-refresh-token' }));
  const send = jest.fn();
  const res = { setHeader: jest.fn(), send } as unknown as VercelResponse;

  await handler(request, res);

  const [url, init] = fetchMock.mock.calls[0];
  expect(String(url)).toBe('https://accounts.spotify.com/api/token');
  expect(init.method).toBe('POST');
  expect(init.headers).toEqual({ Authorization: expect.stringMatching(/^Basic /) });
  // URLSearchParams, not a string: only then does fetch send it as a form.
  expect(init.body).toBeInstanceOf(URLSearchParams);
  expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({
    code: 'the-code',
    redirect_uri: 'http://localhost:3000/api/auth',
    grant_type: 'authorization_code',
  });
  expect(send.mock.calls[0][0]).toContain('the-refresh-token');
});

test('a rejected code throws with Spotify\'s answer instead of showing "undefined"', async () => {
  fetchMock.mockResolvedValue(Response.json({ error: 'invalid_grant' }, { status: 400 }));
  const send = jest.fn();
  const res = { setHeader: jest.fn(), send } as unknown as VercelResponse;

  await expect(handler(request, res)).rejects.toThrow(/400.*invalid_grant/);
  expect(send).not.toHaveBeenCalled();
});
