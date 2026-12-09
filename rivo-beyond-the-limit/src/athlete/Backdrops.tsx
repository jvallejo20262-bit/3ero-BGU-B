import React from 'react';
import {AbsoluteFill, random} from 'remotion';

/** Cielo con degradado y sol (contraluz) */
export const Sky: React.FC<{stops: [string, number][]; sunX: number; sunY: number; sun: string; sunR?: number; sunPower?: number}> = ({
  stops,
  sunX,
  sunY,
  sun,
  sunR = 520,
  sunPower = 1,
}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${stops.map(([c, p]) => `${c} ${p}%`).join(',')})`}} />
    <div
      style={{
        position: 'absolute',
        left: sunX - sunR,
        top: sunY - sunR,
        width: sunR * 2,
        height: sunR * 2,
        borderRadius: '50%',
        opacity: sunPower,
        background: `radial-gradient(circle, #fffbe8 0%, #fff3c4 6%, ${sun} 18%, ${sun}55 42%, transparent 70%)`,
      }}
    />
  </AbsoluteFill>
);

/** Cordillera andina procedimental (capas con paralaje) */
const ridgeY = (x: number, seed: number, amp: number) => {
  let y = 0;
  const fs = [0.0021, 0.0047, 0.011, 0.023];
  const as = [1, 0.55, 0.22, 0.08];
  for (let i = 0; i < fs.length; i++) {
    const ph = random(`rg${seed}-${i}`) * 100;
    y += as[i] * (1 - Math.abs(Math.sin(x * fs[i] + ph)));
  }
  return -y * amp;
};

export const Ridges: React.FC<{horizon: number; scroll: number; layers: {color: string; amp: number; par: number; lift: number}[]}> = ({
  horizon,
  scroll,
  layers,
}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {layers.map((L, li) => {
      let d = `M0,1920L0,${horizon}`;
      for (let x = 0; x <= 1080; x += 12) {
        d += `L${x},${horizon - L.lift + ridgeY(x + scroll * L.par, li + 1, L.amp)}`;
      }
      d += 'L1080,1920Z';
      return <path key={li} d={d} fill={L.color} />;
    })}
  </svg>
);

/** Piso con textura que se desplaza (sincronizado con la pisada) */
export const Ground: React.FC<{y: number; scroll: number; color: string; glint: string; seed?: string}> = ({y, scroll, color, glint, seed = 'g'}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id={`gr-${seed}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={glint} stopOpacity={0.55} />
        <stop offset="0.02" stopColor={color} stopOpacity={1} />
        <stop offset="1" stopColor="#000" stopOpacity={1} />
      </linearGradient>
    </defs>
    <rect x={0} y={y} width={1080} height={1920 - y} fill={`url(#gr-${seed})`} />
    {new Array(40).fill(0).map((_, i) => {
      const r = (k: string) => random(`${seed}-${i}-${k}`);
      const depth = r('d'); // 0 = horizonte, 1 = cerca
      const yy = y + 6 + depth * depth * (1920 - y);
      const sp = 0.4 + depth * 1.8;
      const w = 8 + depth * 90;
      let x = (r('x') * 1400 - scroll * sp) % 1400;
      if (x < 0) x += 1400;
      return <rect key={i} x={x - 160} y={yy} width={w} height={1 + depth * 3} rx={1} fill={glint} opacity={0.08 + depth * 0.18} />;
    })}
  </svg>
);

/** Polvo levantado en cada pisada */
export const DustPuffs: React.FC<{events: {x: number; y: number; age: number; seed: string}[]; color: string; scale?: number}> = ({
  events,
  color,
  scale = 1,
}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'blur(5px)'}}>
    {events.map((e, ei) =>
      new Array(9).fill(0).map((_, i) => {
        const r = (k: string) => random(`${e.seed}-${i}-${k}`);
        const life = 0.9 + r('l') * 0.6;
        const t = e.age / life;
        if (t < 0 || t > 1) return null;
        const px = e.x + (-30 - r('vx') * 120) * t * scale;
        const py = e.y - (10 + r('vy') * 70) * Math.sqrt(t) * scale;
        const rad = (6 + r('s') * 16) * (0.4 + t) * scale;
        return <circle key={`${ei}-${i}`} cx={px} cy={py} r={rad} fill={color} opacity={(1 - t) * 0.28} />;
      }),
    )}
  </svg>
);
