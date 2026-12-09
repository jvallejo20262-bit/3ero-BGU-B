import {Easing, interpolate} from 'remotion';

export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const POWER_IN = Easing.bezier(0.5, 0, 0.75, 0);
export const SOFT = Easing.bezier(0.33, 0, 0.2, 1);

/** interpolate con clamp y easing opcional */
export const lerp = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = (t) => t,
) => interpolate(f, input, output, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

/** Fundido de entrada/salida para una escena de `dur` frames */
export const fadeInOut = (f: number, dur: number, inF = 8, outF = 8) =>
  Math.min(lerp(f, [0, inF], [0, 1]), lerp(f, [dur - outF, dur], [1, 0]));
