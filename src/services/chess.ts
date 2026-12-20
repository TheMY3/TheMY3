// Local Imports
import { request, timeAgo } from './general';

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
 * @param {string} fen FEN string (only the placement field is read; a
 * crazyhouse pocket like "[Pp]" is dropped).
 * @returns {Board} 8x8 board.
 */
export const parseFen = (fen: string): Board => fen
  .split(' ')[0]
  .replace(/\[.*\]$/, '')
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
 * Draw result codes (the same for both players). getOutcome also uses these
 * keys: any code that is not "win" and not listed here counts as a loss.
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
 * Formats a chess.com time control: "600+5" → "10+5", "20+1" → "20s+1",
 * "1/86400" → "daily".
 *
 * @param {string} timeControl chess.com time control.
 * @returns {string} Minutes + increment, or "daily".
 */
export const formatTimeControl = (timeControl: string): string => {
  if (timeControl.includes('/')) {
    return 'daily';
  }
  const [base, increment = '0'] = timeControl.split('+');
  const seconds = Number(base);
  // Whole minutes as chess.com shows them; anything else in seconds ("20s+1").
  const shown = seconds % 60 === 0 ? `${seconds / 60}` : `${seconds}s`;
  return `${shown}+${increment}`;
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
  const rapid = stats.chess_rapid?.last.rating;
  const puzzles = stats.tactics?.highest.rating;

  if (!games.length) {
    return { game: null, rapid, puzzles };
  }

  const last = games.reduce((a, b) => (b.end_time > a.end_time ? b : a));
  const side = ([ 'white', 'black' ] as Side[])
    .find((color) => last[color].username.toLowerCase() === username.toLowerCase());

  if (!side) {
    throw new Error(`chess: ${username} played neither side of the last game`);
  }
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
    rapid,
    puzzles,
  };
};

const CHESS_API = 'https://api.chess.com/pub/player';

const REQUEST_TIMEOUT_MS = 5000;

/**
 * GETs JSON from chess.com. Unlike a bare fetch, an error status throws:
 * otherwise an error body would be read as if it were the data.
 *
 * @param {string} url chess.com API URL.
 * @returns {Promise<T>} Parsed body.
 */
const getJson = async <T>(url: string): Promise<T> => {
  const response = await request(url, {
    headers: { 'User-Agent': 'themy3-readme-widget' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`chess: ${url} answered ${response.status}`);
  }
  return response.json() as Promise<T>;
};

/**
 * Fetches my newest games and stats from chess.com and builds the card data.
 *
 * @param {string} username chess.com username.
 * @returns {Promise<IChessCardData>} Card data.
 */
export const getChessCardData = async (username: string): Promise<IChessCardData> => {
  const user = encodeURIComponent(username.toLowerCase());
  const [{ archives }, stats] = await Promise.all([
    getJson<{ archives: string[] }>(`${CHESS_API}/${user}/games/archives`),
    // Stats only feed the optional pills: losing them must not lose the card.
    getJson<IChessStats>(`${CHESS_API}/${user}/stats`).catch((error) => {
      console.error('chess: stats request failed, hiding rating pills', error);
      return {} as IChessStats;
    }),
  ]);

  const games: IChessGame[] = archives.length
    ? (await getJson<{ games: IChessGame[] }>(archives[archives.length - 1])).games
    : [];

  return toCardData(games, stats, username, Date.now());
};
