import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame} from 'remotion';
import {Flash, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, SOFT, lerp} from '../components/anim';
import {Display} from '../components/Type';
import {TRAINING_FOOTAGE} from '../config';
import {C, FONT_BODY} from '../theme';
import {Athlete} from '../athlete/Athlete';
import {DustPuffs, Ground, Ridges, Sky} from '../athlete/Backdrops';
import {BikeSilhouette, Plate} from '../athlete/Gear';
import {RUN_DUTY, RUN_GROUND_PER_CYCLE, bikePose, runContacts, runPose, squatDepth, squatPose} from '../athlete/motions';
import {BIKE} from '../athlete/motions';

const FPS = 30;
const CUT_LEN = 37.5;

// ---------------------------------------------------------------- 01 RUNNING / 04 CUMBRE
type RunLook = 'golden' | 'summit';

const RunShot: React.FC<{len: number; look?: RunLook}> = ({len, look = 'golden'}) => {
  const f = useCurrentFrame();
  const summit = look === 'summit';
  // cámara lenta: ~0.72 ciclos/s · en la cumbre "speed ramp": rápido → muy lento
  const phase = summit
    ? 0.15 + (f < 14 ? f * (1.5 / FPS) : 14 * (1.5 / FPS) + (f - 14) * (0.32 / FPS))
    : 0.2 + (f / FPS) * 0.72;
  const cps = summit ? (f < 14 ? 1.5 : 0.32) : 0.72;
  const scale = summit ? lerp(f, [0, len], [4.4, 5.0], SOFT) : lerp(f, [0, len], [5.2, 5.6], SOFT);
  const groundY = summit ? 1380 : 1560;
  const ox = summit ? lerp(f, [0, len], [430, 560], SOFT) : lerp(f, [0, len], [470, 560], SOFT);
  const scroll = phase * RUN_GROUND_PER_CYCLE * scale;
  const pose = runPose(phase);
  const trail = [runPose(phase - 0.025), runPose(phase - 0.05), runPose(phase - 0.075)];
  const sunX = summit ? 600 : 700;
  const sunY = summit ? 1240 : 1390;

  // polvo en cada pisada (anclado al piso)
  const events = runContacts(phase - 1.2, phase).map((c) => {
    const age = (phase - c.phase) / cps;
    const groundMoved = (phase - c.phase) * RUN_GROUND_PER_CYCLE * scale;
    return {x: ox + 20 * scale - groundMoved, y: groundY - 4, age, seed: `d${look}${c.phase.toFixed(2)}`};
  });

  return (
    <AbsoluteFill>
      <Sky
        stops={
          summit
            ? [
                ['#07060a', 0],
                ['#1d1420', 30],
                ['#6a2f22', 55],
                ['#e7892f', 66],
                ['#ffd77a', 70],
              ]
            : [
                ['#0b0a10', 0],
                ['#2a1a18', 35],
                ['#a0521f', 62],
                ['#f3a53a', 76],
                ['#ffd77a', 82],
              ]
        }
        sunX={sunX}
        sunY={sunY}
        sun={C.kallpaYellow}
        sunR={summit ? 760 : 560}
      />
      <Ridges
        horizon={summit ? 1460 : groundY - 90}
        scroll={scroll}
        layers={
          summit
            ? [
                {color: '#8a4a2c', amp: 360, par: 0.015, lift: 260},
                {color: '#4a2519', amp: 240, par: 0.04, lift: 150},
                {color: '#22120d', amp: 140, par: 0.08, lift: 60},
              ]
            : [
                {color: '#6b3a24', amp: 260, par: 0.03, lift: 120},
                {color: '#3a1f17', amp: 200, par: 0.08, lift: 40},
                {color: '#1a0e0b', amp: 120, par: 0.18, lift: 0},
              ]
        }
      />
      <Ground y={groundY} scroll={scroll} color="#0d0806" glint="#ffc46b" seed={`run${look}`} />
      <Athlete
        pose={pose}
        x={ox}
        y={groundY}
        scale={scale}
        rim="#ffe0a0"
        rim2="rgba(255,190,110,0.55)"
        rimDir={{x: summit ? -4 : 4, y: -2.5}}
        trail={trail}
        trailOpacity={summit && f < 14 ? 0.2 : 0.1}
      />
      <DustPuffs events={events} color="#ffcf8a" scale={scale / 5.4} />
      {/* destello de lente */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${sunX}px ${sunY}px, rgba(255,240,200,0.16) 0%, transparent 24%)`,
          mixBlendMode: 'screen',
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 02 CICLISMO (crepúsculo en carretera)
const BikeShot: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const crankTurns = 0.1 + t * 1.05; // cadencia en cámara lenta
  const wheelTurns = crankTurns * 2.6;
  const scale = lerp(f, [0, len], [4.3, 4.6], SOFT);
  const groundY = 1520;
  const ox = lerp(f, [0, len], [500, 560], SOFT);
  const scroll = wheelTurns * 2 * Math.PI * BIKE.wheelR * scale;
  const b = bikePose(crankTurns);
  const trail = [bikePose(crankTurns - 0.03).pose, bikePose(crankTurns - 0.06).pose];
  return (
    <AbsoluteFill>
      <Sky
        stops={[
          ['#05070c', 0],
          ['#0f1a22', 38],
          ['#2f4a3c', 60],
          ['#b9b45a', 76],
          ['#e9dd8a', 80],
        ]}
        sunX={300}
        sunY={1420}
        sun={C.pachaGreen}
        sunR={600}
      />
      <Ridges
        horizon={groundY - 60}
        scroll={scroll}
        layers={[
          {color: '#2b3a2c', amp: 300, par: 0.02, lift: 140},
          {color: '#18221a', amp: 190, par: 0.06, lift: 50},
          {color: '#0a0f0b', amp: 90, par: 0.15, lift: 0},
        ]}
      />
      <Ground y={groundY} scroll={scroll} color="#07090a" glint="#d8e08a" seed="bike" />
      {/* líneas de la carretera */}
      {new Array(6).fill(0).map((_, i) => {
        let x = (i * 420 - scroll * 1.0) % 2520;
        if (x < -400) x += 2520;
        return <div key={i} style={{position: 'absolute', left: x, top: groundY + 120, width: 220, height: 7, background: 'rgba(240,240,220,0.5)', filter: 'blur(1px)'}} />;
      })}
      <Athlete
        pose={b.pose}
        x={ox}
        y={groundY}
        scale={scale}
        helmet
        rim="#f0f5b8"
        rim2="rgba(208,215,109,0.5)"
        rimDir={{x: -4, y: -2}}
        trail={trail}
        trailColor="#e8f0a0"
        trailOpacity={0.08}
        between={<BikeSilhouette crank={b.crank} wheelTurns={wheelTurns} rim="#f0f5b8" />}
      />
      <Particles seed="bikeWind" count={26} color="230,240,190" drift={0} sway={0} size={[1, 3]} opacity={0.4} streak={0.2} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 03 RESISTENCIA (gimnasio, luz cenital)
const SquatShot: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cycle = 0.12 + t * 0.78; // baja controlado, sube explosivo dentro del corte
  const depth = squatDepth(cycle);
  const {pose, bar} = squatPose(depth);
  const scale = lerp(f, [0, len], [6.2, 6.6], SOFT);
  const groundY = 1540;
  const ox = 560;
  // vibración al subir con fuerza
  const effort = depth > 0.6 && (cycle % 1) > 0.66 ? (random(`sq${f}`) - 0.5) * 3 : 0;
  return (
    <AbsoluteFill style={{background: '#030304'}}>
      {/* cono de luz cenital */}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: -200,
          width: 800,
          height: 2000,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.32), rgba(255,255,255,0.04) 80%)',
          clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)',
          filter: 'blur(30px)',
        }}
      />
      <div style={{position: 'absolute', left: 140, right: 140, top: groundY - 40, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.22), transparent 70%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: groundY, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)'}} />
      <Particles seed="gymDust" count={50} color="255,255,255" drift={-0.25} size={[1.5, 4]} opacity={0.5} area={{x: 240, y: 0, w: 600, h: 1920}} />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${effort}px, ${effort * 0.5}px)`}}>
        <Athlete
          pose={pose}
          x={ox}
          y={groundY}
          scale={scale}
          rim="#ffffff"
          rim2="rgba(160,170,190,0.45)"
          rimDir={{x: 2, y: -4.5}}
          front={<Plate c={bar} />}
        />
      </div>
    </AbsoluteFill>
  );
};

