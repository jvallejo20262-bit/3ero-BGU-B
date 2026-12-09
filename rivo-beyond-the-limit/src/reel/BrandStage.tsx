import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';

/** Fondo de estudio con los círculos de color de las piezas oficiales de RIVO */
export const BrandStage: React.FC<{yellow: {x: number; y: number; r: number}; green: {x: number; y: number; r: number}; dark?: {x: number; y: number; r: number}}> = ({
  yellow,
  green,
  dark,
}) => (
  <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
    {[
      {...green, c: C.pachaGreen},
      {...yellow, c: C.kallpaYellow},
      ...(dark ? [{...dark, c: C.pachaDeep}] : []),
    ].map((k, i) => (
      <div key={i} style={{position: 'absolute', left: k.x - k.r, top: k.y - k.r, width: k.r * 2, height: k.r * 2, borderRadius: '50%', background: k.c}} />
    ))}
  </AbsoluteFill>
);
