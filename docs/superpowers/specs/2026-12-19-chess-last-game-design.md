# Chess.com "last game" widget — design

Date: 2026-12-19. Size: small change.

## Intent

Add a chess section to the profile README. The message is "i play chess sometimes and i'm still learning — wanna play?", not "look at my rating": the rating is low and the owner has only just started studying. The section is an invite, with the rating present but quiet.

## Goals

- A live SVG card at `/api/chess`, in the same style as `now-playing` (466px wide, light translucent box, lowercase title).
- It shows the final position of the most recent chess.com game of `themy3` (`CHESS_COM_USERNAME`), the opponent and their rating, the result with how it ended, the time control and how long ago it was played.
- Small pills with the current rapid rating and best puzzle rating. They should read as info, not as a headline.
- A "challenge me" button. The whole image links to `/api/chess?open`, which redirects (302) to the challenge page.

## Non-goals and anti-goals

- No daily puzzle. It was considered and rejected: it says nothing about the owner.
- No daily (correspondence) games board like andyruwruw's: the owner plays none.
- No rating charts, best rating or win/loss record up front. It fails if the card reads as bragging.

## Approaches considered

- **A. Last game + invite** — picked. Live, personal, shows that they actually play.
- B. Daily puzzle — rejected. Impersonal.
- C. Card with no board — rejected. Looks poorer than the other README blocks.

## Design

- `api/chess.ts` → `src/handlers/chess/last-game.ts` → `src/services/chess.ts` → `src/components/chess/LastGame.tsx`, following the Spotify layering.
- Data comes from the public chess.com API, no auth. Fetch `/pub/player/{user}/games/archives`, then take the last game of the newest archive, and fetch `/pub/player/{user}/stats` for the pills. Use plain `axios` (already a dependency). `chess-web-api` is not brought back.
- The board comes from the game's `fen`. It is oriented from the owner's side, so it is flipped when they played black.
- The result reads from the owner's side: "won · opponent resigned", "lost on time", "draw · stalemate", mapped from the chess.com result codes.
- The time is relative: "today", "3 days ago", "2 months ago". When there has been no game in a while, the card says so honestly. There is no fallback content.
- If there are no games at all, the card shows an empty board with the text "no games yet", and the button stays.
- If chess.com is down, the handler returns the existing 500 message, the same as the other endpoints.
- README gets a new section after the music block:
  `# and sometimes i play chess ♟️`, the image linked to `https://themy3.vercel.app/api/chess?open` (redirects to `https://www.chess.com/play/online/new?opponent=themy3`), and the caption `_still learning — rating is a work in progress. wanna play?_`.

## Constraints

- Vercel Hobby allows 12 functions. There are 11 now, so `api/chess.ts` takes the last slot.
- GitHub serves README images through its camo proxy, and an SVG there cannot load external images. Piece images must be inlined as data URIs, not linked to andyruwruw's repo. `GITHUB_CHESS_IMAGES_DIRECTORY_URL` is removed.
- Caching: `s-maxage=1800, stale-while-revalidate=86400` (30 minutes at the edge), not the shared 1-second header — the last game changes a few times a day at most.

## Left to the builder

- Which piece set to use (must be freely licensed, e.g. cburnett, CC BY-SA, with attribution where the license requires it). Board colours. Exact spacing.
- Tests: the repo has `jest` in devDependencies but no config and no tests. Set up `ts-jest` and add a `test` script. Cover the FEN → squares parsing, board flipping, the result-text mapping, relative time, and the "no games" case.
