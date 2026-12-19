import { VercelResponse } from '@vercel/node';

import { convertToImageResponse } from '../src/services/general';
import { CACHE_CONTROL_RESPONSE_HEADERS } from '../src/config';

const fakeResponse = () => {
  const setHeader = jest.fn();
  return { res: { setHeader } as unknown as VercelResponse, setHeader };
};

test('convertToImageResponse keeps the shared cache header by default', () => {
  const { res, setHeader } = fakeResponse();
  convertToImageResponse(res);
  expect(setHeader).toHaveBeenCalledWith(...CACHE_CONTROL_RESPONSE_HEADERS);
});

test('convertToImageResponse can override only the cache value', () => {
  const { res, setHeader } = fakeResponse();
  convertToImageResponse(res, 's-maxage=60');
  expect(setHeader).toHaveBeenCalledWith('Cache-Control', 's-maxage=60');
  expect(setHeader).toHaveBeenCalledWith('Content-Type', 'image/svg+xml');
});
