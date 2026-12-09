import React from 'react';
import {Pose, Solved, V, add, deg, mul, solve, sub, v} from './rig';

/** Cadena de cápsulas (segmentos con radios variables) → paths SVG unidos */
const chain = (pts: V[], r: number[]): string => {
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    d += `M${p.x - r[i]},${p.y}a${r[i]},${r[i]} 0 1,0 ${r[i] * 2},0a${r[i]},${r[i]} 0 1,0 ${-r[i] * 2},0`;
    if (i < pts.length - 1) {
      const q = pts[i + 1];
      const dir = sub(q, p);
      const l = Math.hypot(dir.x, dir.y) || 1;
      const n = v(-dir.y / l, dir.x / l);
      const a1 = add(p, mul(n, r[i]));
      const a2 = add(q, mul(n, r[i + 1]));
      const b2 = add(q, mul(n, -r[i + 1]));
      const b1 = add(p, mul(n, -r[i]));
      d += `M${a1.x},${a1.y}L${a2.x},${a2.y}L${b2.x},${b2.y}L${b1.x},${b1.y}Z`;
    }
  }
  return d;
};

const along = (a: V, b: V, t: number, off: number) => {
  const d = sub(b, a);
  const l = Math.hypot(d.x, d.y) || 1;
  const back = v(-d.y / l, d.x / l); // perpendicular "hacia atrás" para segmentos que bajan
  return add(add(a, mul(d, t)), mul(back, off));
};

const legPath = (s: Solved, i: 0 | 1) => {
  const hip = s.hip;
  const knee = s.knee[i];
  const ankle = s.ankle[i];
  const thigh = chain([hip, along(hip, knee, 0.45, 1.2), knee], [10, 8.4, 5.8]);
  const shin = chain([knee, along(knee, ankle, 0.3, 2), along(knee, ankle, 0.72, 0.6), ankle], [5.6, 6.4, 4.4, 3.6]);
  const a = deg(s.foot[i]);
  const dir = v(Math.cos(a), Math.sin(a));
  const down = v(-Math.sin(a), Math.cos(a));
  const heel = add(add(ankle, mul(dir, -4)), mul(down, 3.6));
  const mid = add(add(ankle, mul(dir, 6)), mul(down, 4.2));
  const toe = add(add(ankle, mul(dir, 16)), mul(down, 4.4));
  const shoe = chain([heel, mid, toe], [4.6, 4.4, 3.4]);
  return thigh + shin + shoe;
};

const armPath = (s: Solved, i: 0 | 1) => {
  const sh = s.shoulder;
  const el = s.elbow[i];
  const ha = s.hand[i];
  return (
    chain([sh, along(sh, el, 0.35, -0.6), el], [6.2, 5.6, 4.2]) +
    chain([el, along(el, ha, 0.3, 0.4), ha], [4.2, 4.6, 3.1]) +
    chain([ha, add(ha, mul(sub(ha, el), 0.16))], [3.6, 4.1])
  );
};

const bodyPath = (s: Solved, helmet: boolean) => {
  const up = v(Math.sin(deg(s.lean)), -Math.cos(deg(s.lean)));
  const fw = v(Math.cos(deg(s.lean)), Math.sin(deg(s.lean)));
  const at = (t: number, f: number) => add(add(s.hip, mul(up, 54 * t)), mul(fw, f));
  const torso = chain([at(0, -2.5), at(0.32, 0.5), at(0.66, 2.8), at(0.92, 0.6)], [11.6, 10.2, 12.4, 10]);
  const neck = chain([at(0.95, 1), s.neckTop], [5.4, 4.8]);
  const hr = s.lean + s.head - 10;
  const head = ellipse(s.headC, 9.6, 11.2, hr);
  const face = chain([add(s.headC, rot(v(5, 3), hr)), add(s.headC, rot(v(7.5, 7), hr))], [5, 3.2]);
  const hel = helmet ? ellipse(add(s.headC, rot(v(-3, -3), hr)), 15.5, 9.5, hr - 14) : '';
  return torso + neck + head + face + hel;
};

