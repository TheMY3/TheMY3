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
