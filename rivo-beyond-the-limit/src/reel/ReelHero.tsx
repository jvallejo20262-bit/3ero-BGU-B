import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EXPO_OUT, IN_OUT, lerp} from '../components/anim';
import {ASPECT, C, FONT_BODY, FONT_DISPLAY, IMG} from '../theme';
import {BrandStage} from './BrandStage';
import {MOMENTS} from './timeline';

/** PRODUCTOS (23–28 s): PACHA + KALLPA y un repaso de todo el día */
export const ReelHero: React.FC<{showText: boolean; dur: number}> = ({showText, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inP = spring({frame: f - 2, fps, config: {damping: 11, mass: 0.8}});
  const inK = spring({frame: f - 8, fps, config: {damping: 11, mass: 0.8}});
  const title = spring({frame: f - 10, fps, config: {damping: 13, mass: 0.6}});
  const sub = lerp(f, [22, 36], [0, 1], EXPO_OUT);
  const pills = spring({frame: f - 30, fps, config: {damping: 12, mass: 0.6}});
  const float = (o: number) => Math.sin((f + o) / 16) * 8;
  const ribbonIn = lerp(f, [40, 60], [0, 1], EXPO_OUT);
  const ribbonX = lerp(f, [40, dur], [150, 20]);
  const out = lerp(f, [dur - 8, dur], [0, 1], IN_OUT);

  const PW = 440;
  const KW = 330;
  const floorY = 1210;

  return (
    <AbsoluteFill style={{transform: `scale(${1 + out * 0.15})`, opacity: 1 - out * 0.3}}>
      <BrandStage yellow={{x: 900, y: 900, r: lerp(f, [0, 20], [300, 560], EXPO_OUT)}} green={{x: 140, y: 1050, r: lerp(f, [0, 20], [250, 470], EXPO_OUT)}} dark={{x: 1080, y: 1920, r: 380}} />
      {/* sombras de contacto */}
      <div style={{position: 'absolute', left: 90, top: floorY - 20, width: PW + 40, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.35), transparent 70%)', opacity: inP}} />
      <div style={{position: 'absolute', left: 590, top: floorY - 20, width: KW + 40, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.35), transparent 70%)', opacity: inK}} />
      <div style={{position: 'absolute', left: 110, top: floorY - PW * ASPECT.pacha + float(0) * 0.5, width: PW, transform: `translateX(${(1 - inP) * -900}px) rotate(${(1 - inP) * -20}deg)`}}>
        <Img src={staticFile(IMG.pacha)} style={{width: PW}} />
      </div>
      <div style={{position: 'absolute', left: 610, top: floorY - KW * ASPECT.kallpa + float(20) * 0.5, width: KW, transform: `translateX(${(1 - inK) * 900}px) rotate(${(1 - inK) * 20}deg)`}}>
        <Img src={staticFile(IMG.kallpa)} style={{width: KW}} />
      </div>

      {showText && (
        <>
          <div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_DISPLAY, fontSize: 140, lineHeight: 0.95, color: '#0b0b0d', transform: `translateY(${(1 - title) * 80}px)`, opacity: title}}>
            PACHA <span style={{color: C.pachaDeep}}>+</span> KALLPA
          </div>
          <div style={{position: 'absolute', top: 395, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 46, color: C.rivoGray, opacity: sub, transform: `translateY(${(1 - sub) * 30}px)`}}>
            Te acompañan todo el día.
          </div>
          {/* beneficios tomados de las piezas oficiales */}
          <div style={{position: 'absolute', top: floorY + 50, left: 90, width: PW + 40, display: 'flex', justifyContent: 'center', transform: `scale(${pills})`}}>
            <Pill text="SISTEMA INMUNE" bg={C.pachaDeep} color={C.pachaGreen} />
          </div>
          <div style={{position: 'absolute', top: floorY + 50, left: 560, width: KW + 60, display: 'flex', justifyContent: 'center', transform: `scale(${spring({frame: f - 36, fps, config: {damping: 12, mass: 0.6}})})`}}>
            <Pill text="ENERGÍA SOSTENIDA" bg="#0b0b0d" color={C.kallpaYellow} />
          </div>
        </>
      )}

      {/* cinta con todos los momentos del día */}
      <div style={{position: 'absolute', top: 1370, left: 0, right: 0, height: 240, opacity: ribbonIn, transform: `translateY(${(1 - ribbonIn) * 120}px)`}}>
        <div style={{position: 'absolute', left: ribbonX, top: 0, display: 'flex', gap: 22}}>
          {MOMENTS.map((m, i) => (
            <div key={i} style={{position: 'relative', width: 170, height: 240, borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 40px rgba(0,0,0,0.25)', border: '4px solid #fff'}}>
              <OffthreadVideo src={staticFile(m.clip)} muted startFrom={60} style={{width: 170, height: 240, objectFit: 'cover'}} />
              {showText && (
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '18px 0 10px', textAlign: 'center', fontFamily: FONT_DISPLAY, fontSize: 40, color: '#fff', background: 'linear-gradient(0deg, rgba(0,0,0,0.65), transparent)'}}>
                  {m.time}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{text: string; bg: string; color: string}> = ({text, bg, color}) => (
  <div style={{padding: '14px 26px', borderRadius: 999, background: bg, color, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 26, letterSpacing: '0.12em', whiteSpace: 'nowrap'}}>{text}</div>
);
