import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EXPO_OUT, IN_OUT, lerp} from './anim';
import {FONT_BODY, FONT_DISPLAY} from '../theme';

/** Revelado tipográfico por máscara (línea sube desde abajo), con salida opcional */
export const MaskReveal: React.FC<{
  children: React.ReactNode;
  start: number;
  end?: number;
  dur?: number;
  style?: React.CSSProperties;
}> = ({children, start, end, dur = 18, style}) => {
  const f = useCurrentFrame();
  const inP = lerp(f, [start, start + dur], [110, 0], EXPO_OUT);
  const outP = end !== undefined ? lerp(f, [end - 12, end], [0, -110], IN_OUT) : 0;
  const op = end !== undefined ? lerp(f, [end - 12, end], [1, 0]) : 1;
  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div style={{transform: `translateY(${inP + outP}%)`, opacity: op}}>{children}</div>
    </div>
  );
};

/** Texto con tracking que se cierra (estilo campaña) */
export const TrackingText: React.FC<{
  text: string;
  start: number;
  end?: number;
  size?: number;
  weight?: number;
  color?: string;
  from?: number;
  to?: number;
  style?: React.CSSProperties;
}> = ({text, start, end, size = 30, weight = 500, color = '#F4F4F0', from = 0.9, to = 0.42, style}) => {
  const f = useCurrentFrame();
  const t = lerp(f, [start, start + 40], [from, to], EXPO_OUT);
  const op = Math.min(lerp(f, [start, start + 14], [0, 1]), end !== undefined ? lerp(f, [end - 10, end], [1, 0]) : 1);
  const blur = lerp(f, [start, start + 14], [10, 0]);
  return (
    <div
      style={{
        fontFamily: FONT_BODY,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: `${t}em`,
        color,
        opacity: op,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        paddingLeft: `${t}em`, // compensa el tracking para centrar
        ...style,
      }}
    >
      {text}
    </div>
  );
};

export const Display: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({
  children,
  size,
  color = '#F4F4F0',
  style,
}) => (
  <div
    style={{
      fontFamily: FONT_DISPLAY,
      fontSize: size,
      lineHeight: 0.92,
      color,
      textTransform: 'uppercase',
      letterSpacing: '0.01em',
      textAlign: 'center',
      ...style,
    }}
  >
    {children}
  </div>
);
