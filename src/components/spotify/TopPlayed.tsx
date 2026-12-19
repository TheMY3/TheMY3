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

export interface ITopPlayedProps {
  theme?: Theme;
  trackLists: IConvertedTrackObject[][];
}

/**
 * Displays three lists of tracks.
 *
 * @param {IConvertedTrackObject[][]} trackLists List of lists of tracks to display.
 * @param {Theme} theme Palette, light by default.
 * @returns {React.FC} Functional React component.
 */
export const TopPlayed: React.FC<ITopPlayedProps> = ({
  theme,
  trackLists,
}: ITopPlayedProps) => {
  return (
    <ConvertSVG
      width="800"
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
