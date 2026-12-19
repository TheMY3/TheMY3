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
