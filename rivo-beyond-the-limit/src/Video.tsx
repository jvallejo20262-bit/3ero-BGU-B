import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Grain} from './components/Atmosphere';
import {Scene1Beginning} from './scenes/Scene1Beginning';
import {Scene2Process} from './scenes/Scene2Process';
import {Scene3Pacha} from './scenes/Scene3Pacha';
import {Scene4Kallpa} from './scenes/Scene4Kallpa';
import {Scene5Hero} from './scenes/Scene5Hero';
import {Scene6Brand} from './scenes/Scene6Brand';
import {SCENES} from './timeline';

export type VideoProps = {showText: boolean};

export const BeyondTheLimit: React.FC<VideoProps> = ({showText}) => {
  const scenes = [
    [SCENES.beginning, Scene1Beginning],
    [SCENES.process, Scene2Process],
    [SCENES.pacha, Scene3Pacha],
    [SCENES.kallpa, Scene4Kallpa],
    [SCENES.hero, Scene5Hero],
    [SCENES.brand, Scene6Brand],
  ] as const;
  return (
    <AbsoluteFill style={{background: '#050506'}}>
      {scenes.map(([s, Comp], i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur} name={Comp.name}>
          <Comp showText={showText} />
        </Sequence>
      ))}
      <Grain opacity={0.1} />
      <Audio src={staticFile('audio/soundtrack.wav')} />
    </AbsoluteFill>
  );
};
