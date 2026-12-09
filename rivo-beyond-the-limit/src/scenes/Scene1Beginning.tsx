import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, SOFT, lerp} from '../components/anim';
import {MaskReveal, Display} from '../components/Type';
import {IMG} from '../theme';

/** ESCENA 1 — THE BEGINNING (0–4 s): negro total, una luz revela la silueta del atleta. */
export const Scene1Beginning: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();

  // push-in lento
  const scale = lerp(f, [0, 120], [2.55, 2.9], SOFT);
  const w = 470 * scale;
  const h = 500 * scale;
  // la figura está en x≈230, y≈170 del recorte: la ubicamos en el tercio superior
  const left = 540 - 232 * scale;
  const top = 760 - 160 * scale;

  // haz de luz que recorre la silueta (revela parcialmente)
  const beamX = lerp(f, [6, 110], [150, 640], IN_OUT);
  const beamY = lerp(f, [6, 110], [520, 760], IN_OUT);
  const beamR = lerp(f, [6, 50], [60, 520], EXPO_OUT);
  const exposure = lerp(f, [8, 70], [0, 0.85], SOFT);
  const exitBlow = lerp(f, [110, 120], [1, 2.6]);

  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill
        style={{
          WebkitMaskImage: `radial-gradient(ellipse ${beamR * 0.8}px ${beamR * 1.25}px at ${beamX}px ${beamY}px, #000 0%, rgba(0,0,0,0.55) 45%, transparent 100%)`,
          maskImage: `radial-gradient(ellipse ${beamR * 0.8}px ${beamR * 1.25}px at ${beamX}px ${beamY}px, #000 0%, rgba(0,0,0,0.55) 45%, transparent 100%)`,
        }}
      >
        <Img
          src={staticFile(IMG.athleteClose)}
          style={{
            position: 'absolute',
            left,
            top,
            width: w,
            height: h,
            filter: `brightness(${exposure * exitBlow}) contrast(1.25) saturate(0.85)`,
          }}
        />
      </AbsoluteFill>
      {/* polvo en el haz de luz */}
      <AbsoluteFill
        style={{
          WebkitMaskImage: `radial-gradient(circle ${beamR}px at ${beamX}px ${beamY}px, #000 0%, transparent 100%)`,
          maskImage: `radial-gradient(circle ${beamR}px at ${beamX}px ${beamY}px, #000 0%, transparent 100%)`,
        }}
      >
        <Particles seed="dust1" count={70} color="255,214,160" drift={-0.35} size={[2, 5]} opacity={0.8} />
      </AbsoluteFill>
      <Vignette strength={0.95} />

      {showText && (
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330}}>
          <MaskReveal start={34} end={114}>
            <Display size={118}>Every limit</Display>
          </MaskReveal>
          <MaskReveal start={42} end={116}>
            <Display size={118}>begins in</Display>
          </MaskReveal>
          <MaskReveal start={50} end={118}>
            <Display size={118} color="#D0D76D">
              your mind.
            </Display>
          </MaskReveal>
        </AbsoluteFill>
      )}
      {/* línea de luz que anticipa el corte */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: lerp(f, [100, 112, 120], [0, 1, 0])}}>
        <div style={{width: lerp(f, [100, 118], [0, 1080], EXPO_OUT), height: 2, background: '#fff', boxShadow: '0 0 40px 8px rgba(255,255,255,0.7)'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
