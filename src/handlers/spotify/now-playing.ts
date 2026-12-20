// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';
import {
  decode,
  ParsedUrlQuery,
} from 'querystring';
import { renderToString } from 'react-dom/server';

// Local Imports
import {
  convertTrackToMinimumData,
  getNowPlaying,
  getLastPlayed,
  getTracksAudioFeatures,
} from '../../services/spotify';
import {
  convertToImageResponse,
  getTheme,
} from '../../services/general';
import { ERROR_MESSAGE_500 } from '../../config';
import { Player } from '../../components/spotify/NowPlaying';

// Types
import {
  IAudioFeaturesResponse,
  IConvertedTrackObject,
} from '../../types/spotify';

/**
 * Shown when Spotify has neither a current nor a recent track for us.
 */
const NO_TRACK: IConvertedTrackObject = {
  image: null,
  artist: '',
  name: '',
  href: '#',
};

/**
 * Returns an image displaying my current playback state, with nice music bars.
 *
 * @param {VercelRequest} req Request for image.
 * @param {VercelResponse} res Response to request.
 */
export default async function (req: VercelRequest, res: VercelResponse) {
  try {
    // Get current playing item.
    const nowPlaying = await getNowPlaying();

    let { item } = nowPlaying;
    const {
      is_playing: isPlaying = false,
      progress_ms: progress = 0,
    } = nowPlaying;

    // Get last played if it's not playing.
    if (!item) {
      const response = await getLastPlayed();
      item = response.item;
    }

    // If the link was clicked, reroute them to the href.
    const params: ParsedUrlQuery = decode(req.url.split('?')[1]);

    if (params && typeof params.open !== 'undefined') {
      if (item && item.external_urls) {
        res.writeHead(302, {
          Location: item.external_urls.spotify,
        });
        return res.end();
      }
      return res.status(200).end();
    }

    // The music bars are colored based on the songs danceability, energy and happiness
    // And they move to the beat of the song :)
    let audioFeatures: IAudioFeaturesResponse | null = null;

    if (item && Object.keys(item).length) {
      audioFeatures = await getTracksAudioFeatures(item.id);
    }

    // Minimum data for the track. Having nothing to show is a normal state,
    // not an error: render the empty player rather than blowing up on null.
    const track: IConvertedTrackObject = item
      ? await convertTrackToMinimumData(item)
      : NO_TRACK;

    // Getting duration of the track.
    const duration: number = item ? item.duration_ms : 0;

    // Render before setting image headers: if it throws, the 500 must not go
    // out as a cacheable image.
    const text: string = renderToString(Player({
      audioFeatures,
      duration,
      isPlaying,
      progress,
      theme: getTheme(req),
      track,
    }));

    convertToImageResponse(res);
    return res.send(text);
  } catch (error) {
    console.error(error);
    return res.status(500).send(ERROR_MESSAGE_500);
  }
}
