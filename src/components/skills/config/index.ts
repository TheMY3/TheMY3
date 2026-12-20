import React from 'react';

import { TEXT_FONT_FAMILIES } from '../../general/config';

import Aerospace from './aerospace';
import Alpinejs from './alpinejs';
import Ansible from './ansible';
import Arch from './arch';
import AWS from './aws';
import Bash from './bash';
import Bootstrap from './bootstrap';
import CentOS from './centos';
import Circleci from './circleci';
import Claude from './claude';
import Cloudflare from './cloudflare';
import Codex from './codex';
import Copilot from './copilot';
import CSS from './css';
import Digitalocean from './digitalocean';
import Docker from './docker';
import Fedora from './fedora';
import Ghostty from './ghostty';
import Githubactions from './githubactions';
import Golang from './golang';
import HTML from './html';
import Hyprland from './hyprland';
import Javascript from './javascript';
import Jquery from './jquery';
import Kubernetes from './kubernetes';
import Laravel from './laravel';
import Linode from './linode';
import Lua from './lua';
import Macos from './macos';
import Manticore from './manticore';
import Mariadb from './mariadb';
import Meilisearch from './meilisearch';
import Mongodb from './mongodb';
import Mysql from './mysql';
import Neovim from './neovim';
import Nginx from './nginx';
import PHP from './php';
import Phpstorm from './phpstorm';
import Postgresql from './postgresql';
import Python from './python';
import Redis from './redis';
import Sqlite from './sqlite';
import Sublime from './sublime';
import Tailwind from './tailwind';
import Terraform from './terraform';
import Typescript from './typescript';
import Ubuntu from './ubuntu';
import Vercel from './vercel';
import Vim from './vim';
import Vscode from './vscode';
import Vue from './vue';
import Windsurf from './windsurf';
import Zsh from './zsh';

// @link https://svg2jsx.com/
// @link https://www.svgrepo.com/
export const PATHS: Record<string, React.FC> = {
  Aerospace,
  Alpinejs,
  Ansible,
  Arch,
  AWS,
  Bash,
  Bootstrap,
  CentOS,
  Circleci,
  Claude,
  Cloudflare,
  Codex,
  Copilot,
  CSS,
  Digitalocean,
  Docker,
  Fedora,
  Ghostty,
  Githubactions,
  Golang,
  HTML,
  Hyprland,
  Javascript,
  Jquery,
  Kubernetes,
  Laravel,
  Linode,
  Lua,
  Macos,
  Manticore,
  Mariadb,
  Meilisearch,
  Mongodb,
  Mysql,
  Neovim,
  Nginx,
  PHP,
  Phpstorm,
  Postgresql,
  Python,
  Redis,
  Sqlite,
  Sublime,
  Tailwind,
  Terraform,
  Typescript,
  Ubuntu,
  Vercel,
  Vim,
  Vscode,
  Vue,
  Windsurf,
  Zsh,
};

/**
 * Caption under each icon: a logo alone is not always recognisable. Most
 * keys are the name already; these are the ones that are not.
 */
const LABEL_OVERRIDES: Record<string, string> = {
  Aerospace: 'AeroSpace',
  Alpinejs: 'Alpine.js',
  Arch: 'Arch Linux',
  Circleci: 'CircleCI',
  Claude: 'Claude Code',
  Digitalocean: 'DigitalOcean',
  Githubactions: 'GitHub Actions',
  Golang: 'Go',
  Javascript: 'JavaScript',
  Jquery: 'jQuery',
  Macos: 'macOS',
  Mariadb: 'MariaDB',
  Mongodb: 'MongoDB',
  Mysql: 'MySQL',
  Phpstorm: 'PhpStorm',
  Postgresql: 'PostgreSQL',
  Sqlite: 'SQLite',
  Sublime: 'Sublime Text',
  Tailwind: 'Tailwind CSS',
  Typescript: 'TypeScript',
  Vscode: 'VS Code',
  Vue: 'Vue.js',
};

export const skillLabel = (key: string): string => LABEL_OVERRIDES[key] ?? key;

// Tile layout: the 70px icon with a margin on the top and sides, then a small
// gap, the caption line and the gap to the next row.
const ICON_SIZE = 70;
const ICON_MARGIN = 12;
const CAPTION_GAP = 4;
const CAPTION_LINE = 14;
const ROW_GAP = 8;

export const SKILL_TILE_WIDTH = ICON_MARGIN + ICON_SIZE + ICON_MARGIN;
export const SKILL_TILE_HEIGHT = ICON_MARGIN + ICON_SIZE + CAPTION_GAP + CAPTION_LINE + ROW_GAP;

/**
 * Longest caption that fits the tile at 11px (checked by eye: "GitHub Actions").
 */
export const MAX_LABEL_LENGTH = 14;

/**
 * Icons per row; 8 tiles fit the 800px README column.
 */
export const SKILLS_PER_ROW = 8;

export const SKILLS_CSS = `
#icon-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

#icon-wrapper > div {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: ${SKILL_TILE_WIDTH}px;
  height: ${SKILL_TILE_HEIGHT}px;
}

#icon-wrapper svg {
  background: var(--tile-bg);
  border: 1px solid var(--tile-border);
  border-radius: 12px;
  box-shadow: var(--tile-shadow);
  margin: ${ICON_MARGIN}px ${ICON_MARGIN}px ${CAPTION_GAP}px;
  padding: 8px;
  flex-shrink: 0;
}

#icon-wrapper .label {
  color: var(--text-muted);
  font: 11px/${CAPTION_LINE}px ${TEXT_FONT_FAMILIES['default']};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/*
 * Dark theme only. Logo parts tagged ink (black lettering, outlines) take the
 * text colour so they show on the dark tile; icons whose dark parts can't be
 * lit up that way (a raster, a dark-green logo) keep a light tile instead.
 * The light theme keeps brand colours and the original tiles.
 */
.theme-dark .ink { fill: var(--text); }
.theme-dark .ink-stroke { stroke: var(--text); }
.theme-dark #icon-wrapper svg.light-tile { background: var(--text); }
`;
