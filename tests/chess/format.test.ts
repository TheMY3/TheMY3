import {
  describeResult,
  formatTimeControl,
} from '../../src/services/chess';
import { timeAgo } from '../../src/services/general';

describe('describeResult', () => {
  test.each([
    ['win', 'resigned', 'won · opponent resigned'],
    ['win', 'checkmated', 'won by checkmate'],
    ['win', 'timeout', 'won on time'],
    ['win', 'abandoned', 'won · opponent abandoned'],
    ['win', 'kingofthehill', 'won'],
    ['agreed', 'agreed', 'draw · agreed'],
    ['repetition', 'repetition', 'draw · repetition'],
    ['stalemate', 'stalemate', 'draw · stalemate'],
    ['insufficient', 'insufficient', 'draw · insufficient material'],
    ['50move', '50move', 'draw · 50-move rule'],
    ['timevsinsufficient', 'timevsinsufficient', 'draw · timeout vs insufficient material'],
    ['checkmated', 'win', 'lost · checkmated'],
    ['resigned', 'win', 'lost · resigned'],
    ['timeout', 'win', 'lost on time'],
    ['abandoned', 'win', 'lost · abandoned'],
    ['lose', 'win', 'lost'],
  ])('%s vs %s → %s', (mine, theirs, expected) => {
    expect(describeResult(mine, theirs)).toBe(expected);
  });
});

describe('formatTimeControl', () => {
  test.each([
    ['600+5', '10+5'],
    ['180', '3+0'],
    ['60+1', '1+1'],
    ['1/86400', 'daily'],
    ['20+1', '20s+1'],
    ['30', '30s+0'],
    ['90', '90s+0'],
  ])('%s → %s', (tc, expected) => {
    expect(formatTimeControl(tc)).toBe(expected);
  });
});

describe('timeAgo', () => {
  const end = 1797709140;
  const now = end * 1000;

  test.each([
    [3600, 'today'],
    [30 * 3600, 'yesterday'],
    [3 * 86400, '3 days ago'],
    [45 * 86400, '1 month ago'],
    [100 * 86400, '3 months ago'],
    [400 * 86400, '1 year ago'],
    [800 * 86400, '2 years ago'],
  ])('%i seconds before → %s', (secondsBefore, expected) => {
    expect(timeAgo(end - secondsBefore, now)).toBe(expected);
  });
});
