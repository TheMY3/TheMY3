import React from 'react';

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

export const SKILLS_CSS = `
#icon-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

#icon-wrapper > div {
  display: inline-block;
}

#icon-wrapper svg {
  background: var(--tile-bg);
  border: 1px solid var(--tile-border);
  border-radius: 12px;
  box-shadow: var(--tile-shadow);
  margin: 12px;
  padding: 8px;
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

/**
 * Tile footprint: 70px icon + 12px margin on each side.
 */
export const SKILL_TILE_SIZE = 94;

/**
 * Icons per row; 8 tiles fit the 800px README column.
 */
export const SKILLS_PER_ROW = 8;
