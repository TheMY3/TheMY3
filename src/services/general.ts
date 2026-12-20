// Packages
import { VercelResponse } from '@vercel/node';
import { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';

// Local Imports
import { Theme } from '../types/general';
import {
  IMAGE_RESPONSE_HEADERS,
  CACHE_CONTROL_RESPONSE_HEADERS,
} from '../config';

/**
 * Sets headers for Response object to return an image.
 *
 * @param {VercelResponse} res Response to request.
 * @param {string} cacheControl Cache-Control value, defaults to the shared one.
 */
export const convertToImageResponse = (
  res: VercelResponse,
  cacheControl: string = CACHE_CONTROL_RESPONSE_HEADERS[1],
) => {
  res.setHeader(...IMAGE_RESPONSE_HEADERS);
  res.setHeader(CACHE_CONTROL_RESPONSE_HEADERS[0], cacheControl);
}

/**
 * Renders a card and sends it as an SVG image.
 *
 * Renders first: if that throws, no image headers are set yet, so the api/
 * wrapper's 500 is not sent (and edge-cached) as an image.
 *
 * @param {VercelResponse} res Response to request.
 * @param {ReactNode} card Card to render.
 * @param {string} cacheControl Cache-Control value, defaults to the shared one.
 */
export const sendImage = (res: VercelResponse, card: ReactNode, cacheControl?: string) => {
  const svg = renderToString(card);

  convertToImageResponse(res, cacheControl);
  return res.send(svg);
};

/**
 * fetch, but a network failure or timeout names the URL: native fetch only
 * says "fetch failed" / "The operation was aborted due to timeout".
 *
 * @param {string | URL} url URL to request.
 * @param {RequestInit} init fetch options.
 * @returns {Promise<Response>} The response, whatever its status.
 */
export const request = async (url: string | URL, init?: RequestInit): Promise<Response> => {
  try {
    return await fetch(url, init);
  } catch (error) {
    throw new Error(`${url}: ${(error as Error).message}`, { cause: error });
  }
};

/**
 * Converts an image URL to base64 string.
 *
 * @param {string} imageUrl URL to image to convert.
 * @returns {Promise<string | undefined>} Base64 data URI, undefined for no URL.
 */
export const getImageData = async (imageUrl: string) => {
  if (imageUrl) {
    const buff: ArrayBuffer = await (await request(imageUrl)).arrayBuffer();
    return `data:image/jpeg;base64,${Buffer.from(buff).toString('base64')}`;
  }
};

/**
 * One day in milliseconds.
 */
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Plural helper: "1 day ago", "3 days ago".
 */
const ago = (count: number, unit: string): string => `${count} ${unit}${count === 1 ? '' : 's'} ago`;

/**
 * How long ago a moment was, in plain words.
 *
 * @param {number} endTimeSec The moment, unix seconds.
 * @param {number} nowMs Current time, unix milliseconds.
 * @returns {string} "today", "yesterday", "3 days ago", "2 months ago"...
 */
export const timeAgo = (endTimeSec: number, nowMs: number): string => {
  const days = (nowMs - endTimeSec * 1000) / DAY_MS;

  if (days < 1) {
    return 'today';
  }
  if (days < 2) {
    return 'yesterday';
  }
  if (days < 30) {
    return ago(Math.floor(days), 'day');
  }
  if (days < 365) {
    return ago(Math.floor(days / 30), 'month');
  }
  return ago(Math.floor(days / 365), 'year');
};

/**
 * Reads ?theme from a request: "dark" draws the dark palette, anything else light.
 *
 * @param {{ query?: Record<string, unknown> }} req Request (only the query is read).
 * @returns {Theme} Theme to draw.
 */
export const getTheme = (req: { query?: Record<string, unknown> }): Theme => (
  req.query?.theme === 'dark' ? 'dark' : 'light'
);
