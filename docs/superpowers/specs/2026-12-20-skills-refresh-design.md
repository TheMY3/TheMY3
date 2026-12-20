# Skills refresh and dark theme

**Date:** 2026-12-20
**Status:** implemented on `feat/skills-refresh`

## Goal

The skill icon rows on the profile README were last curated years ago and had
no dark variant. Bring the list in line with what the local repos actually use,
and give the rows the same light/dark treatment as the chess and Spotify cards.

## Decisions

- **Layout: current stack on top, one "Also worked with" row at the bottom.**
  Asked two independent reviewers (hiring view, design view); both rejected
  dimmed "past" icons in mixed rows: faded logos read as broken and vanish in
  the dark theme. Nine categories merged into six.
- **Inventory from the repos.** A sweep of `~/Developer/freelancehunt/*`,
  `~/Developer/themy3/*` and dotfiles decided each item. Added: TypeScript,
  Alpine.js, Tailwind, MariaDB, Meilisearch, CircleCI, GitHub Actions, macOS,
  AeroSpace, Ghostty, VS Code, Vim. Moved to the past row: Go (no Go code in any
  repo), jQuery, Bootstrap, PostgreSQL, MongoDB, SQLite, DigitalOcean (droplet
  removed 2026-10), Fedora, Hyprland, Arch, Neovim, Sublime, Codex, Windsurf,
  Copilot. Removed unused icons: Git, Sway.
- **One endpoint, `/api/skills?set=<name>&theme=dark`.** Replaces nine
  functions (Vercel Hobby allows 12; now 4 used). Unknown set is a 404. Rows
  are cached a day at the edge: they only change with a deploy, which clears
  the cache.
- **Dark theme: dark tiles like the other cards, logo ink lit up.** Light-grey
  tiles were legible but 40 bright squares outshout the dark cards. Instead,
  the near-black parts of ~20 logos (lettering, outlines) carry
  `className="ink"` / `"ink-stroke"`; only the dark theme styles them with
  `var(--text)`, so brand colours stay and the light theme is untouched.
  Manticore (raster) and Linode (its dark greens are the logo) keep a light tile.
- **Image sized to its icons** (94px per tile, up to 8 per row) so the README
  centres each row; previously every row was an 800px box with icons on the left.

## Guards (tests)

- Every key in a set has an icon, every icon is used, no key in two sets.
- An icon whose colours are all dark on the dark tile must use `ink` (or be a
  light-tile skill): catches a black logo added without the class.
- Every icon declares a fill (`ConvertSVG` sets `fill="none"`, which unfilled
  paths inherit) and declares `xmlns:xlink` if it uses xlink (else the whole
  image fails to parse).
- README links every set in both themes and no unknown set.

## Sources

New icons: devicon (MIT) for TypeScript, Alpine.js, Tailwind, MariaDB,
CircleCI, GitHub Actions, Apple, VS Code, Vim; simple-icons (CC0) for
Meilisearch and Ghostty, coloured with their brand colours; AeroSpace's app
icon from its repo (MIT), embedded as PNG since there is no vector logo.
Converted with a throwaway script that prefixes SVG ids per icon (all icons
share one document).
