// Packages
import React from 'react';

// Local Imports
import {
  TOP_PLAYED_CSS,
  TOP_PLAYED_LIST_TITLES,
} from './config';
import ConvertSVG from '../general/ConvertSVG';
import Text from '../general/Text';

// Types
import { IConvertedTrackObject } from '../../types/spotify';
import { Theme } from '../../types/general';

/**
 * Width of one list, margins included: three make an 800px card.
 */
const LIST_WIDTH = 800 / 3;

export interface ITopPlayedProps {
  theme?: Theme;
  trackLists: IConvertedTrackObject[][];
}

/**
 * Displays lists of tracks side by side, the card as wide as they need.
 * @param {IConvertedTrackObject[][]} trackLists List of lists of tracks to display.
 * @param {Theme} theme Palette, light by default.
 * @returns {React.JSX.Element} Rendered component.
 */
export const TopPlayed = ({
  theme,
  trackLists,
}: ITopPlayedProps): React.JSX.Element => {
  return (
    <ConvertSVG
      width={ `${Math.round(trackLists.length * LIST_WIDTH)}` }
      height="493"
      theme={ theme }>
      <div className="top-played-wrapper">
        {trackLists.map((list, term) => (
          <div
            key={term}
            className="top-played-container">
            <Text
              className="title"
              weight="bold"
              size="title"
              color="standard">
              { TOP_PLAYED_LIST_TITLES[term] }
            </Text>

            {list.map((track, trackIndex) => (
              <a
                key={`${term}-${trackIndex}`}
                className="track"
                href={track.href}>
                <img
                  className="cover"
                  src={track.image ?? null}
                  width="48"
                  height="48" />
                <div className="details">
                  <Text 
                    className="name"
                    weight="bold">
                    {`${track.name ?? ''} `.trim()}
                  </Text>

                  <Text
                    className="artist"
                    color="grey">
                    {track.artist}
                  </Text>  
                </div>
              </a>
            ))}
          </div>
        ))}
      </div>
      
      <style>
        { TOP_PLAYED_CSS }
      </style>
    </ConvertSVG>
  );
};