type Cut = {word: string; accent: string; outline?: boolean; Shot: React.FC<{len: number}>};

const CUTS: Cut[] = [
  {word: 'DISCIPLINE', accent: C.white, Shot: RunShot},
  {word: 'PREPARATION', accent: C.pachaGreen, outline: true, Shot: BikeShot},
  {word: 'CONSISTENCY', accent: C.kallpaYellow, Shot: SquatShot},
  {word: 'SMART DECISIONS', accent: C.white, Shot: ({len}) => <RunShot len={len} look="summit" />},
];

const CutView: React.FC<{cut: Cut; index: number; len: number; showText: boolean; last: boolean}> = ({cut, index, len, showText, last}) => {
  const f = useCurrentFrame();
  // entrada con "punch-in" de cámara y salida de la última toma hacia una línea de luz
  const punch = lerp(f, [0, 10], [1.08, 1], EXPO_OUT);
  const collapse = last ? lerp(f, [len - 12, len], [1, 0.004], IN_OUT) : 1;
  const sx = (random(`sx${index}-${f}`) - 0.5) * 2.5;
  const sy = (random(`sy${index}-${f}`) - 0.5) * 2.5;
  const footage = TRAINING_FOOTAGE[index];
  const wordIn = lerp(f, [2, 14], [60, 0], EXPO_OUT);
  const wordOp = lerp(f, [2, 10], [0, 1]) * (last ? lerp(f, [len - 10, len - 2], [1, 0]) : 1);
  const Shot = cut.Shot;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translate(${sx}px, ${sy}px) scale(${punch}) scaleY(${collapse})`,
          overflow: 'hidden',
        }}
      >
        {footage ? <OffthreadVideo src={staticFile(footage)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} /> : <Shot len={len} />}
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.6) 100%)'}} />
      </AbsoluteFill>
      {showText && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 200,
              height: 170,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              transform: `translateY(${wordIn}px)`,
              opacity: wordOp,
            }}
          >
            <Display
              size={cut.word.length > 12 ? 118 : 150}
              color={cut.outline ? 'transparent' : cut.accent}
              style={cut.outline ? {WebkitTextStroke: `2.5px ${cut.accent}`} : undefined}
            >
              {cut.word}
            </Display>
          </div>
          <div
            style={{
              position: 'absolute',
              top: 395,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: FONT_BODY,
              fontWeight: 500,
              fontSize: 24,
              letterSpacing: '0.5em',
              color: 'rgba(244,244,240,0.75)',
              opacity: wordOp,
            }}
          >
            0{index + 1} / 04
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/** ESCENA 2 — THE PROCESS (4–9 s): running, ciclismo, resistencia y esfuerzo en cámara lenta. */
export const Scene2Process: React.FC<{showText: boolean}> = ({showText}) => {
  return (
    <AbsoluteFill style={{background: '#050506'}}>
      {CUTS.map((cut, i) => {
        const from = Math.round(i * CUT_LEN);
        const len = Math.round((i + 1) * CUT_LEN) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={len} layout="none">
            <CutView cut={cut} index={i} len={len} showText={showText} last={i === CUTS.length - 1} />
          </Sequence>
        );
      })}
      {CUTS.map((_, i) => (
        <Flash key={i} at={Math.round(i * CUT_LEN)} len={8} peak={i === 0 ? 0.9 : 0.4} />
      ))}
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};
