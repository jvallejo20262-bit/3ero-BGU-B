import {BONES, Pose, V, add, armFK, deg, lerpN, mixPose, spline, torsoUp, v} from './rig';

const frac = (x: number) => x - Math.floor(x);
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);

// ------------------------------------------------------------------ CARRERA
/** Fracción del ciclo con el pie apoyado */
export const RUN_DUTY = 0.36;
const STRIDE_FRONT = 20; // x del tobillo al aterrizar (respecto a la cadera)
const STRIDE_BACK = -30; // x del tobillo al despegar
/** Distancia que avanza el piso por ciclo completo (para que el pie apoyado no patine) */
export const RUN_GROUND_PER_CYCLE = (STRIDE_FRONT - STRIDE_BACK) / RUN_DUTY;

const SWING: V[] = [
  v(STRIDE_BACK, -17),
  v(-40, -44),
  v(-10, -64),
  v(24, -50),
  v(34, -24),
  v(STRIDE_FRONT, -8),
];
const SWING_FOOT = [32, 55, 20, -8, -12, 0];

const legRun = (u: number): {ankle: V; foot: number} => {
  if (u < RUN_DUTY) {
    const k = u / RUN_DUTY;
    const x = lerpN(STRIDE_FRONT, STRIDE_BACK, k);
    const toe = smooth(clamp01((k - 0.55) / 0.45)); // despegue: el talón se levanta
    return {ankle: v(x, -8 - 9 * toe), foot: 32 * toe};
  }
  const w = (u - RUN_DUTY) / (1 - RUN_DUTY);
  const s = w * (SWING_FOOT.length - 1);
  const i = Math.min(Math.floor(s), SWING_FOOT.length - 2);
  return {ankle: spline(SWING, w), foot: lerpN(SWING_FOOT[i], SWING_FOOT[i + 1], smooth(s - i))};
};

/** Postura de carrera para la fase `phase` (ciclos, continuo) */
export const runPose = (phase: number): Pose => {
  const uN = frac(phase);
  const uF = frac(phase + 0.5);
  const near = legRun(uN);
  const far = legRun(uF);
  const hipY = -87 + 3.2 * Math.cos(2 * Math.PI * (2 * phase - RUN_DUTY));
  const hip = v(0, hipY);
  const lean = 13 + 1.5 * Math.sin(2 * Math.PI * 2 * phase);
  const shoulder = add(hip, torsoUpScaled(lean));
  // brazos opuestos a las piernas: adelante la mano sube a la barbilla, atrás pasa por la cadera
  const arm = (u: number) => {
    const c = -Math.cos(2 * Math.PI * u); // +1 adelante, -1 atrás
    const upper = c > 0 ? 38 * c : 62 * c;
    const flex = c > 0 ? 88 + 10 * c : 92 - 22 * c;
    return armFK(shoulder, upper, flex);
  };
  return {
    hip,
    lean,
    head: -6,
    ankle: [far.ankle, near.ankle] as [V, V],
    foot: [far.foot, near.foot] as [number, number],
    hand: [arm(uF), arm(uN)] as [V, V],
  };
};

/** Momentos (en ciclos) en que cada pie toca el piso, para el polvo */
export const runContacts = (fromPhase: number, toPhase: number) => {
  const out: {phase: number; side: 0 | 1}[] = [];
  for (let c = Math.floor(fromPhase) - 1; c <= Math.ceil(toPhase); c++) {
    if (c >= fromPhase && c <= toPhase) out.push({phase: c, side: 1});
    const f = c + 0.5;
    if (f >= fromPhase && f <= toPhase) out.push({phase: f, side: 0});
  }
  return out;
};

const torsoUpScaled = (lean: number) => {
  const u = torsoUp(lean);
  return v(u.x * BONES.torso, u.y * BONES.torso);
};

