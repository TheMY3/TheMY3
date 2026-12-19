# Chess.com "last game" widget — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/api/chess` returns an SVG card with the final position of themy3's last chess.com game, the result, small rating pills and a "challenge me" button, and the README gets a chess section that links to a challenge.

**Architecture:** Same layers as Spotify: `api/chess.ts` → `src/handlers/chess/last-game.ts` → `src/services/chess.ts` (pure formatting + axios fetches) → `src/components/chess/LastGame.tsx`, rendered with `renderToString` into `ConvertSVG`. Piece images are inlined as data URIs.

**Tech Stack:** TypeScript 3.9, React 16 SSR, axios 0.21, Vercel functions, jest 27 + ts-jest 27 (new).

**Spec:** `docs/superpowers/specs/2026-12-19-chess-last-game-design.md`

## Global Constraints

- Username comes from `CHESS_COM_USERNAME` (`src/config/index.ts`, default `'themy3'`). Compare usernames case-insensitively: the API returns `TheMY3`.
- chess.com public API, no auth. Send header `User-Agent: themy3-readme-widget`. Do not add `chess-web-api`.
- Card is 466px wide, same look as `now-playing` (light translucent box `rgba(255,255,255,.6)`, border `rgba(125,125,125,.3)`, radius `.3rem`). The title is lowercase: `last game i played`.
- Copy is lowercase. Button `♟ challenge me`. Empty state `no games yet`.
- No external URLs inside the SVG (GitHub camo blocks them). Pieces must be data URIs.
- Exactly one new file in `api/` (Vercel Hobby limit: 12 functions, currently 11).
- Remove `GITHUB_CHESS_IMAGES_DIRECTORY_URL` from config.
- Commit on branch `feat/chess-last-game`, never on main.

## Review Focus

