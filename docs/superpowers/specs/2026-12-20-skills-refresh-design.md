# Skills refresh and dark theme

**Date:** 2026-12-20
**Status:** implemented

## Goal

The skill icon rows on the profile README were last curated years ago and had
no dark variant. Bring the list in line with what the local repos actually use,
and give the rows the same light/dark treatment as the chess and Spotify cards.

## Decisions

- **Layout: current stack on top, one "Also worked with" row at the bottom.**
  Asked two independent reviewers (hiring view, design view); both rejected
  dimmed "past" icons in mixed rows: faded logos read as broken and vanish in
  the dark theme. Nine categories became six current-stack rows plus the past row.
- **Inventory from the repos.** A sweep of my work and personal repos and
  dotfiles decided each item. Added: TypeScript,
  Alpine.js, Tailwind, MariaDB, Meilisearch, CircleCI, GitHub Actions, macOS,
  AeroSpace, Ghostty, VS Code, Vim. Moved to the past row: Go (no Go code in any
  repo), jQuery, Bootstrap, PostgreSQL, MongoDB, SQLite, DigitalOcean (droplet
  removed 2026-10), Fedora, Hyprland, Arch, Neovim, Sublime, Codex, Windsurf,
  Copilot. Removed unused icons: Git, Sway. `neovim.tsx` held the Vim logo;
  replaced with Neovim's.
- **One endpoint, `/api/skills?set=<name>&theme=dark`.** Replaces nine
  functions (Vercel Hobby allows 12; now 4 used). Unknown set is a 404. Rows
  are cached a day: they only change with a deploy, which purges Vercel's
  cache (GitHub's image proxy may lag up to a day). The handler renders before
  setting image headers, so a failed render is a plain, uncached 500.
- **Dark theme: dark tiles like the other cards, logo ink lit up.** Light-grey
  tiles were legible but 40 bright squares outshout the dark cards. Instead,
  the near-black parts of ~20 logos (lettering, outlines) carry
  `className="ink"` / `"ink-stroke"`; only the dark theme styles them with
  `var(--text)`, so brand colours stay and the light theme is untouched.
  Manticore (raster) and Linode (its dark greens are the logo) carry
  `className="light-tile"` on their `<svg>` and keep a light tile.
  ConvertSVG tags its inner HTML wrapper `theme-light` / `theme-dark`, so these
  rules are written `.theme-dark .ink` etc. (Plain `light`/`dark` collided with
  the chess board's square classes.)
- **Every row is 752px wide** (8 tiles of 94px) with its icons centred;
  previously every row was an 800px box with icons on the left. A first take
  sized each image to its icons, but phones shrink only images wider than the
  screen, so icons came out a different size in every row.

## Guards (tests)

- Every key in a set has an icon, every icon is used, no key in two sets.
- An icon whose colours are all dark on the dark tile must use `ink` or
  `light-tile`: catches a black logo added without either.
- Ids are unique across all icons (PhpStorm, Python and SQLite shared
  `linearGradient-*`; now prefixed); every icon is 70x70.
- No card's CSS styles the `theme-*` wrapper itself.
- Icons declare `xmlns:xlink` if they use xlink (else the whole image fails
  to parse).
- `ConvertSVG`'s root sets no `fill`. It used to set `fill="none"` (from the
  original template), which every unfilled icon path inherited: the HTML/CSS
  wordmarks, PhpStorm's black square, the Vim/Go/PostgreSQL outlines had never
  shown. Unfilled shapes now draw SVG's default black, and the ink check counts
  them as black.
- README links every set in both themes and no unknown set.

## Sources

New icons: devicon (MIT) for TypeScript, Alpine.js, Tailwind, MariaDB,
CircleCI, GitHub Actions, Apple, VS Code, Vim; simple-icons (CC0) for
Meilisearch and Ghostty, coloured with their brand colours; AeroSpace's app
icon from its repo (MIT), embedded as PNG since there is no vector logo.
Converted with a throwaway script that prefixes SVG ids per icon (all icons
share one document).
