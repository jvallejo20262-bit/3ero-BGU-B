import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Bg, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, POWER_IN, SOFT, lerp} from '../components/anim';
import {Display, MaskReveal} from '../components/Type';
import {Athlete} from '../athlete/Athlete';
import {DustPuffs} from '../athlete/Backdrops';
import {startPose} from '../athlete/motions';

const GROUND = 1180;

/**
 * ESCENA 1 — THE BEGINNING (0–4 s)
 * Negro total. El atleta respira en posición de salida; una luz lateral lo revela.
 * En el último segundo explota hacia adelante (enlaza con el corte de la escena 2).
 */
export const Scene1Beginning: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();
  const t = f / 30;

  const breath = t * 0.55; // respiración lenta y tensa
  const go = lerp(f, [96, 116], [0, 1], POWER_IN);
  const pose = startPose(breath, go);
  const prev = [startPose(breath - 0.02, lerp(f - 1.5, [96, 116], [0, 1], POWER_IN)), startPose(breath - 0.04, lerp(f - 3, [96, 116], [0, 1], POWER_IN))];

  // la luz se enciende y crece; el borde del atleta pasa de invisible a brillante
  const light = lerp(f, [8, 70], [0, 1], SOFT);
  const rimA = Math.min(1, light * 1.3);
  const scale = lerp(f, [0, 96], [6.2, 6.8], SOFT) * lerp(f, [96, 120], [1, 1.25], POWER_IN);
  const ox = lerp(f, [0, 96], [500, 520], SOFT) + lerp(f, [96, 120], [0, 160], POWER_IN);
  const shake = f > 98 ? (random(`s1${f}`) - 0.5) * 8 * lerp(f, [98, 120], [1, 0.3]) : 0;

  // haz de luz que barre desde la derecha
  const beamX = lerp(f, [6, 110], [900, 560], IN_OUT);
  const beamR = lerp(f, [6, 60], [80, 700], EXPO_OUT);
  const dustAge = (f - 100) / 30;

  return (
    <AbsoluteFill>
      <Bg />
      {/* luz que cae sobre la pista */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${beamR}px ${beamR * 0.55}px at ${beamX}px ${GROUND - 40}px, rgba(255,214,160,${0.34 * light}) 0%, transparent 70%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: GROUND,
          height: 2,
          background: `linear-gradient(90deg, transparent 5%, rgba(255,220,170,${0.5 * light}) ${(beamX / 1080) * 100}%, transparent 95%)`,
        }}
      />
      {/* contraluz cálido detrás del atleta */}
      <div
        style={{
          position: 'absolute',
          left: ox - 520,
          top: GROUND - 700,
          width: 1040,
          height: 900,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(255,190,120,0.30) 0%, rgba(255,150,80,0.08) 45%, transparent 70%)',
          opacity: light,
        }}
      />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px)`}}>
        {/* tacos de salida */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: lerp(f, [100, 116], [1, 0])}}>
          <g transform={`translate(${500},${GROUND}) scale(${6.5})`}>
            <path d="M-44,0 L-30,-14 L-26,-14 L-26,0 Z" fill="#0d0d10" stroke={`rgba(255,220,170,${0.4 * light})`} strokeWidth={0.4} />
            <path d="M-12,0 L1,-16 L5,-16 L5,0 Z" fill="#0d0d10" stroke={`rgba(255,220,170,${0.4 * light})`} strokeWidth={0.4} />
          </g>
        </svg>
        <Athlete
          pose={pose}
          x={ox}
          y={GROUND}
          scale={scale}
          rim={`rgba(255,226,170,${rimA})`}
          rim2={`rgba(255,180,110,${0.35 * rimA})`}
          rimDir={{x: 5, y: -4}}
          trail={go > 0.05 ? prev : []}
          trailOpacity={0.09}
        />
        {dustAge > 0 && (
          <DustPuffs
            events={[
              {x: 500 - 36 * 6.5, y: GROUND - 4, age: dustAge, seed: 'blk1'},
              {x: 500 - 4 * 6.5, y: GROUND - 4, age: dustAge - 0.1, seed: 'blk2'},
            ]}
            color="#ffd9a6"
            scale={1.6}
          />
        )}
      </div>
      <AbsoluteFill
        style={{
          WebkitMaskImage: `radial-gradient(circle ${beamR}px at ${beamX}px ${GROUND - 300}px, #000 0%, transparent 100%)`,
          maskImage: `radial-gradient(circle ${beamR}px at ${beamX}px ${GROUND - 300}px, #000 0%, transparent 100%)`,
        }}
      >
        <Particles seed="dust1" count={70} color="255,214,160" drift={-0.35} size={[2, 5]} opacity={0.8 * light} />
      </AbsoluteFill>
      <Vignette strength={0.95} />

      {showText && (
        <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 1330}}>
          <MaskReveal start={34} end={96}>
            <Display size={112}>Every limit</Display>
          </MaskReveal>
          <MaskReveal start={42} end={98}>
            <Display size={112}>begins in</Display>
          </MaskReveal>
          <MaskReveal start={50} end={100}>
            <Display size={112} color="#D0D76D">
              your mind.
            </Display>
          </MaskReveal>
        </AbsoluteFill>
      )}
      {/* línea de luz que anticipa el corte */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: lerp(f, [108, 116, 120], [0, 1, 0])}}>
        <div style={{width: lerp(f, [108, 119], [0, 1080], EXPO_OUT), height: 2, background: '#fff', boxShadow: '0 0 40px 8px rgba(255,255,255,0.7)'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
