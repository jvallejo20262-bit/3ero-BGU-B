import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EXPO_OUT, IN_OUT, lerp} from '../components/anim';
import {ASPECT, C, FONT_BODY, FONT_DISPLAY, IMG} from '../theme';
import {BEAT, Moment} from './timeline';

/** Un momento del día: video a pantalla completa + hora + etiqueta + tarjeta de producto */
export const DayMoment: React.FC<{m: Moment; dur: number; showText: boolean}> = ({m, dur, showText}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const accent = m.product === 'kallpa' ? C.kallpaYellow : C.pachaGreen;

  // ---- entrada de cámara
  const punch = m.entry === 'punch';
  const enterScale = punch ? lerp(f, [0, 10], [1.28, 1.0], EXPO_OUT) : 1;
  const enterX = punch ? 0 : lerp(f, [0, 9], [520, 0], EXPO_OUT);
  const enterBlur = lerp(f, [0, 8], [punch ? 14 : 22, 0]);
  // empuje lento + pulso al ritmo de la música
  const push = lerp(f, [0, dur], [1.0, 1.07]);
  const k = f % BEAT;
  const pulse = f > 10 ? 1 + 0.012 * Math.exp(-k / 3) : 1;
  const exitScale = lerp(f, [dur - 6, dur], [1, 1.06], IN_OUT);

  // ---- textos
  const digits = m.time.split('');
  const chipIn = spring({frame: f - 8, fps, config: {damping: 14, mass: 0.6}});
  const cardIn = spring({frame: f - 16, fps, config: {damping: 13, mass: 0.7}});
  const jarPop = spring({frame: f - 22, fps, config: {damping: 9, mass: 0.6}});
  const out = lerp(f, [dur - 10, dur - 1], [0, 1], IN_OUT);
  const isK = m.product === 'kallpa';
  const jarW = isK ? 190 : 250;
  const jarH = jarW * (isK ? ASPECT.kallpa : ASPECT.pacha);

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translateX(${enterX}px) scale(${enterScale * push * pulse * exitScale})`,
          filter: `blur(${enterBlur}px) contrast(1.08) saturate(1.12) brightness(0.98)`,
        }}
      >
        <OffthreadVideo src={staticFile(m.clip)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* tinte de marca muy sutil + degradados para lectura */}
      <AbsoluteFill style={{background: `linear-gradient(160deg, ${accent}22 0%, transparent 45%)`, mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)'}} />

      {showText && (
        <>
          {/* HORA (dígitos que suben uno por uno) */}
          <div style={{position: 'absolute', left: 70, top: 215, display: 'flex', transform: `translateX(${-out * 80}px)`, opacity: 1 - out}}>
            {digits.map((d, i) => {
              const p = spring({frame: f - 3 - i * 2, fps, config: {damping: 15, mass: 0.5}});
              return (
                <div key={i} style={{overflow: 'hidden', height: 190}}>
                  <div
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 180,
                      lineHeight: '190px',
                      color: d === ':' ? accent : C.white,
                      transform: `translateY(${(1 - p) * 190}px)`,
                      textShadow: '0 6px 30px rgba(0,0,0,0.35)',
                    }}
                  >
                    {d}
                  </div>
                </div>
              );
            })}
          </div>
          {/* ETIQUETA del momento */}
          <div
            style={{
              position: 'absolute',
              left: 74,
              top: 420,
              padding: '12px 22px 12px 26px',
              background: accent,
              borderRadius: 10,
              fontFamily: FONT_BODY,
              fontWeight: 700,
              fontSize: 32,
              letterSpacing: '0.18em',
              color: '#0b0b0d',
              transform: `translateX(${(1 - chipIn) * -500 - out * 600}px)`,
            }}
          >
            {m.label}
          </div>

          {/* TARJETA DE PRODUCTO */}
          <div
            style={{
              position: 'absolute',
              left: 60,
              right: 60,
              top: 1270,
              height: 250,
              transform: `translateX(${(1 - cardIn) * 1100 + out * 1100}px)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 36,
                background: 'rgba(12,12,14,0.55)',
                border: '1.5px solid rgba(255,255,255,0.18)',
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
                boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
              }}
            />
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, borderRadius: '36px 0 0 36px', background: accent}} />
            {/* envase original que "sale" de la tarjeta */}
            <div
              style={{
                position: 'absolute',
                left: isK ? 46 : 20,
                top: 250 - jarH - 26,
                width: jarW,
                height: jarH,
                transform: `scale(${0.6 + 0.4 * jarPop}) rotate(${(1 - jarPop) * -12}deg)`,
                transformOrigin: '50% 100%',
                filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.55))',
              }}
            >
              <Img src={staticFile(isK ? IMG.kallpa : IMG.pacha)} style={{width: jarW, height: jarH}} />
            </div>
            <div style={{position: 'absolute', left: isK ? 270 : 300, right: 30, top: 34}}>
              <div style={{fontFamily: FONT_DISPLAY, fontSize: 82, lineHeight: 1, color: accent, letterSpacing: '0.01em'}}>{isK ? 'KALLPA' : 'PACHA'}</div>
              {m.claim.map((line, i) => (
                <div key={i} style={{fontFamily: FONT_BODY, fontWeight: 500, fontSize: 33, lineHeight: 1.25, color: C.white, marginTop: i === 0 ? 14 : 0}}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
