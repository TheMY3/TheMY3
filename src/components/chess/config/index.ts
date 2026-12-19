// Local Imports
import { PIECE_IMAGES } from '../pieces';
import {
  TEXT_COLORS,
  TEXT_FONT_FAMILIES,
} from '../../general/config';

// Types
import { Piece } from '../../../types/chess';

/**
 * Board size in pixels.
 */
const BOARD_SIZE = 120;

/**
 * Style for LastGame component. Box look matches NowPlaying.
 */
export const LAST_GAME_CSS = `
#chess {
  font-family: ${TEXT_FONT_FAMILIES['default']};
  color: ${TEXT_COLORS['gray-dark']};
  padding: 0 4px;
}

#title {
  margin: .5rem;
}

.box {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, .6);
  border: 1px solid rgba(125, 125, 125, .3);
  border-radius: .3rem;
  padding: .6rem;
}

.board {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  width: ${BOARD_SIZE}px;
  height: ${BOARD_SIZE}px;
  border-radius: 3px;
  overflow: hidden;
  flex: none;
}

.square {
  width: ${BOARD_SIZE / 8}px;
  height: ${BOARD_SIZE / 8}px;
}

.square {
  background-repeat: no-repeat;
  background-size: 100% 100%;
}

.light { background-color: #ebecd0; }
.dark { background-color: #779556; }

.meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 14px;
  font-size: 13px;
  line-height: 1.6;
}

.opponent { font-size: 14px; font-weight: 600; }
.muted { color: #888; font-size: 12px; font-weight: 400; }
.win { color: #5d9948; font-weight: 600; }
.loss { color: #b33430; }
.draw { color: ${TEXT_COLORS['gray']}; }

.pill {
  display: inline-block;
  border: 1px solid rgba(125, 125, 125, .3);
  border-radius: 10px;
  padding: 0 8px;
  margin-right: 4px;
  font-size: 11px;
  color: #666;
}

.button {
  align-self: flex-start;
  margin-top: 6px;
  background: #81b64c;
  color: #fff;
  font-weight: 700;
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 4px;
  box-shadow: 0 2px 0 #45753c;
}
`;

/**
 * One CSS rule per piece type on the board, so each image is sent once
 * however many times the piece appears.
 *
 * @param {Piece[]} pieces Piece types to include.
 * @returns {string} CSS rules for .piece-<type>.
 */
export const PIECES_CSS = (pieces: Piece[]): string => pieces
  .map((piece) => `.piece-${piece} { background-image: url("${PIECE_IMAGES[piece]}"); }`)
  .join('\n');
