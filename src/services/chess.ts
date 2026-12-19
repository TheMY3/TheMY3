// Packages
import axios from 'axios';

// Types
import {
  Board,
  IChessCardData,
  IChessGame,
  IChessStats,
  Outcome,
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
 * Whether my result code is a win, a draw or a loss.
 *
 * @param {string} mine My chess.com result code.
 * @returns {Outcome} Outcome from my side.
 */
export const getOutcome = (mine: string): Outcome => {
  if (mine === 'win') {
    return 'win';
  }
  return mine in DRAW_TEXT ? 'draw' : 'loss';
};

/**
 * Describes a game result from my side.
 *
 * @param {string} mine My chess.com result code.
 * @param {string} theirs Opponent's chess.com result code.
 * @returns {string} Short lowercase description.
 */
export const describeResult = (mine: string, theirs: string): string => {
  switch (getOutcome(mine)) {
    case 'win':
      return WIN_TEXT[theirs] ?? 'won';
    case 'draw':
      return DRAW_TEXT[mine];
    default:
      return LOSS_TEXT[mine] ?? 'lost';
  }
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

/**
 * Builds what the card shows from raw chess.com data.
 *
 * @param {IChessGame[]} games Games of the newest archive month.
 * @param {IChessStats} stats Player stats.
 * @param {string} username My chess.com username (any case).
 * @param {number} nowMs Current time, unix milliseconds.
 * @returns {IChessCardData} Card data; game is null when there are no games.
 */
export const toCardData = (
  games: IChessGame[],
  stats: IChessStats,
  username: string,
  nowMs: number,
): IChessCardData => {
  const pills = {
    rapid: stats.chess_rapid?.last.rating,
    puzzles: stats.tactics?.highest.rating,
  };

  if (!games.length) {
    return { game: null, ...pills };
  }

  const last = games.reduce((a, b) => (b.end_time > a.end_time ? b : a));
  const side: Side = last.black.username.toLowerCase() === username.toLowerCase()
    ? 'black'
    : 'white';
  const me = last[side];
  const opponent = last[side === 'white' ? 'black' : 'white'];

  return {
    game: {
      board: orientBoard(parseFen(last.fen), side),
      opponent: opponent.username,
      opponentRating: opponent.rating,
      result: describeResult(me.result, opponent.result),
      outcome: getOutcome(me.result),
      timeControl: formatTimeControl(last.time_control),
      ago: timeAgo(last.end_time, nowMs),
    },
    ...pills,
  };
};

const CHESS_API = 'https://api.chess.com/pub/player';

const http = axios.create({
  timeout: 5000,
  headers: { 'User-Agent': 'themy3-readme-widget' },
});

/**
 * Fetches my newest games and stats from chess.com and builds the card data.
 *
 * @param {string} username chess.com username.
 * @returns {Promise<IChessCardData>} Card data.
 */
export const getChessCardData = async (username: string): Promise<IChessCardData> => {
  const user = encodeURIComponent(username.toLowerCase());
  const [{ data: { archives } }, { data: stats }] = await Promise.all([
    http.get<{ archives: string[] }>(`${CHESS_API}/${user}/games/archives`),
    http.get<IChessStats>(`${CHESS_API}/${user}/stats`),
  ]);

  const games: IChessGame[] = archives.length
    ? (await http.get<{ games: IChessGame[] }>(archives[archives.length - 1])).data.games
    : [];

  return toCardData(games, stats, username, Date.now());
};
