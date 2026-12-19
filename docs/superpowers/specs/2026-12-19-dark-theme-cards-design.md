# Dark theme for the README cards — design

Date: 2026-12-19. Size: small change.

## Intent

On GitHub's dark theme the chess, now-playing and top-played cards show up as muddy grey boxes with faded text. They were drawn for a light page: a white translucent box with dark grey text. Each card should look native in both themes.

## Goals

- `/api/chess`, `/api/now-playing` and `/api/top-played` take `?theme=dark` and draw a dark palette. Without the parameter (or with any other value) they draw today's light look, unchanged.
- The README wraps those three images in `<picture>` with `<source media="(prefers-color-scheme: dark)" srcset="…?theme=dark">`. GitHub picks the variant from the user's GitHub theme setting.
- Click-through (`?open`) is unchanged.

## Non-goals

- The technology icon blocks: their translucent `rgba(250,250,250,.2)` boxes already work on both themes.
- No theme detection inside the SVG (`@media (prefers-color-scheme)`). It follows the OS, not GitHub's setting.

## Approaches considered

- A. One neutral palette for both themes: no README change, but middling contrast everywhere. Rejected.
- **B. A themed variant per card plus `<picture>` in the README.** Picked by the owner.
- C. In-SVG `prefers-color-scheme`: wrong when the GitHub theme differs from the OS theme. Rejected.

## Design

- `type Theme = 'light' | 'dark'`, read in each handler as `req.query.theme === 'dark' ? 'dark' : 'light'`. One shared helper `getTheme(req)` in `src/services/general.ts`.
- Colours become CSS custom properties. `ConvertSVG` takes an optional `theme` prop (default `light`) and declares the variables on its root, from one `THEMES` map in `src/components/general/config`. The variables are text, muted text, title, card background, card border, pill border and progress-bar colours.
  - The `Text` component's colour keys resolve to those variables.
  - The chess, now-playing and top-played CSS use the variables instead of hard-coded colours.
  - Skill icons pass no theme and render exactly as now.
- **Light palette:** today's values, so the light theme stays pixel-identical.
- **Dark palette:** matched to GitHub dark. Card about `#161b22` with a `#30363d` border, text `#e6edf3`, muted text `#9198a1`. Title, pills and progress bar use the same family. The exact values are left to the builder: everything must read clearly on `#0d1117`. Chess board colours and the green button stay the same in both themes.
- now-playing uses `mix-blend-mode: difference` on its wrapper. Check its bars and cover in dark, and drop the blend for dark if it misbehaves.
- The cache works per URL, so each theme is cached separately with no extra work.

## Constraints

- No new files in `api/`: the Vercel Hobby plan is at 12 of 12 functions. The theme is a query parameter on the existing endpoints.
- Light output must not change: the default path stays the same.

## Left to the builder

- Exact dark colours. Check them by rendering both themes on `#ffffff` and `#0d1117` backgrounds (headless Chrome screenshots), and check them in the Vercel preview before merging.
- Tests:
  - `getTheme` (dark / light / garbage → light);
  - `ConvertSVG` emits the dark variables for `theme="dark"`;
  - each of the three handlers passes the theme through (the dark render contains the dark card colour, the default render does not).
