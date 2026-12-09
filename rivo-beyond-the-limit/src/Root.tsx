import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import {BeyondTheLimit} from './Video';
import {DURATION, FPS, HEIGHT, WIDTH} from './timeline';

// Espera a que las tipografías estén cargadas antes de renderizar cualquier frame
const fontHandle = delayRender('Cargando tipografías');
Promise.all([
  document.fonts.load('400 100px Anton'),
  document.fonts.load('300 40px Montserrat'),
  document.fonts.load('500 40px Montserrat'),
  document.fonts.load('700 40px Montserrat'),
]).then(() => continueRender(fontHandle));

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="RivoBeyondTheLimit"
      component={BeyondTheLimit}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{showText: true}}
    />
    {/* Versión sin textos promocionales, para futuras adaptaciones */}
    <Composition
      id="RivoBeyondTheLimitClean"
      component={BeyondTheLimit}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{showText: false}}
    />
  </>
);