- The owner played black: the board must be flipped (owner's pieces at the bottom). Tests in Task 1.
- Username case differs (`TheMY3` vs `themy3`): side detection must still work. Tests in Task 3.
- Games in the newest archive are not guaranteed to be sorted: take the max `end_time`, not the array tail. Tests in Task 3.
- A daily game (`time_control: "1/86400"`) or a no-increment control (`"180"`) must format sensibly (`daily`, `3+0`). Tests in Task 2.
- Stats missing `chess_rapid` or `tactics` (a new account): omit that pill, don't crash. Tests in Task 3.

---

### Task 1: Test harness + board from FEN

**Files:**
- Modify: `package.json` (add `"test": "jest"`, devDeps `ts-jest@^27`, `@types/jest@^27`), add `jest.config.js` (`preset: 'ts-jest'`, `testEnvironment: 'node'`, `testMatch: ['**/tests/**/*.test.ts?(x)']`)
- Create: `src/services/chess.ts`, `src/types/chess.ts`
- Test: `tests/chess/board.test.ts`

**Interfaces:**
- Produces: `type Piece = 'wK'|'wQ'|'wR'|'wB'|'wN'|'wP'|'bK'|'bQ'|'bR'|'bB'|'bN'|'bP'`; `type Board = (Piece | null)[][]` (8 rows, row 0 = top of the picture); `parseFen(fen: string): Board` (row 0 = rank 8); `orientBoard(board: Board, side: 'white' | 'black'): Board` (black → reverse the rows and each row, without mutating the input).

- [ ] **Step 1: Install `ts-jest@^27 @types/jest@^27`, add the config and script.** `npm test` runs (no tests found is OK).
- [ ] **Step 2: Write failing tests**

```ts
test('parseFen places pieces from rank 8 down', () => {
  const b = parseFen('1Q6/2Q5/8/1k6/4B3/8/1PPK2P1/8 b - - 2 52');
  expect(b).toHaveLength(8);
  expect(b[0][1]).toBe('wQ');
  expect(b[3][1]).toBe('bK');
  expect(b[6][3]).toBe('wK');
  expect(b[2].every((s) => s === null)).toBe(true);
});
test('orientBoard black flips both axes', () => {
  const b = parseFen('k7/8/8/8/8/8/8/7K w - - 0 1');
  const f = orientBoard(b, 'black');
  expect(f[0][0]).toBe('wK');
  expect(f[7][7]).toBe('bK');
  expect(b[0][0]).toBe('bK'); // input untouched
});
test('orientBoard white is identity', () => {
  const b = parseFen('k7/8/8/8/8/8/8/7K w - - 0 1');
  expect(orientBoard(b, 'white')).toEqual(b);
});
```

- [ ] **Step 3: Run `npx jest tests/chess/board.test.ts`.** Expected: FAIL (module not found).
- [ ] **Step 4: Implement `parseFen` and `orientBoard` in `src/services/chess.ts`, and the types in `src/types/chess.ts`.**
- [ ] **Step 5: Run the tests.** Expected: PASS.
- [ ] **Step 6: Commit** `Add jest harness and FEN board parsing for chess widget`.

### Task 2: Result text, time control, time ago

**Files:**
- Modify: `src/services/chess.ts`
- Test: `tests/chess/format.test.ts`

**Interfaces:**
- Produces: `describeResult(mine: string, theirs: string): string`; `formatTimeControl(tc: string): string`; `timeAgo(endTimeSec: number, nowMs: number): string`.

`describeResult` maps chess.com result codes from the owner's side:
- When `mine === 'win'`, it maps `theirs`: `resigned` → `won · opponent resigned`, `checkmated` → `won by checkmate`, `timeout` → `won on time`, `abandoned` → `won · opponent abandoned`, otherwise `won`.
- Draw codes, mapped from `mine`: `agreed` → `draw · agreed`, `repetition` → `draw · repetition`, `stalemate` → `draw · stalemate`, `insufficient` → `draw · insufficient material`, `50move` → `draw · 50-move rule`, `timevsinsufficient` → `draw · timeout vs insufficient material`.
- Anything else is a loss: `checkmated` → `lost · checkmated`, `resigned` → `lost · resigned`, `timeout` → `lost on time`, `abandoned` → `lost · abandoned`, otherwise `lost`.

`formatTimeControl`: `"600+5"` → `10+5`, `"180"` → `3+0`, `"1/86400"` → `daily`.

`timeAgo` (diff = now − end): < 24h → `today`; < 48h → `yesterday`; < 30d → `N days ago`; < 365d → `N months ago` (floor of days/30, singular `1 month ago`); otherwise `N years ago` (singular `1 year ago`).

- [ ] **Step 1: Write failing tests** covering every mapping above, including:

```ts
expect(describeResult('win', 'resigned')).toBe('won · opponent resigned');
expect(describeResult('timeout', 'win')).toBe('lost on time');
expect(describeResult('stalemate', 'stalemate')).toBe('draw · stalemate');
expect(formatTimeControl('600+5')).toBe('10+5');
expect(formatTimeControl('180')).toBe('3+0');
expect(formatTimeControl('1/86400')).toBe('daily');
const now = 1797709140 * 1000;
expect(timeAgo(1797709140 - 3600, now)).toBe('today');
expect(timeAgo(1797709140 - 30 * 3600, now)).toBe('yesterday');
expect(timeAgo(1797709140 - 3 * 86400, now)).toBe('3 days ago');
expect(timeAgo(1797709140 - 45 * 86400, now)).toBe('1 month ago');
expect(timeAgo(1797709140 - 800 * 86400, now)).toBe('2 years ago');
```

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement the three functions.**
- [ ] **Step 4: Run them.** Expected: PASS.
- [ ] **Step 5: Commit** `Add chess result, time control and time-ago formatting`.

### Task 3: Fetch from chess.com and build the view model

**Files:**
- Modify: `src/services/chess.ts`, `src/types/chess.ts`
- Test: `tests/chess/view.test.ts`

**Interfaces:**
- Consumes: Tasks 1 and 2.
- Produces:
  - `interface IChessGame { end_time: number; time_control: string; fen: string; white: { username: string; rating: number; result: string }; black: { …same } }`
  - `interface IChessStats { chess_rapid?: { last: { rating: number } }; tactics?: { highest: { rating: number } } }`
  - `interface ILastGameView { board: Board; opponent: string; opponentRating: number; result: string; outcome: 'win' | 'loss' | 'draw'; timeControl: string; ago: string }`
  - `interface IChessCardData { game: ILastGameView | null; rapid?: number; puzzles?: number }`
  - `toCardData(games: IChessGame[], stats: IChessStats, username: string, nowMs: number): IChessCardData` — pure. Picks the game with the max `end_time`, detects the owner's side case-insensitively, orients the board, fills the pills from stats.
  - `getChessCardData(username: string): Promise<IChessCardData>` — axios: `GET https://api.chess.com/pub/player/{u}/games/archives`. If the list is empty, there are no games. Otherwise `GET` the last archive URL and `GET /pub/player/{u}/stats`, then `toCardData(…, Date.now())`. Timeout 5000 ms. Errors propagate.

- [ ] **Step 1: Write failing tests for `toCardData`:**
  - the 2026-12 fixture game (white `TheMY3` win 462, black `RegalPawnbreak` resigned 449) with username `themy3`: `opponent` is `RegalPawnbreak`, `opponentRating` is 449, `result` is `won · opponent resigned`, `outcome` is `win`, `timeControl` is `10+5`;
  - games given out of order: picks the max `end_time`;
  - the owner as black: `board[7]` holds the owner's (black) back rank side, i.e. it equals `orientBoard(parseFen(fen), 'black')`;
  - `[]` → `game: null`;
  - stats `{}` → `rapid` and `puzzles` are `undefined`; stats with both → 462 and 1441.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement the types, `toCardData` and `getChessCardData`.**
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `Fetch last chess.com game and build card data`.

### Task 4: Card component, pieces, handler, endpoint

**Files:**
- Create: `src/components/chess/pieces.ts` (`PIECE_IMAGES: Record<Piece, string>`, SVG data URIs of the cburnett set from lichess `public/piece/cburnett/*.svg`, CC BY-SA 3.0, with a header comment crediting Colin M.L. Burnett)
- Create: `src/components/chess/config/index.ts` (`LAST_GAME_CSS`), `src/components/chess/LastGame.tsx`
- Create: `src/handlers/chess/last-game.ts`, `api/chess.ts` (copy the shape of `api/now-playing.ts`)
- Modify: `src/config/index.ts` (drop `GITHUB_CHESS_IMAGES_DIRECTORY_URL`, `CHESS_COLORS` and the pieces list if unused; add `CHESS_CHALLENGE_URL = \`https://www.chess.com/play/online/new?opponent=${CHESS_COM_USERNAME}\``)
- Test: `tests/chess/last-game.test.tsx`

**Interfaces:**
- Consumes: `IChessCardData`, `PIECE_IMAGES`, `getChessCardData`, `CHESS_COM_USERNAME`.
- Produces: `LastGame: React.FC<{ data: IChessCardData }>` inside `ConvertSVG width="466" height="170"`. It draws a 120px board (light `#ebecd0`, dark `#779556`) with `<img src={PIECE_IMAGES[p]}>` per piece. Beside it: `vs {opponent} ({rating})`, the result (green when won), `{timeControl} · {ago}`, pills `rapid N` and `puzzles N` (each only when defined), and the `♟ challenge me` button. When `game` is null: an empty board and `no games yet`, with the pills and button kept. The handler supports `?open`: a 302 to `CHESS_CHALLENGE_URL`, the same pattern as now-playing.

- [ ] **Step 1: Write failing tests** (`renderToString(LastGame({ data }))`):
  - the fixture data contains `vs RegalPawnbreak`, `won · opponent resigned`, `rapid 462`, `challenge me`, and contains no `http` (no external URLs);
  - `{ game: null }` contains `no games yet` and `challenge me`, and no `rapid`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement the pieces, CSS, component, handler, endpoint and config cleanup.**
- [ ] **Step 4: Run `npm test`, `npx tsc --noEmit` and `npm run lint`.** Expected: all clean.
- [ ] **Step 5: Render the fixture to `/private/tmp/claude-501/s/190862902344/scratchpad/chess.svg` and open it in a browser to check the look.** If `vercel dev` works, also check `/api/chess` live.
- [ ] **Step 6: Commit** `Add /api/chess last game card`.

### Task 5: README section

**Files:**
- Modify: `README.md` (after the top-played block, before `# and also i like coding`)

- [ ] **Step 1: Add:**

```html
# and sometimes i play chess ♟️

<p align="center">
  <a href="https://themy3.vercel.app/api/chess?open">
    <img src="https://themy3.vercel.app/api/chess">
  </a>
</p>

<p align="center">
  <i>still learning — rating is a work in progress. wanna play?</i>
</p>
```

- [ ] **Step 2: Commit** `Add chess section to README` together with the spec and this plan.
