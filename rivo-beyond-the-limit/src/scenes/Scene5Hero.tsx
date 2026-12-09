import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bg, Flash, Glow, LightRays, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, SOFT, lerp} from '../components/anim';
import {Duo} from '../components/Duo';
import {TrackingText} from '../components/Type';
import {C, FONT_BODY} from '../theme';

const FLOOR = 1300;

/** ESCENA 5 — THE POWER OF RIVO (21–29 s): hero shot de ambos productos. */
export const Scene5Hero: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();
  // luces de estadio que se encienden en secuencia
  const lightL = lerp(f, [0, 14], [0, 1], EXPO_OUT);
  const lightR = lerp(f, [8, 22], [0, 1], EXPO_OUT);
  const lightTop = lerp(f, [16, 40], [0, 1], SOFT);

  // dolly-in lento + paralaje (simula órbita de cámara)
  const dolly = lerp(f, [0, 240], [1.0, 1.13], SOFT);
  const parallax = lerp(f, [0, 240], [26, -26], IN_OUT);
  const yaw = lerp(f, [0, 240], [5, -5], IN_OUT);
  const exit = lerp(f, [222, 240], [0, 1], IN_OUT);

  return (
    <AbsoluteFill>
      <Bg />
      {/* fondo con paralaje inverso */}
      <AbsoluteFill style={{transform: `translateX(${-parallax * 0.6}px) scale(${dolly * 0.97})`}}>
        <Glow x={300} y={1050} r={720} color={`${C.pachaGreen}66`} opacity={lightL} />
        <Glow x={790} y={1000} r={720} color={`${C.kallpaYellow}66`} opacity={lightR} />
        <LightRays opacity={0.45 * lightTop} seed="hero" />
        {/* horizonte del piso */}
        <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR - 1, height: 2, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', opacity: lightTop}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR, bottom: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(0,0,0,0) 40%)'}} />
      </AbsoluteFill>
      <Particles seed="heroFar" count={50} color="255,250,230" drift={-0.3} size={[2, 5]} opacity={0.5 * lightTop} />

      <AbsoluteFill
        style={{
          transformOrigin: '50% 62%',
          transform: `perspective(2200px) rotateY(${yaw}deg) translateX(${parallax}px) scale(${dolly * (1 - exit * 0.08)}) translateY(${exit * 40}px)`,
        }}
      >
        <Duo
          floorY={FLOOR}
          pachaW={520}
          kallpaW={370}
          gap={36}
          exposureP={lerp(f, [0, 18], [0.15, 1], SOFT)}
          exposureK={lerp(f, [8, 26], [0.15, 1], SOFT)}
          riseP={lerp(f, [0, 30], [90, 0], EXPO_OUT)}
          riseK={lerp(f, [8, 38], [90, 0], EXPO_OUT)}
          specular={lerp(f, [70, 150], [-0.4, 1.5], IN_OUT)}
        />
      </AbsoluteFill>

      <Particles seed="heroNear" count={10} color="255,255,255" drift={-0.6} size={[8, 16]} opacity={0.35} />
      <Vignette strength={0.85} />

      {showText && (
        <>
          <AbsoluteFill style={{alignItems: 'center', top: 330}}>
            <TrackingText text="UNLOCK WHAT'S" start={40} end={222} size={44} weight={300} from={0.8} to={0.32} />
            <TrackingText text="ALREADY INSIDE" start={50} end={222} size={44} weight={700} from={0.8} to={0.32} style={{marginTop: 12}} />
          </AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              top: FLOOR + 220,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              gap: 46,
              fontFamily: FONT_BODY,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: '0.5em',
              opacity: lerp(f, [70, 90, 212, 222], [0, 1, 1, 0]),
            }}
          >
            <span style={{color: C.pachaGreen}}>PACHA</span>
            <span style={{color: 'rgba(255,255,255,0.4)'}}>·</span>
            <span style={{color: C.kallpaYellow}}>KALLPA</span>
          </div>
        </>
      )}
      <Flash at={0} len={12} peak={0.8} />
    </AbsoluteFill>
  );
};
