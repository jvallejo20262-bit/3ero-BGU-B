import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Flash} from '../components/Atmosphere';
import {EXPO_OUT, POWER_IN, lerp} from '../components/anim';
import {ASPECT, C, FONT_DISPLAY, IMG} from '../theme';
import {BrandStage} from './BrandStage';
import {MOMENTS} from './timeline';

const MONTAGE = 9; // frames por clip en el montaje rápido

/** GANCHO (0–3 s): montaje relámpago "TU DÍA NO PARA." → productos: "RIVO TAMPOCO." */
export const ReelHook: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const word = (start: number) => spring({frame: f - start, fps, config: {damping: 11, mass: 0.5}});
  const dropP = spring({frame: f - 47, fps, config: {damping: 10, mass: 0.8}});
  const dropK = spring({frame: f - 52, fps, config: {damping: 10, mass: 0.8}});
  const tag = word(58);
  const zoomOut = lerp(f, [80, 90], [1, 2.4], POWER_IN);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* 1) montaje relámpago de todo el día */}
      {MOMENTS.map((m, i) => (
        <Sequence key={i} from={i * MONTAGE} durationInFrames={MONTAGE} layout="none">
          <AbsoluteFill style={{transform: `scale(${1.25 - (lerp(f - i * MONTAGE, [0, MONTAGE], [0, 0.12]))})`, filter: 'contrast(1.12) saturate(1.15) brightness(0.75)'}}>
            <OffthreadVideo src={staticFile(m.clip)} muted startFrom={30} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
          </AbsoluteFill>
        </Sequence>
      ))}
      {showText && f < 45 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: FONT_DISPLAY, fontSize: 250, lineHeight: 0.95, color: C.white, textAlign: 'center', textShadow: '0 10px 60px rgba(0,0,0,0.5)'}}>
            <div style={{transform: `scale(${1.6 - 0.6 * word(0)})`, opacity: Math.min(1, word(0) * 2)}}>TU DÍA</div>
            <div style={{transform: `scale(${1.6 - 0.6 * word(20)})`, opacity: Math.min(1, word(20) * 2), color: C.kallpaYellow}}>NO PARA.</div>
          </div>
        </AbsoluteFill>
      )}

      {/* 2) los productos caen al escenario de marca */}
      {f >= 45 && (
        <AbsoluteFill style={{transform: `scale(${zoomOut})`, transformOrigin: '50% 58%'}}>
          <BrandStage yellow={{x: 860, y: 1250, r: lerp(f, [45, 60], [0, 620], EXPO_OUT)}} green={{x: 180, y: 700, r: lerp(f, [45, 58], [0, 520], EXPO_OUT)}} />
          <div style={{position: 'absolute', left: 90, top: 1460 - 420 * ASPECT.pacha, width: 420, transform: `translateY(${(1 - dropP) * -1400}px) rotate(${(1 - dropP) * -14}deg)`, filter: 'drop-shadow(0 40px 40px rgba(0,0,0,0.35))'}}>
            <Img src={staticFile(IMG.pacha)} style={{width: 420}} />
          </div>
          <div style={{position: 'absolute', left: 560, top: 1460 - 330 * ASPECT.kallpa, width: 330, transform: `translateY(${(1 - dropK) * -1500}px) rotate(${(1 - dropK) * 12}deg)`, filter: 'drop-shadow(0 40px 40px rgba(0,0,0,0.35))'}}>
            <Img src={staticFile(IMG.kallpa)} style={{width: 330}} />
          </div>
          {showText && (
            <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_DISPLAY, fontSize: 190, lineHeight: 0.95, color: '#0b0b0d', transform: `scale(${1.5 - 0.5 * tag})`, opacity: Math.min(1, tag * 2)}}>
              RIVO
              <br />
              TAMPOCO.
            </div>
          )}
        </AbsoluteFill>
      )}
      {[0, 9, 18, 27, 36].map((a) => (
        <Flash key={a} at={a} len={4} peak={0.35} />
      ))}
      <Flash at={45} len={8} peak={0.9} />
      <Flash at={88} len={6} peak={1} />
    </AbsoluteFill>
  );
};
