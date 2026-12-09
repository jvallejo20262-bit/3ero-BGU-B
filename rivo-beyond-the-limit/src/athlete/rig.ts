/**
 * Esqueleto 2D del atleta (vista lateral, mirando a la derecha).
 * Unidades ≈ centímetros. El piso está en y = 0 y "arriba" es y negativo.
 * Rodillas y codos se resuelven con cinemática inversa (IK) de dos segmentos.
 */
export type V = {x: number; y: number};

export const v = (x: number, y: number): V => ({x, y});
export const add = (a: V, b: V): V => ({x: a.x + b.x, y: a.y + b.y});
export const sub = (a: V, b: V): V => ({x: a.x - b.x, y: a.y - b.y});
export const mul = (a: V, k: number): V => ({x: a.x * k, y: a.y * k});
export const len = (a: V) => Math.hypot(a.x, a.y);
export const mix = (a: V, b: V, t: number): V => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
export const deg = (d: number) => (d * Math.PI) / 180;
/** vector de longitud l, con ángulo `a` (grados) medido desde "hacia abajo", positivo = hacia adelante (+x) */
export const fromDown = (a: number, l: number): V => v(Math.sin(deg(a)) * l, Math.cos(deg(a)) * l);
export const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;

export const BONES = {
  thigh: 46,
  shin: 45,
  torso: 54,
  upperArm: 31,
  forearm: 28,
  neck: 9,
};

/** IK de dos segmentos. bend = +1 articulación hacia adelante (rodilla), -1 hacia atrás (codo). */
export const ik2 = (a: V, b: V, l1: number, l2: number, bend: number): V => {
  const d0 = sub(b, a);
  const d = Math.min(Math.max(len(d0), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const base = Math.atan2(d0.y, d0.x);
  const A = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const ang = base - bend * A;
  return v(a.x + Math.cos(ang) * l1, a.y + Math.sin(ang) * l1);
};

/** Postura completa. Índice 0 = lado lejano, 1 = lado cercano a la cámara. */
export type Pose = {
  hip: V;
  lean: number; // inclinación del torso (grados, + hacia adelante)
  head: number; // giro de cabeza respecto al torso (+ mira hacia abajo)
  ankle: [V, V];
  foot: [number, number]; // ángulo del pie (0 plano hacia +x, + punta hacia abajo)
  hand: [V, V];
  elbow?: [V, V]; // codos forzados (brazos que salen del plano, ej. agarre de barra)
};

export type Solved = Pose & {
  shoulder: V;
  knee: [V, V];
  elbow: [V, V];
  headC: V;
  neckTop: V;
};

export const torsoUp = (lean: number) => v(Math.sin(deg(lean)), -Math.cos(deg(lean)));

export const solve = (p: Pose): Solved => {
  const up = torsoUp(p.lean);
  const shoulder = add(p.hip, mul(up, BONES.torso));
  const knee: [V, V] = [
    ik2(p.hip, p.ankle[0], BONES.thigh, BONES.shin, 1),
    ik2(p.hip, p.ankle[1], BONES.thigh, BONES.shin, 1),
  ];
  const elbow: [V, V] = p.elbow ?? [
    ik2(shoulder, p.hand[0], BONES.upperArm, BONES.forearm, -1),
    ik2(shoulder, p.hand[1], BONES.upperArm, BONES.forearm, -1),
  ];
  const headUp = torsoUp(p.lean + p.head - 10);
  const neckTop = add(shoulder, mul(headUp, BONES.neck));
  const headC = add(neckTop, mul(headUp, 10));
  return {...p, shoulder, knee, elbow, headC, neckTop};
};

/** Mano por cinemática directa (brazo libre): ángulo del brazo y flexión del codo */
export const armFK = (shoulder: V, upper: number, flex: number): V =>
  add(add(shoulder, fromDown(upper, BONES.upperArm)), fromDown(upper + flex, BONES.forearm));

/** Interpolación de posturas (para transiciones de movimiento) */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  hip: mix(a.hip, b.hip, t),
  lean: lerpN(a.lean, b.lean, t),
  head: lerpN(a.head, b.head, t),
  ankle: [mix(a.ankle[0], b.ankle[0], t), mix(a.ankle[1], b.ankle[1], t)],
  foot: [lerpN(a.foot[0], b.foot[0], t), lerpN(a.foot[1], b.foot[1], t)],
  hand: [mix(a.hand[0], b.hand[0], t), mix(a.hand[1], b.hand[1], t)],
  elbow: a.elbow && b.elbow ? [mix(a.elbow[0], b.elbow[0], t), mix(a.elbow[1], b.elbow[1], t)] : undefined,
});

/** Catmull-Rom cerrado/abierto para trayectorias suaves */
export const spline = (pts: V[], t: number): V => {
  const n = pts.length - 1;
  const s = Math.min(Math.max(t, 0), 0.99999) * n;
  const i = Math.floor(s);
  const u = s - i;
  const p0 = pts[Math.max(i - 1, 0)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(i + 2, n)];
  const f = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return v(f(p0.x, p1.x, p2.x, p3.x), f(p0.y, p1.y, p2.y, p3.y));
};
