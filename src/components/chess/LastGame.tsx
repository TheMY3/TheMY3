// Packages
import React from 'react';

// Local Imports
import ConvertSVG from '../general/ConvertSVG';
import { LAST_GAME_CSS } from './config';
import { PIECE_IMAGES } from './pieces';

// Types
import {
  Board,
  IChessCardData,
} from '../../types/chess';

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
        className={ `square ${(r + f) % 2 ? 'dark' : 'light'}` }
        key={ `${r}-${f}` }>
        {piece && <img src={ PIECE_IMAGES[piece] } />}
      </div>
    )))}
  </div>
);

/**
 * Card with the final position of my last chess.com game and an invite to play.
 *
 * @param {IChessCardData} data Card data.
 * @returns {React.FC} Functional React component.
 */
export const LastGame: React.FC<{ data: IChessCardData }> = ({ data }) => {
  const { game, rapid, puzzles } = data;

  return (
    <ConvertSVG
      height="180"
      width="466">
      <div id="chess">
        <div id="title">last game i played</div>

        <div className="box">
          <ChessBoard board={ game ? game.board : EMPTY_BOARD } />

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
        { LAST_GAME_CSS }
      </style>
    </ConvertSVG>
  );
};
