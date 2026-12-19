# Dark theme for the README cards — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `?theme=dark` on `/api/chess`, `/api/now-playing` and `/api/top-played` renders a dark palette, and the README serves it through `<picture>`.

**Architecture:** One `THEMES` palette map. `ConvertSVG` declares the palette as CSS custom properties on its root. `Text` and the three cards' CSS read those variables. Handlers read the theme with `getTheme(req)` and pass it down.

**Tech Stack:** TypeScript 3.9, React 16 SSR, jest + ts-jest.

**Spec:** `docs/superpowers/specs/2026-12-19-dark-theme-cards-design.md`

## Global Constraints

- Light output must stay visually identical. The default is `light`, and any `theme` value other than `dark` means light.
- No new `api/` files (12 of 12 Vercel functions are used).
- Skill icon components are not touched and pass no theme.
- Dark palette is matched to GitHub dark: page `#0d1117`, card `#161b22`, border `#30363d`, text `#e6edf3`, muted `#9198a1`.
- Branch `feat/dark-theme-cards`.

## Review Focus

- `?theme=DARK`, `?theme=` and `?theme[]=dark` → light. Tested in Task 1 (`getTheme`).
- `?open&theme=dark` still redirects. Tested in Task 2 (chess handler).
- now-playing with nothing playing (`NO_TRACK`) renders in dark without a white box from `img:not([src])`. Checked visually in Task 3.

---

### Task 1: Theme plumbing

**Files:**
- Modify: `src/types/general.ts` (add `export type Theme = 'light' | 'dark'`)
- Modify: `src/services/general.ts` (add `getTheme`)
- Modify: `src/components/general/config/index.ts` (`THEMES`, `TEXT_COLORS` values become `var(--…, <light value>)`)
- Modify: `src/components/general/ConvertSVG.tsx` (optional `theme` prop)
- Test: `tests/general.test.ts`, `tests/convert-svg.test.tsx`

**Interfaces:**
- Produces:
  - `getTheme(req: { query?: Record<string, unknown> }): Theme` returns `'dark'` only for the exact string `'dark'`.
  - `THEMES: Record<Theme, Record<string, string>>` holds the variable names (`--text`, `--text-muted`, `--text-title`, `--card-bg`, `--card-border`, `--pill-border`, `--progress`, `--progress-track`, `--cover-empty`). The light values are today's colours.
  - `themeVariables(theme: Theme): string` returns a CSS block `:root, svg > foreignObject > div { --x: y; … }`.
  - `ConvertSVG` takes props `{ height, width, theme?: Theme }` and emits `themeVariables(theme ?? 'light')` in its `<style>`.
  - `TEXT_COLORS` keys: `default` is `var(--text, black)`, `standard` is `var(--text-title, rgba(115, 115, 115, .8))`, `gray` and `grey` are `var(--text-muted, #586069)`, and the other keys keep their literal values.

- [ ] **Step 1: Write failing tests.** `getTheme({query:{theme:'dark'}})` returns `'dark'`. `getTheme` with `'DARK'`, `''`, `['dark']`, no query, or no `query` returns `'light'`. `renderToString(ConvertSVG({width:'1',height:'1',theme:'dark',children:null}))` contains `--card-bg:#161b22`, and the default render contains the light card value.
- [ ] **Step 2: Run `npx jest`.** Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run `npx jest` and `npx tsc --noEmit`.** Expected: PASS and clean.
- [ ] **Step 5: Commit** `Add theme palette and ?theme parsing for cards`.

### Task 2: Chess card uses the theme

**Files:**
- Modify: `src/components/chess/LastGame.tsx` (prop `theme?: Theme`, passed to `ConvertSVG`)
- Modify: `src/components/chess/config/index.ts` (colours → variables; the board and button stay literal)
- Modify: `src/handlers/chess/last-game.ts` (`getTheme(req)`)
- Test: `tests/chess/last-game.test.tsx`, `tests/chess/handler-image.test.ts`, `tests/chess/handler.test.ts`

- [ ] **Step 1: Write failing tests.** `LastGame({data, theme:'dark'})` contains `#161b22`, and the default contains no `#161b22`. The handler with `query:{theme:'dark'}` sends an SVG containing `#161b22`. `query:{open:'', theme:'dark'}` still gives a 302 to the challenge URL.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run tests, tsc and lint.** Expected: clean.
- [ ] **Step 5: Commit** `Theme the chess card`.

### Task 3: Spotify cards use the theme

**Files:**
- Modify: `src/components/spotify/NowPlaying.tsx`, `src/components/spotify/TopPlayed.tsx` (prop `theme?: Theme`)
- Modify: `src/components/spotify/config/index.ts` (card background, border, progress, empty cover → variables)
- Modify: `src/handlers/spotify/now-playing.ts`, `src/handlers/spotify/top-played.ts` (`getTheme(req)`)
- Test: `tests/spotify/cards.test.tsx`

- [ ] **Step 1: Write failing tests.** `Player({... , theme:'dark'})` and `TopPlayed({trackLists:[[track]], theme:'dark'})` contain `#161b22`, and their defaults don't.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** The NowPlaying inline box style `rgb(255,255,255,.6)` moves to the CSS variable. Check `mix-blend-mode: difference` visually in dark, and if it inverts the card, disable it for dark.
- [ ] **Step 4: Run tests, tsc and lint.** Render all three cards in both themes on `#ffffff` and `#0d1117` (headless Chrome). Confirm the light theme looks unchanged and the dark one is legible.
- [ ] **Step 5: Commit** `Theme the Spotify cards`.

### Task 4: README

- [ ] **Step 1:** Wrap the three images in `<picture><source media="(prefers-color-scheme: dark)" srcset="…?theme=dark"><img src="…"></picture>`, keeping the existing `<a>` wrappers.
- [ ] **Step 2: Commit** `Serve dark card variants in README` with the spec and this plan. Then run the pre-PR review chain, open the PR, check the Vercel preview in both themes.