// ------------------------------------------------------------------ CICLISMO
/** Geometría de la bici (origen en el eje del pedalier, piso en y = 0) */
export const BIKE = {
  bb: v(0, -27),
  rear: v(-41, -34),
  front: v(60, -34),
  wheelR: 34,
  crank: 17,
  saddle: v(-20, -97),
  headTop: v(46, -86),
  headBottom: v(50, -70),
  hoods: v(60, -90),
};

export const bikePose = (crankTurns: number): {pose: Pose; crank: number} => {
  const th = crankTurns * 2 * Math.PI;
  const pedal = (a: number) => v(BIKE.bb.x + Math.cos(a) * BIKE.crank, BIKE.bb.y + Math.sin(a) * BIKE.crank);
  const ankleFor = (a: number) => {
    const p = pedal(a);
    const footAng = 18 + 12 * Math.sin(a + 0.6); // "ankling"
    return {ankle: v(p.x - Math.cos(deg(footAng)) * 11, p.y - Math.sin(deg(footAng)) * 11 - 3), foot: footAng};
  };
  const n = ankleFor(th);
  const f = ankleFor(th + Math.PI);
  const bob = Math.sin(th * 2) * 0.8;
  const hip = v(BIKE.saddle.x + 2, BIKE.saddle.y - 4 + bob);
  return {
    crank: th,
    pose: {
      hip,
      lean: 58 + bob * 0.6,
      head: -42,
      ankle: [f.ankle, n.ankle],
      foot: [f.foot, n.foot],
      hand: [add(BIKE.hoods, v(-2, 1)), BIKE.hoods],
    },
  };
};

// ------------------------------------------------------------------ SENTADILLA
/** Profundidad 0 (de pie) → 1 (abajo). Bajada controlada, subida explosiva. */
export const squatDepth = (cycle: number) => {
  const u = frac(cycle);
  if (u < 0.12) return 0;
  if (u < 0.6) return smooth((u - 0.12) / 0.48);
  if (u < 0.68) return 1;
  return 1 - smooth(clamp01((u - 0.68) / 0.22));
};

export const squatPose = (depth: number): {pose: Pose; bar: V} => {
  const hip = v(lerpN(-3, -36, depth), lerpN(-90, -47, depth));
  const lean = lerpN(9, 44, depth);
  const up = torsoUp(lean);
  const shoulder = add(hip, v(up.x * BONES.torso, up.y * BONES.torso));
  const bar = add(shoulder, v(-7 * Math.cos(deg(lean)), 2));
  return {
    bar,
    pose: {
      hip,
      lean,
      head: lerpN(-12, -30, depth),
      ankle: [v(-2, -8), v(0, -8)],
      foot: [0, 0],
      hand: [add(bar, v(3, 1)), add(bar, v(4, 1.5))],
      elbow: [add(bar, v(-9, 19)), add(bar, v(-8, 21))],
    },
  };
};

// ------------------------------------------------------------------ SALIDA DE VELOCISTA
export const SET_POSE: Pose = {
  hip: v(-14, -56),
  lean: 79,
  head: 22,
  ankle: [v(-36, -11), v(-4, -14)],
  foot: [42, 38],
  hand: [v(44, -3), v(46, -3)],
};

const DRIVE_POSE: Pose = {
  hip: v(16, -74),
  lean: 50,
  head: 0,
  ankle: [v(-36, -16), v(34, -40)],
  foot: [48, 6],
  hand: [v(60, -86), v(-14, -76)],
};

/** breath: 0..1 ciclo respiratorio · go: 0..1 explosión de salida */
export const startPose = (breath: number, go: number): Pose => {
  const b = Math.sin(breath * 2 * Math.PI);
  const set: Pose = {...SET_POSE, hip: v(SET_POSE.hip.x - b * 0.8, SET_POSE.hip.y - b * 1.6), lean: SET_POSE.lean - b * 0.8};
  return mixPose(set, DRIVE_POSE, smooth(clamp01(go)));
};
