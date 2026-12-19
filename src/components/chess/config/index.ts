/**
 * Board size in pixels.
 */
export const BOARD_SIZE = 120;

/**
 * Style for LastGame component. Box look matches NowPlaying.
 */
export const LAST_GAME_CSS = `
#chess {
  font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif;
  color: #24292e;
  padding: 0 4px;
}

#title {
  color: rgba(115, 115, 115, .8);
  font-size: 18px;
  font-weight: 600;
  margin: .5rem;
  text-align: center;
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

.square img {
  display: block;
  width: 100%;
  height: 100%;
}

.light { background: #ebecd0; }
.dark { background: #779556; }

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
.draw { color: #586069; }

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
