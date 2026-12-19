// Types
import {
  Board,
  Piece,
  Side,
} from '../types/chess';

/**
 * Turns the placement part of a FEN into a board, rank 8 first.
 *
 * @param {string} fen FEN string (only the placement field is read).
 * @returns {Board} 8x8 board.
 */
export const parseFen = (fen: string): Board => fen
  .split(' ')[0]
  .split('/')
  .map((rank) => {
    const row: (Piece | null)[] = [];

    for (const char of rank) {
      if (/\d/.test(char)) {
        row.push(...Array(Number(char)).fill(null));
      } else {
        const color = char === char.toUpperCase() ? 'w' : 'b';
        row.push(`${color}${char.toUpperCase()}` as Piece);
      }
    }

    return row;
  });

/**
 * Turns the board so the given side is at the bottom.
 *
 * @param {Board} board Board with white at the bottom.
 * @param {Side} side Side to show at the bottom.
 * @returns {Board} New board, the input is not changed.
 */
export const orientBoard = (board: Board, side: Side): Board => (side === 'black'
  ? board.map((row) => [...row].reverse()).reverse()
  : board);

/**
 * How a won game ended, keyed by the opponent's result code.
 */
const WIN_TEXT: Record<string, string> = {
  resigned: 'won · opponent resigned',
  checkmated: 'won by checkmate',
  timeout: 'won on time',
  abandoned: 'won · opponent abandoned',
};

/**
 * Draw result codes (the same for both players).
 */
const DRAW_TEXT: Record<string, string> = {
  agreed: 'draw · agreed',
  repetition: 'draw · repetition',
  stalemate: 'draw · stalemate',
  insufficient: 'draw · insufficient material',
  '50move': 'draw · 50-move rule',
  timevsinsufficient: 'draw · timeout vs insufficient material',
};

/**
 * How a lost game ended, keyed by my result code.
 */
const LOSS_TEXT: Record<string, string> = {
  checkmated: 'lost · checkmated',
  resigned: 'lost · resigned',
  timeout: 'lost on time',
  abandoned: 'lost · abandoned',
};

/**
 * Describes a game result from my side.
 *
 * @param {string} mine My chess.com result code.
 * @param {string} theirs Opponent's chess.com result code.
 * @returns {string} Short lowercase description.
 */
export const describeResult = (mine: string, theirs: string): string => {
  if (mine === 'win') {
    return WIN_TEXT[theirs] ?? 'won';
  }
  return DRAW_TEXT[mine] ?? LOSS_TEXT[mine] ?? 'lost';
};

/**
 * Formats a chess.com time control: "600+5" → "10+5", "1/86400" → "daily".
 *
 * @param {string} timeControl chess.com time control.
 * @returns {string} Minutes + increment, or "daily".
 */
export const formatTimeControl = (timeControl: string): string => {
  if (timeControl.includes('/')) {
    return 'daily';
  }
  const [base, increment = '0'] = timeControl.split('+');
  return `${Number(base) / 60}+${increment}`;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Plural helper: "1 day ago", "3 days ago".
 */
const ago = (count: number, unit: string): string => `${count} ${unit}${count === 1 ? '' : 's'} ago`;

/**
 * How long ago a game ended, in plain words.
 *
 * @param {number} endTimeSec Game end time, unix seconds.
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
