import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {IMG} from '../theme';

/** Grano de película animado (textura pre-generada, muy ligero de render) */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
  const f = useCurrentFrame();
  const x = Math.floor(random(`gx${f}`) * 512);
  const y = Math.floor(random(`gy${f}`) * 512);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(IMG.grain)})`,
        backgroundPosition: `${x}px ${y}px`,
        backgroundSize: '512px 512px',
        mixBlendMode: 'overlay',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.85}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 50%, transparent 40%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** Partículas suspendidas (polvo / energía). Determinísticas por seed. */
export const Particles: React.FC<{
  count?: number;
  color?: string;
  seed?: string;
  drift?: number; // px/frame vertical (negativo = sube)
  sway?: number;
  size?: [number, number];
  opacity?: number;
  area?: {x: number; y: number; w: number; h: number};
  streak?: number; // alargamiento vertical (energía)
}> = ({
  count = 60,
  color = '255,255,255',
  seed = 'p',
  drift = -0.6,
  sway = 14,
  size = [2, 7],
  opacity = 0.7,
  area = {x: 0, y: 0, w: 1080, h: 1920},
  streak = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const depth = 0.3 + r('d') * 0.7; // parallax
        const s = size[0] + (size[1] - size[0]) * r('s') * depth;
        const speed = drift * (0.4 + depth);
        let y = (r('y') * area.h + f * speed) % area.h;
        if (y < 0) y += area.h;
        const x = r('x') * area.w + Math.sin(f / (30 + r('w') * 40) + r('p') * 6.28) * sway * depth;
        const tw = 0.5 + 0.5 * Math.sin(f / (6 + r('t') * 10) + r('o') * 6.28);
        const blurBig = depth < 0.45; // partículas cercanas/lejanas desenfocadas (bokeh)
        const d = blurBig ? s * 3.2 : s;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: area.x + x - d / 2,
              top: area.y + y - (d * streak) / 2,
              width: d,
              height: d * streak,
              borderRadius: '50%',
              background: `radial-gradient(ellipse at center, rgba(${color},${blurBig ? 0.35 : 1}) 0%, rgba(${color},0) 70%)`,
              opacity: opacity * (0.35 + 0.65 * tw),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Rayos volumétricos desde arriba */
export const LightRays: React.FC<{color?: string; opacity?: number; seed?: string; originY?: number}> = ({
  color = '255,255,255',
  opacity = 0.5,
  seed = 'r',
  originY = -200,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity, pointerEvents: 'none', overflow: 'hidden'}}>
      {new Array(7).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const ang = -28 + i * 9 + Math.sin(f / (50 + r('a') * 40) + i) * 3;
        const w = 60 + r('w') * 160;
        const o = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(f / (25 + r('f') * 30) + r('p') * 6));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 540 - w / 2,
              top: originY,
              width: w,
              height: 2600,
              transformOrigin: '50% 0%',
              transform: `rotate(${ang}deg)`,
              background: `linear-gradient(180deg, rgba(${color},0.55) 0%, rgba(${color},0.12) 45%, rgba(${color},0) 80%)`,
              filter: 'blur(28px)',
              opacity: o,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Halo de luz / glow */
export const Glow: React.FC<{x: number; y: number; r: number; color: string; opacity?: number}> = ({
  x,
  y,
  r,
  color,
  opacity = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
      opacity,
      pointerEvents: 'none',
    }}
  />
);

/** Destello de exposición para cortes / impactos */
export const Flash: React.FC<{at: number; len?: number; color?: string; peak?: number}> = ({
  at,
  len = 10,
  color = '#fff',
  peak = 1,
}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < -2 || t > len) return null;
  const o = t < 0 ? (t + 2) / 2 : Math.pow(1 - t / len, 2.2);
  return <AbsoluteFill style={{background: color, opacity: o * peak, mixBlendMode: 'screen'}} />;
};

export const Bg: React.FC<{color?: string}> = ({color = '#050506'}) => <AbsoluteFill style={{background: color}} />;

export const FullImg: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', ...style}} />
);
