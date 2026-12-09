/**
 * Cámara virtual 2D: lleva el punto (px, py) del lienzo al centro de pantalla con zoom s.
 * Usar con transformOrigin '0 0'. Con s=1, px=540, py=960 => sin movimiento.
 */
export const cam = (s: number, px: number, py: number, rot = 0) =>
  `translate(${540 - s * px}px, ${960 - s * py}px) scale(${s}) rotate(${rot}deg)`;
