import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Flash, Grain} from '../components/Atmosphere';
import {lerp} from '../components/anim';
import {C, FONT_BODY, IMG} from '../theme';
import {DayMoment} from './DayMoment';
import {ReelEnd} from './ReelEnd';
import {ReelHero} from './ReelHero';
import {ReelHook} from './ReelHook';
import {MOMENTS, REEL} from './timeline';

/** Barra del día (mañana → noche) + logo pequeño, visibles durante los momentos */
const DayBar: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();
  const start = REEL.moments[0].from;
  const end = REEL.moments[4].from + REEL.moments[4].dur;
  if (f < start || f >= end) return null;
  // posición: avanza hacia la hora de cada momento
  let pos = 0;
  REEL.moments.forEach((s, i) => {
    if (f >= s.from) pos = lerp(f, [s.from, s.from + 12], [i === 0 ? 0 : MOMENTS[i - 1].dayPos, MOMENTS[i].dayPos]);
  });
  const op = Math.min(lerp(f, [start, start + 10], [0, 1]), lerp(f, [end - 8, end], [1, 0]));
  const idx = REEL.moments.findIndex((s) => f >= s.from && f < s.from + s.dur);
  const accent = MOMENTS[Math.max(idx, 0)].product === 'kallpa' ? C.kallpaYellow : C.pachaGreen;
  const night = pos > 0.85;
  return (
    <AbsoluteFill style={{opacity: op, pointerEvents: 'none'}}>
      {showText && (
        <>
          <div style={{position: 'absolute', left: 74, top: 120, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 22, letterSpacing: '0.4em', color: 'rgba(255,255,255,0.9)'}}>UN DÍA CON RIVO</div>
          <div style={{position: 'absolute', left: 74, top: 168, width: 700, height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.25)'}} />
          <div style={{position: 'absolute', left: 74, top: 168, width: 700 * pos, height: 4, borderRadius: 4, background: accent}} />
          <div
            style={{
              position: 'absolute',
              left: 74 + 700 * pos - 13,
              top: 157,
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: night ? '#e9eef7' : accent,
              boxShadow: `0 0 24px 6px ${night ? 'rgba(220,230,255,0.6)' : accent + 'aa'}`,
            }}
          />
        </>
      )}
      <Img src={staticFile(IMG.logoWhite)} style={{position: 'absolute', right: 70, top: 112, width: 150, opacity: 0.95}} />
    </AbsoluteFill>
  );
};

export const UnDiaConRivo: React.FC<{showText: boolean}> = ({showText}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence from={REEL.hook.from} durationInFrames={REEL.hook.dur} name="Gancho">
      <ReelHook showText={showText} />
    </Sequence>
    {MOMENTS.map((m, i) => (
      <Sequence key={i} from={REEL.moments[i].from} durationInFrames={REEL.moments[i].dur} name={`${m.time} ${m.label}`}>
        <DayMoment m={m} dur={REEL.moments[i].dur} showText={showText} />
      </Sequence>
    ))}
    <DayBar showText={showText} />
    <Sequence from={REEL.hero.from} durationInFrames={REEL.hero.dur} name="Productos">
      <ReelHero showText={showText} dur={REEL.hero.dur} />
    </Sequence>
    <Sequence from={REEL.end.from} durationInFrames={REEL.end.dur} name="Cierre">
      <ReelEnd showText={showText} />
    </Sequence>
    {REEL.moments.map((s, i) => (
      <Flash key={i} at={s.from} len={5} peak={0.55} />
    ))}
    <Flash at={REEL.hero.from} len={8} peak={0.9} />
    <Grain opacity={0.06} />
    <Audio src={staticFile('audio/reel.wav')} />
  </AbsoluteFill>
);
