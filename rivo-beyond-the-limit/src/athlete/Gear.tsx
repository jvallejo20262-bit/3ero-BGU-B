import React from 'react';
import {BIKE} from './motions';
import {V} from './rig';

/** Bicicleta de ruta en silueta (unidades del esqueleto) */
export const BikeSilhouette: React.FC<{crank: number; wheelTurns: number; color?: string; rim?: string}> = ({
  crank,
  wheelTurns,
  color = '#07080a',
  rim = '#ffe2a8',
}) => {
  const line = (a: V, b: V, w: number, c = color) => <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const wheel = (c: V, key: string) => (
    <g key={key}>
      <circle cx={c.x} cy={c.y} r={BIKE.wheelR} fill="none" stroke={rim} strokeWidth={4.6} transform="translate(0.8,-0.6)" opacity={0.85} />
      <circle cx={c.x} cy={c.y} r={BIKE.wheelR} fill="none" stroke={color} strokeWidth={4.2} />
      <circle cx={c.x} cy={c.y} r={BIKE.wheelR - 4} fill="none" stroke={color} strokeWidth={2.4} />
      {new Array(12).fill(0).map((_, i) => {
        const a = wheelTurns * 2 * Math.PI + (i * Math.PI) / 6;
        return <line key={i} x1={c.x} y1={c.y} x2={c.x + Math.cos(a) * (BIKE.wheelR - 4)} y2={c.y + Math.sin(a) * (BIKE.wheelR - 4)} stroke={color} strokeWidth={0.5} opacity={0.8} />;
      })}
      <circle cx={c.x} cy={c.y} r={2.6} fill={color} />
    </g>
  );
  const pedal = (a: number) => ({x: BIKE.bb.x + Math.cos(a) * BIKE.crank, y: BIKE.bb.y + Math.sin(a) * BIKE.crank});
  const seatTop = {x: BIKE.saddle.x + 3, y: BIKE.saddle.y + 6};
  const frame = (c: string, w: number) => (
    <>
      {line(BIKE.bb, seatTop, w, c)}
      {line(BIKE.bb, BIKE.headBottom, w * 1.15, c)}
      {line({x: seatTop.x + 2, y: seatTop.y + 6}, BIKE.headTop, w, c)}
      {line(BIKE.bb, BIKE.rear, w * 0.7, c)}
      {line({x: seatTop.x + 1, y: seatTop.y + 8}, BIKE.rear, w * 0.6, c)}
      {line(BIKE.headTop, BIKE.headBottom, w * 1.2, c)}
      {line(BIKE.headBottom, BIKE.front, w * 0.8, c)}
      {line(BIKE.headTop, BIKE.hoods, w * 0.7, c)}
      {line(BIKE.hoods, {x: BIKE.hoods.x + 4, y: BIKE.hoods.y + 10}, w * 0.6, c)}
      {line({x: BIKE.saddle.x - 9, y: BIKE.saddle.y + 2}, {x: BIKE.saddle.x + 9, y: BIKE.saddle.y + 1}, 3.4, c)}
    </>
  );
  return (
    <g>
      {wheel(BIKE.rear, 'r')}
      {wheel(BIKE.front, 'f')}
      {line(BIKE.bb, pedal(crank + Math.PI), 2.6)}
      <g transform="translate(0.8,-0.6)">{frame(rim, 3.6)}</g>
      {frame(color, 3.4)}
      <circle cx={BIKE.bb.x} cy={BIKE.bb.y} r={10} fill="none" stroke={color} strokeWidth={2.2} />
      {line(BIKE.bb, pedal(crank), 2.8)}
    </g>
  );
};

/** Disco de la barra (vista lateral) */
export const Plate: React.FC<{c: V; rim?: string; color?: string}> = ({c, rim = '#ffffff', color = '#060709'}) => (
  <g>
    <circle cx={c.x + 0.9} cy={c.y - 0.5} r={19} fill={rim} />
    <circle cx={c.x} cy={c.y} r={19} fill={color} />
    <circle cx={c.x} cy={c.y} r={16} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={0.8} />
    <circle cx={c.x} cy={c.y} r={4} fill="#15161a" stroke="rgba(255,255,255,0.25)" strokeWidth={0.6} />
  </g>
);