const rot = (p: V, a: number) => {
  const r = deg(a);
  return v(p.x * Math.cos(r) - p.y * Math.sin(r), p.x * Math.sin(r) + p.y * Math.cos(r));
};
const ellipse = (c: V, rx: number, ry: number, a: number) => {
  const p1 = add(c, rot(v(0, -ry), a));
  const p2 = add(c, rot(v(0, ry), a));
  return `M${p1.x},${p1.y}A${rx},${ry} ${a} 1,0 ${p2.x},${p2.y}A${rx},${ry} ${a} 1,0 ${p1.x},${p1.y}Z`;
};

/** Cada sub-forma en su propio <path> (evita huecos por superposición) */
const Shapes: React.FC<{d: string; fill: string; transform?: string}> = ({d, fill, transform}) => (
  <g fill={fill} transform={transform}>
    {d
      .split('M')
      .filter(Boolean)
      .map((sp, i) => (
        <path key={i} d={'M' + sp} />
      ))}
  </g>
);

export type AthleteProps = {
  pose: Pose;
  x: number; // posición en pantalla del origen (piso bajo la cadera)
  y: number;
  scale: number; // px por unidad
  fill?: string;
  nearFill?: string;
  farFill?: string;
  rim?: string; // color de la luz de borde principal
  rimDir?: V; // dirección de la luz (px en pantalla)
  rim2?: string; // contraluz secundario, lado opuesto
  trail?: Pose[]; // poses anteriores (estela de movimiento)
  trailColor?: string;
  trailOpacity?: number;
  helmet?: boolean;
  between?: React.ReactNode; // se dibuja entre las extremidades lejanas y el cuerpo (ej. bicicleta)
  front?: React.ReactNode; // se dibuja delante de todo (ej. disco de la barra)
};

export const Athlete: React.FC<AthleteProps> = ({
  pose,
  x,
  y,
  scale,
  fill = '#07080a',
  nearFill = '#0c0d10',
  farFill = '#030304',
  rim = '#ffe2a8',
  rimDir = v(3, -1.5),
  rim2,
  trail = [],
  trailColor = '#ffdca0',
  trailOpacity = 0.12,
  helmet = false,
  between,
  front,
}) => {
  const s = solve(pose);
  const ro = v(rimDir.x / scale, rimDir.y / scale);
  const ro2 = v((-rimDir.x * 0.7) / scale, (-rimDir.y * 0.3) / scale);
  const far = armPath(s, 0) + legPath(s, 0);
  const body = bodyPath(s, helmet);
  const near = legPath(s, 1) + armPath(s, 1);
  const all = far + body + near;
  const blurId = `trailBlur-${Math.round(scale * 100)}`;
  // Siluetas a contraluz: la luz de borde solo aparece en el contorno exterior.
  // Las extremidades cercanas reciben un poco de luz de relleno para separarlas del torso.
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={4 / scale} />
        </filter>
      </defs>
      <g transform={`translate(${x},${y}) scale(${scale})`}>
        {trail.map((tp, i) => {
          const ts = solve(tp);
          return (
            <g key={i} opacity={trailOpacity * (1 - i / (trail.length + 1))} filter={`url(#${blurId})`}>
              <Shapes d={legPath(ts, 0) + legPath(ts, 1) + armPath(ts, 0) + armPath(ts, 1) + bodyPath(ts, helmet)} fill={trailColor} />
            </g>
          );
        })}
        {rim2 && <Shapes d={all} fill={rim2} transform={`translate(${ro2.x},${ro2.y})`} />}
        <Shapes d={all} fill={rim} transform={`translate(${ro.x},${ro.y})`} />
        <Shapes d={far} fill={farFill} />
        {between}
        <Shapes d={body} fill={fill} />
        <Shapes d={near} fill={nearFill} />
        {front}
      </g>
    </svg>
  );
};
