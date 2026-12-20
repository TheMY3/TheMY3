// Packages
import React from 'react';

// Local Imports
import ConvertSVG from '../general/ConvertSVG';
import Text from '../general/Text';
import {
  LAST_GAME_CSS,
  PIECES_CSS,
} from './config';

// Types
import {
  Board,
  IChessCardData,
  Piece,
} from '../../types/chess';
import { Theme } from '../../types/general';

/**
 * Shown when there are no games.
 */
const EMPTY_BOARD: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

/**
 * Draws the board, row 0 at the top.
 *
 * @param {Board} board Board to draw.
 * @returns {React.ReactElement} Board element.
 */
const ChessBoard = ({ board }: { board: Board }) => (
  <div className="board">
    {board.map((row, r) => row.map((piece, f) => (
      <div
        className={ `square ${(r + f) % 2 ? 'dark' : 'light'}${piece ? ` piece-${piece}` : ''}` }
        key={ `${r}-${f}` } />
    )))}
  </div>
);

/**
 * Card with the final position of my last chess.com game and an invite to play.
 *
 * @param {IChessCardData} data Card data.
 * @param {Theme} theme Palette, light by default.
 * @returns {React.JSX.Element} Rendered component.
 */
export const LastGame = ({ data, theme }: { data: IChessCardData, theme?: Theme }): React.JSX.Element => {
  const { game, rapid, puzzles } = data;
  const board = game ? game.board : EMPTY_BOARD;
  const pieces = Array.from(new Set(
    ([] as (Piece | null)[]).concat(...board).filter((p): p is Piece => p !== null),
  ));

  return (
    <ConvertSVG
      height="190"
      theme={ theme }
      width="466">
      <div id="chess">
        <Text
          id="title"
          color="standard"
          size="title"
          weight="bold">
          last game i played
        </Text>

        <div className="box">
          <ChessBoard board={ board } />

          <div className="meta">
            {game ? (
              <>
                <div className="opponent">
                  { `vs ${game.opponent} ` }
                  <span className="muted">{ `(${game.opponentRating})` }</span>
                </div>
                <div className={ game.outcome }>{ game.result }</div>
                <div className="muted">{ `${game.timeControl} · ${game.ago}` }</div>
              </>
            ) : (
              <div className="muted">no games yet</div>
            )}

            <div>
              {rapid !== undefined && <span className="pill">{ `rapid ${rapid}` }</span>}
              {puzzles !== undefined && <span className="pill">{ `puzzles ${puzzles}` }</span>}
            </div>

            <div className="button">♟ challenge me</div>
          </div>
        </div>
      </div>

      <style>
        { LAST_GAME_CSS + PIECES_CSS(pieces) }
      </style>
    </ConvertSVG>
  );
};
