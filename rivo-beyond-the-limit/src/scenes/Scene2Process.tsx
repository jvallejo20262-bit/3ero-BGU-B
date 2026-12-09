import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Flash, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, lerp} from '../components/anim';
import {Display} from '../components/Type';
import {TRAINING_FOOTAGE} from '../config';
import {C, FONT_BODY, IMG} from '../theme';

const SRC_W = 1086;
const SRC_H = 510;

type Cut = {word: string; bandH: number; fx: number; fy: number; zoom: number; driftX: number; accent: string; outline?: boolean};

// Encuadres del póster oficial de RIVO (sustituibles por clips reales en src/config.ts)
const CUTS: Cut[] = [
  {word: 'DISCIPLINE', bandH: 780, fx: 400, fy: 210, zoom: 1.05, driftX: -40, accent: C.white},
  {word: 'PREPARATION', bandH: 1060, fx: 395, fy: 300, zoom: 1.15, driftX: 30, accent: C.pachaGreen, outline: true},
  {word: 'CONSISTENCY', bandH: 700, fx: 760, fy: 120, zoom: 1.1, driftX: -50, accent: C.kallpaYellow},
  {word: 'SMART DECISIONS', bandH: 960, fx: 520, fy: 200, zoom: 1.1, driftX: 40, accent: C.white},
];
const CUT_LEN = 37.5;

const CutView: React.FC<{cut: Cut; index: number; len: number; showText: boolean; last: boolean}> = ({cut, index, len, showText, last}) => {
  const f = useCurrentFrame();
  const open = lerp(f, [0, 9], [0.35, 1], EXPO_OUT);
  const collapse = last ? lerp(f, [len - 12, len], [1, 0.004], IN_OUT) : 1;
  const H = cut.bandH * open * collapse;

  const base = Math.max(1080 / SRC_W, cut.bandH / SRC_H);
  const sc = base * lerp(f, [0, len], [cut.zoom, cut.zoom * 1.1]);
  const w = SRC_W * sc;
  const h = SRC_H * sc;
  const drift = lerp(f, [0, len], [0, cut.driftX]);
  let left = 540 - cut.fx * sc + drift;
  let top = H / 2 - cut.fy * sc;
  left = Math.min(0, Math.max(1080 - w, left));
  top = Math.min(0, Math.max(H - h, top));
  // micro-shake de cámara en mano
  const sx = (random(`sx${index}-${f}`) - 0.5) * 3;
  const sy = (random(`sy${index}-${f}`) - 0.5) * 3;

  const footage = TRAINING_FOOTAGE[index];
  const wordY = 960 - cut.bandH / 2 - 40;
  const wordIn = lerp(f, [2, 14], [60, 0], EXPO_OUT);
  const wordOp = lerp(f, [2, 10], [0, 1]) * (last ? lerp(f, [len - 10, len - 2], [1, 0]) : 1);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 960 - H / 2,
          width: 1080,
          height: H,
          overflow: 'hidden',
          transform: `translate(${sx}px, ${sy}px)`,
        }}
      >
        {footage ? (
          <OffthreadVideo src={staticFile(footage)} muted style={{width: 1080, height: H, objectFit: 'cover'}} />
        ) : (
          <Img
            src={staticFile(IMG.athleteWide)}
            style={{position: 'absolute', left, top, width: w, height: h, filter: 'contrast(1.15) saturate(1.05)'}}
          />
        )}
        {/* líneas de velocidad */}
        {new Array(6).fill(0).map((_, i) => {
          const r = (k: string) => random(`sl${index}-${i}-${k}`);
          const x = ((r('x') * 1600 + f * (40 + r('v') * 60)) % 1800) - 400;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: r('y') * H,
                left: x,
                width: 200 + r('w') * 300,
                height: 1.5,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)',
              }}
            />
          );
        })}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.45), transparent 30%, transparent 70%, rgba(0,0,0,0.55))'}} />
      </div>
      {/* filo del encuadre */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 960 - H / 2, height: 1, background: 'rgba(255,255,255,0.25)'}} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 960 + H / 2, height: 1, background: 'rgba(255,255,255,0.25)'}} />

      {showText && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: wordY - 170,
              height: 170,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              transform: `translateY(${wordIn}px)`,
              opacity: wordOp,
            }}
          >
            <Display
              size={cut.word.length > 12 ? 118 : 150}
              color={cut.outline ? 'transparent' : cut.accent}
              style={cut.outline ? {WebkitTextStroke: `2.5px ${cut.accent}`} : undefined}
            >
              {cut.word}
            </Display>
          </div>
          <div
            style={{
              position: 'absolute',
              top: 960 + cut.bandH / 2 + 34,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: FONT_BODY,
              fontWeight: 500,
              fontSize: 24,
              letterSpacing: '0.5em',
              color: 'rgba(244,244,240,0.75)',
              opacity: wordOp,
            }}
          >
            0{index + 1} / 04
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/** ESCENA 2 — THE PROCESS (4–9 s): cortes dinámicos del proceso de entrenamiento. */
export const Scene2Process: React.FC<{showText: boolean}> = ({showText}) => {
  return (
    <AbsoluteFill>
      <Bg />
      <Particles seed="proc" count={40} color="255,255,255" drift={-1.2} size={[1.5, 4]} opacity={0.35} />
      {CUTS.map((cut, i) => {
        const from = Math.round(i * CUT_LEN);
        const len = Math.round((i + 1) * CUT_LEN) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={len} layout="none">
            <CutView cut={cut} index={i} len={len} showText={showText} last={i === CUTS.length - 1} />
          </Sequence>
        );
      })}
      {CUTS.map((_, i) => (
        <Flash key={i} at={Math.round(i * CUT_LEN)} len={8} peak={i === 0 ? 0.9 : 0.35} />
      ))}
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};
