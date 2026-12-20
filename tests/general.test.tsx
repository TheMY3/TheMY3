import React from 'react';
import { VercelResponse } from '@vercel/node';

import {
  convertToImageResponse,
  getTheme,
  sendImage,
} from '../src/services/general';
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

describe('getTheme', () => {
  test('dark only for exactly "dark"', () => {
    expect(getTheme({ query: { theme: 'dark' } })).toBe('dark');
  });

  test.each([
    ['DARK', { theme: 'DARK' }],
    ['empty', { theme: '' }],
    ['array', { theme: ['dark'] }],
    ['missing', {}],
  ])('%s → light', (_, query) => {
    expect(getTheme({ query })).toBe('light');
  });

  test('no query at all → light', () => {
    expect(getTheme({})).toBe('light');
  });
});

test('sendImage renders, then sends the SVG with image headers', () => {
  const setHeader = jest.fn();
  const send = jest.fn();
  const res = { setHeader, send } as unknown as VercelResponse;

  sendImage(res, <svg />, 'max-age=1');

  expect(setHeader).toHaveBeenCalledWith('Content-Type', 'image/svg+xml');
  expect(setHeader).toHaveBeenCalledWith('Cache-Control', 'max-age=1');
  expect(send).toHaveBeenCalledWith('<svg></svg>');
});

test('sendImage sets no headers when the card fails to render', () => {
  const setHeader = jest.fn();
  const res = { setHeader, send: jest.fn() } as unknown as VercelResponse;
  const Broken = (): React.JSX.Element => { throw new Error('broken card'); };

  expect(() => sendImage(res, <Broken />)).toThrow('broken card');
  expect(setHeader).not.toHaveBeenCalled();
});
