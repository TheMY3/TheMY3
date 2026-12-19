/**
 * A chess piece: color (w/b) + kind (K, Q, R, B, N, P).
 */
export type Piece =
  'wK' | 'wQ' | 'wR' | 'wB' | 'wN' | 'wP' |
  'bK' | 'bQ' | 'bR' | 'bB' | 'bN' | 'bP';

/**
 * 8x8 board, row 0 is the top of the picture.
 */
export type Board = (Piece | null)[][];

export type Side = 'white' | 'black';

export type Outcome = 'win' | 'loss' | 'draw';

/**
 * One player of a chess.com game (only the fields we use).
 */
export interface IChessPlayer {
  username: string;
  rating: number;
  result: string;
}

/**
 * A game from the chess.com monthly archive (only the fields we use).
 */
export interface IChessGame {
  end_time: number;
  time_control: string;
  fen: string;
  white: IChessPlayer;
  black: IChessPlayer;
}

/**
 * chess.com player stats (only the fields we use).
 */
export interface IChessStats {
  chess_rapid?: { last: { rating: number } };
  tactics?: { highest: { rating: number } };
}

/**
 * Everything the card shows about one game.
 */
export interface ILastGameView {
  board: Board;
  opponent: string;
  opponentRating: number;
  result: string;
  outcome: Outcome;
  timeControl: string;
  ago: string;
}

/**
 * Everything the card shows.
 */
export interface IChessCardData {
  game: ILastGameView | null;
  /** Current rapid rating. */
  rapid?: number;
  /** Puzzle rating: all-time highest (chess.com has no current one). */
  puzzles?: number;
}
