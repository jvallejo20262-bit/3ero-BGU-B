import React from 'react';
import {AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Flash} from '../components/Atmosphere';
import {EXPO_OUT, lerp} from '../components/anim';
import {ASPECT, C, FONT_BODY, FONT_DISPLAY, IMG} from '../theme';
import {BrandStage} from './BrandStage';
import {BEAT} from './timeline';

const LOGO_W = 470;

/** CIERRE (28–32 s): logo, mensaje para Ecuador y llamado a la acción */
export const ReelEnd: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = (d: number, damping = 12) => spring({frame: f - d, fps, config: {damping, mass: 0.6}});
  const logo = sp(2, 14);
  const wipe = lerp(f, [0, 14], [0, 1], EXPO_OUT);
  const ctaPulse = f > 40 ? 1 + 0.04 * Math.exp(-(f % BEAT) / 4) : 1;
  const prods = sp(12, 11);

  return (
    <AbsoluteFill>
      <BrandStage yellow={{x: 1000, y: 1700, r: lerp(f, [0, 16], [0, 520], EXPO_OUT)}} green={{x: 60, y: 260, r: lerp(f, [0, 16], [0, 360], EXPO_OUT)}} />
      {/* barrido de entrada */}
      <AbsoluteFill style={{background: '#0b0b0d', clipPath: `circle(${(1 - wipe) * 140}% at 50% 50%)`}} />

      <div style={{position: 'absolute', left: 540 - LOGO_W / 2, top: showText ? 250 : 520, width: LOGO_W, transform: `scale(${0.7 + 0.3 * logo})`, opacity: logo}}>
        <Img src={staticFile('img/logo-dark.png')} style={{width: LOGO_W, height: LOGO_W * ASPECT.logo}} />
      </div>

      {showText && (
        <>
          <div style={{position: 'absolute', top: 500, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_DISPLAY, color: '#0b0b0d'}}>
            <div style={{fontSize: 86, lineHeight: 1.02, transform: `translateY(${(1 - sp(14)) * 60}px)`, opacity: sp(14)}}>ECUADOR,</div>
            <div style={{fontSize: 86, lineHeight: 1.02, transform: `translateY(${(1 - sp(19)) * 60}px)`, opacity: sp(19)}}>
              ESTAMOS EN <span style={{color: C.pachaDeep}}>MOVIMIENTO.</span>
            </div>
            {/* franja con los colores de Ecuador */}
            <div style={{display: 'flex', justifyContent: 'center', marginTop: 22, opacity: sp(24)}}>
              <div style={{width: lerp(f, [24, 40], [0, 120], EXPO_OUT), height: 8, background: '#FFD100'}} />
              <div style={{width: lerp(f, [24, 40], [0, 60], EXPO_OUT), height: 8, background: '#0072CE'}} />
              <div style={{width: lerp(f, [24, 40], [0, 60], EXPO_OUT), height: 8, background: '#EF3340'}} />
            </div>
          </div>
        </>
      )}

      <div style={{position: 'absolute', left: 200, top: 1290 - 330 * ASPECT.pacha, width: 330, transform: `translateY(${(1 - prods) * 500}px)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.3))'}}>
        <Img src={staticFile(IMG.pacha)} style={{width: 330}} />
      </div>
      <div style={{position: 'absolute', left: 560, top: 1290 - 250 * ASPECT.kallpa, width: 250, transform: `translateY(${(1 - sp(16, 11)) * 500}px)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.3))'}}>
        <Img src={staticFile(IMG.kallpa)} style={{width: 250}} />
      </div>

      {showText && (
        <>
          <div style={{position: 'absolute', top: 1360, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${sp(30) * ctaPulse})`}}>
            <div style={{padding: '26px 56px', borderRadius: 999, background: '#0b0b0d', color: C.kallpaYellow, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 44, letterSpacing: '0.06em', boxShadow: '0 20px 50px rgba(0,0,0,0.25)'}}>
              ¡PIDE EL TUYO HOY!
            </div>
          </div>
          <div style={{position: 'absolute', top: 1510, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 500, fontSize: 26, letterSpacing: '0.45em', color: C.rivoGray, opacity: lerp(f, [44, 56], [0, 1])}}>
            BEYOND THE LIMIT.
          </div>
        </>
      )}
      <Flash at={0} len={10} peak={0.8} />
    </AbsoluteFill>
  );
};
