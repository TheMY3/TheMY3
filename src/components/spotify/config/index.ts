// Types
import { IAudioFeaturesResponse } from '../../../types/spotify';

/**
 * Text fades in by colour: opacity and transform break cards on iPhones, see
 * ConvertSVG.
 */
const APPEAR_KEYFRAMES = `
@keyframes appear {
  from {
    color: transparent;
  }
}
`;

/**
 * Style for NowPlaying component.
 *
 * @param {IAudioFeaturesResponse | null} audioFeatures Drive the bars' tempo and colour; null gives the defaults.
 * @param {number} duration Duration of track in milliseconds.
 * @param {number} progress Current playback progress in milliseconds.
 * @returns {string} CSS for Component.
 */
export const NOW_PLAYING_CSS = (
  audioFeatures: IAudioFeaturesResponse | null,
  duration: number,
  progress: number,
) => (`
.now-playing-wrapper {
  display: flex;
  justify-content: center;
}

img:not([src]) {
  background: var(--cover-empty);
  border: 1px solid var(--progress-track);
  border-radius: 6px;
  content: url("data:image/gif;base64,R0lGODlhAQABAPAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==");
}

#track,
#artist,
#title {
  animation: appear 300ms ease-out backwards;
}

#track,
#artist {
  overflow: hidden;
  text-overflow: ellipsis;
  width: 170px;
  white-space: nowrap;
}

#title {
  animation-delay: 0ms;
  margin: .5rem;
  text-align: center;
}

#track {
  animation-delay: 400ms;
}

#artist {
  animation-delay: 500ms;
}

#cover {
  box-shadow: 0 1px 3px rgba(0,0,0,0.1), 0 3px 10px rgba(0,0,0,0.05);
}

#cover:not([src]) {
  box-shadow: none;
}

.bar-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 111px;
}

.bar-container.right {
  align-items: flex-start;
}

.bar-container.left {
  align-items: flex-end;
}

.bar {
  --offset: 0;

  animation: bars ${ audioFeatures ? (audioFeatures.tempo / 60) * 1 : 1 }s ease calc(var(--offset) * -.5s) infinite;
  background: rgba(${ audioFeatures ? audioFeatures.energy * 255 : 255 }, ${ audioFeatures ? audioFeatures.valence * 255 : 255 }, ${ audioFeatures ? audioFeatures.danceability * 255 : 255 }, .7);
  height: 10px;
  margin: 2px 0;
  width: 50px;
}

.progress-bar {
  border: 1px solid var(--progress-track);
  border-radius: 4px;
  height: 6px;
  margin: -1px;
  margin-top: 4px;
  overflow: hidden;
  width: 100%;
}

#progress {
  animation: progress ${duration}ms linear;
  animation-delay: -${progress}ms;
  background-color: var(--progress);
  height: 100%;
  width: 100%;
}

.paused { 
  animation-play-state: paused !important;
  background: var(--progress-track) !important;
}

${ APPEAR_KEYFRAMES }
@keyframes progress {
  from {
    width: 0;
  }
}

@keyframes bars {
  0% {
    width: 25%;
  }
  50% {
    width: 90%;
  }
  100% {
    width: 25%;
  }
}
`);

export const TOP_PLAYED_CSS = `
.top-played-wrapper {
  display: flex;
  justify-content: space-around;
}

a {
  color: inherit;
  cursor: pointer;
  text-decoration: none;
}

img:not([src]) {
  content: url("data:image/gif;base64,R0lGODlhAQABAPAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==");
  border-radius: 6px;
  background: var(--cover-empty);
  border: 1px solid var(--progress-track);
}

.track {
  display: flex;
  align-items: center;
  max-width: 250px;
  background: var(--card-bg);
  border-radius: .3rem;
  margin: 0rem .5rem 1rem;
  padding: .7rem;
  border: 1px solid var(--track-border);
}

.track .details {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-top: -4px;
  margin-left: 8px;
}

.name,
.artist,
.title {
  animation: appear 300ms ease-out backwards;
}

.title {
  animation-delay: 0ms;
  text-align: center;
  margin: .5rem .5rem 1rem;
}

.name,
.artist {
  width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.name {
  animation-delay: 400ms;
}

.artist {
  animation-delay: 500ms;
}

.cover {
  box-shadow: 0 1px 3px rgba(0,0,0,0.1), 0 3px 10px rgba(0,0,0,0.05);
}

.cover:not([src]) {
  box-shadow: none;
}

${ APPEAR_KEYFRAMES }
`;

/**
 * Titles for TopPlayed lists.
 */
export const TOP_PLAYED_LIST_TITLES = [
  'this month favorites',  // Top played tracks (last ~4 weeks)
  'recently liked',        // Recently added to liked songs
  'recently played',       // Recently played tracks
  // 'yearly favorites',   // Medium-term top played - commented for future use
];
