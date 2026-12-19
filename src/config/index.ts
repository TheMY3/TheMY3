import dotenv from 'dotenv';

dotenv.config();

/**
 * Chess.com username whose last game is shown.
 */
export const CHESS_COM_USERNAME = process.env.CHESS_COM_USERNAME || 'themy3';

/**
 * The last game changes a few times a day at most: let the edge cache keep it
 * for 30 minutes instead of calling chess.com on every README view, and serve
 * a stale card for up to a day while it refreshes.
 */
export const CHESS_CACHE_CONTROL = 's-maxage=1800, stale-while-revalidate=86400';

/**
 * Top-played lists change slowly, and each render calls Spotify three times
 * and downloads every cover: cache for 10 minutes (and per theme variant).
 */
export const TOP_PLAYED_CACHE_CONTROL = 's-maxage=600, stale-while-revalidate=3600';

/**
 * Where a click on the chess card goes: a new game against me.
 */
export const CHESS_CHALLENGE_URL = `https://www.chess.com/play/online/new?opponent=${CHESS_COM_USERNAME}`;

/**
 * Current environment.
 */
export const NODE_ENV: string = process.env.NODE_ENV || 'development';

/**
 * Spotify client id for API access.
 */
export const SPOTIFY_CLIENT_ID: string = process.env.SPOTIFY_CLIENT_ID;

/**
 * Spotify client secret for API access.
 */
export const SPOTIFY_CLIENT_SECRET: string = process.env.SPOTIFY_CLIENT_SECRET;

/**
 * Spotify refresh token for user.
 */
export const SPOTIFY_REFRESH_TOKEN: string = process.env.SPOTIFY_REFRESH_TOKEN;

/**
 * State for Spotify API.
 */
export const STATE: string = process.env.STATE || 'some_random_string';

/**
 * Callback URL for Spotify authorization.
 */
export const CALLBACK_URL = 'http://localhost:3000/api/auth';

/**
 * Spotify authorization endpoint.
 */
export const SPOTIFY_AUTHORIZATION_URL = new URL('https://accounts.spotify.com/api/token');

/**
 * Spotify currently playing endpoint.
 */
export const SPOTIFY_CURRENT_PLAYING_URL = 'https://api.spotify.com/v1/me/player/currently-playing';

/**
 * Spotify top played endpoint.
 */
export const SPOTIFY_GET_TOP_PLAYED_URL = 'https://api.spotify.com/v1/me/top/tracks?limit=5&time_range=';

/**
 * Spotify audio features endpoint.
 */
export const SPOTIFY_GET_TRACK_AUDIO_FEATURES_URL = 'https://api.spotify.com/v1/audio-features';

/**
 * Spotify get track endpoint.
 */
export const SPOTIFY_GET_TRACK_URL = 'https://api.spotify.com/v1/tracks';

/**
 * Spotify recently played endpoint.
 */
export const SPOTIFY_RECENTLY_PLAYED_URL = 'https://api.spotify.com/v1/me/player/recently-played?limit=1';

/**
 * Spotify saved tracks endpoint.
 */
export const SPOTIFY_SAVED_TRACKS_URL = 'https://api.spotify.com/v1/me/tracks?limit=5';

/**
 * Spotify authorization header.
 */
export const SPOTIFY_AUTHORIZATION = `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')}`;

/**
 * Spotify authorization url.
 */
export const SPOTIFY_AUTHORIZE_URL = 'https://accounts.spotify.com/authorize';

/**
 * Message for 405 error when not in development environment.
 */
export const ERROR_MESSAGE_405 = 'Endpoint blocked: Not in development environment.';

/**
 * Message for 500 on server error.
 */
export const ERROR_MESSAGE_500 = 'Something went terribly wrong...';

/**
 * Programming Languages
 */
export const LANGUAGE_KEYS: string[] = [
    'PHP',
    'Javascript',
    'Python',
    'Golang',
    'Lua',
];

/**
 * Frontend Technologies
 */
export const FRONTEND_KEYS: string[] = [
    'HTML',
    'CSS',
    'Jquery',
];

/**
 * Frameworks
 */
export const FRAMEWORK_KEYS: string[] = [
    'Laravel',
    'Vue',
    'Bootstrap',
];

/**
 * Databases
 */
export const DATABASE_KEYS: string[] = [
    'Mysql',
    'Manticore',
    'Redis',
    'Postgresql',
    'Mongodb',
    'Sqlite',
];

/**
 * Cloud Providers
 */
export const CLOUD_KEYS: string[] = [
    'Cloudflare',
    'Digitalocean',
    'AWS',
    'Linode',
    'Vercel',
];

/**
 * DevOps & Infrastructure
 */
export const DEVOPS_KEYS: string[] = [
    'Ubuntu',
    'CentOS',
    'Bash',
    'Nginx',
    'Docker',
    'Ansible',
    'Kubernetes',
    'Terraform',
];

/**
 * Development Workspace
 */
export const WORKSPACE_KEYS: string[] = [
    'Fedora',
    'Hyprland',
    'Arch',
    'Zsh',
];

/**
 * Code Editors & IDEs
 */
export const EDITOR_KEYS: string[] = [
    'Neovim',
    'Phpstorm',
    'Sublime',
];

/**
 * AI Assistants
 */
export const AI_ASSISTANTS_KEYS: string[] = [
    'Claude',
    'Windsurf',
    'Copilot',
    'Codex',
];

export const SKILL_KEYS: string[] = [
    ...LANGUAGE_KEYS,
    ...FRONTEND_KEYS,
    ...FRAMEWORK_KEYS,
    ...DATABASE_KEYS,
    ...CLOUD_KEYS,
    ...DEVOPS_KEYS,
    ...WORKSPACE_KEYS,
    ...EDITOR_KEYS,
    ...AI_ASSISTANTS_KEYS,
];

/**
 * Spotify authorization scopes.
 */
export const SPOTIFY_AUTHORIZATION_SCOPES = [
    'user-read-playback-position',
    'user-read-recently-played',
    'user-read-currently-playing',
    'user-read-playback-state',
    'user-top-read',
    'user-library-read',  // Required for saved tracks (liked songs)
];

/**
 * Lets Github know we're returning an image.
 */
export const IMAGE_RESPONSE_HEADERS: [string, string] = [
    'Content-Type',
    'image/svg+xml',
];

/**
 * Tells the user when to update the image.
 */
export const CACHE_CONTROL_RESPONSE_HEADERS: [string, string] = [
    'Cache-Control',
    's-maxage=1, stale-while-revalidate',
];

/**
 * Time range keys for top played Spotify endpoint.
 * Options: 'long_term' (years), 'medium_term' (~6 months), 'short_term' (~4 weeks)
 */
export const SPOTIFY_TIME_RANGE_KEYS: string[] = [
    // 'medium_term', // Yearly favorites - commented for future use
    'short_term',
];

/**
 * Data source types for Spotify widgets.
 * Options: 'top' (top played), 'saved' (liked songs), 'recent' (recently played)
 */
export const SPOTIFY_DATA_SOURCES: string[] = [
    'top',      // Top played tracks (uses time_range)
    'saved',    // Recently liked tracks
    'recent',   // Recently played tracks
];
