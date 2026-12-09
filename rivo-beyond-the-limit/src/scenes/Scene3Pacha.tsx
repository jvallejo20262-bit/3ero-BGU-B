import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bg, Flash, Glow, LightRays, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, POWER_IN, SOFT, lerp} from '../components/anim';
import {cam} from '../components/camera';
import {Product} from '../components/Product';
import {Display, MaskReveal, TrackingText} from '../components/Type';
import {ASPECT, C, IMG} from '../theme';

const PW = 760; // ancho del envase en pantalla
const PH = PW * ASPECT.pacha;
const PX = 540 - PW / 2;
const PY = 1010 - PH / 2;

/**
 * ESCENA 3 — PACHA (9–15 s)
 * A: aparición progresiva con luz lateral · B: macro del empaque · C: órbita + salida hacia KALLPA
 */
export const Scene3Pacha: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();

  // ---- cámara
  // A (0–60) plano general; B (60–120) macro sobre el nombre con paneo; C (120–180) plano orbital
  const inMacro = f >= 60 && f < 120;
  const macroS = 2.35;
  const macroPx = PX + PW * lerp(f, [60, 120], [0.36, 0.64], IN_OUT);
  const macroPy = PY + PH * lerp(f, [60, 120], [0.44, 0.5], IN_OUT);
  const transform = inMacro
    ? cam(macroS * lerp(f, [60, 120], [1, 1.06]), macroPx, macroPy, lerp(f, [60, 120], [-2, 1.5]))
    : f < 60
      ? cam(lerp(f, [0, 60], [0.94, 1.02], SOFT), 540, 960)
      : cam(lerp(f, [120, 160], [1.18, 1.0], EXPO_OUT) * lerp(f, [162, 180], [1, 3.2], POWER_IN), 540, lerp(f, [162, 180], [960, 1010]));

  // ---- producto
  const rise = lerp(f, [0, 40], [240, 0], EXPO_OUT);
  const exposure = lerp(f, [2, 50], [0.04, 1], SOFT);
  const rimL = lerp(f, [4, 30], [0, 1], EXPO_OUT);
  const orbit = f >= 120 ? lerp(f, [120, 175], [-18, 14], IN_OUT) : 0;
  const specular = f < 60 ? lerp(f, [20, 60], [-0.3, 1.3]) : f < 120 ? lerp(f, [60, 120], [-0.2, 1.2]) : lerp(f, [120, 175], [1.3, -0.3], IN_OUT);
  const blurOut = lerp(f, [166, 180], [0, 22]);
  const prodOpacity = lerp(f, [164, 173], [1, 0]);

  // luz lateral que barre de izquierda a derecha
  const sideX = lerp(f, [0, 60], [-200, 360], SOFT);

  return (
    <AbsoluteFill>
      <Bg />
      {/* atmósfera verde volumétrica */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 55% at 50% 100%, ${C.pachaDeep}CC 0%, transparent 70%)`, opacity: lerp(f, [0, 40], [0, 1])}} />
      <Glow x={540} y={980} r={760} color={`${C.pachaGreen}55`} opacity={lerp(f, [10, 60], [0, 1])} />
      <Glow x={sideX} y={900} r={520} color="rgba(255,255,240,0.22)" opacity={lerp(f, [0, 20, 100, 120], [0, 1, 1, 0.4])} />
      <LightRays color="208,215,109" opacity={lerp(f, [20, 60], [0, 0.35])} seed="pr" />
      <Particles seed="pachaFar" count={45} color="208,215,109" drift={-0.45} size={[2, 6]} opacity={0.55} />

      <AbsoluteFill style={{transformOrigin: '0 0', transform}}>
        <div style={{position: 'absolute', left: PX, top: PY, perspective: 1800}}>
          <div style={{transform: `translateY(${rise}px) rotateY(${orbit}deg) translateX(${-orbit * 3}px)`, filter: blurOut > 0.2 ? `blur(${blurOut}px)` : undefined, opacity: prodOpacity}}>
            <Product
              src={IMG.pacha}
              width={PW}
              aspect={ASPECT.pacha}
              exposure={exposure}
              rimColor="230,240,170"
              rimLeft={rimL * 0.85}
              rimRight={rimL * 0.35}
              shade={0.4}
              specular={specular}
              specularStrength={0.28}
              reflection={0.22}
              shadow={0.8}
            />
          </div>
        </div>
      </AbsoluteFill>

      <Particles seed="pachaNear" count={14} color="230,240,170" drift={-1.1} size={[6, 14]} opacity={0.45} />
      <Vignette strength={inMacro ? 0.95 : 0.8} />

      {showText && (
        <>
          <AbsoluteFill style={{alignItems: 'center', top: 230}}>
            <MaskReveal start={24} end={58}>
              <Display size={250} color={C.pachaGreen}>
                Pacha
              </Display>
            </MaskReveal>
            <TrackingText text="LIFE WITHIN" start={34} end={58} size={34} style={{marginTop: 18}} />
          </AbsoluteFill>
          <AbsoluteFill style={{alignItems: 'center', top: 1640}}>
            <TrackingText text="INGREDIENTES ANDINOS" start={70} end={118} size={26} color="rgba(244,244,240,0.85)" />
          </AbsoluteFill>
          <AbsoluteFill style={{alignItems: 'center', top: 250}}>
            <MaskReveal start={128} end={164}>
              <Display size={170} color={C.white}>
                Pacha
              </Display>
            </MaskReveal>
            <TrackingText text="LIFE WITHIN" start={136} end={164} size={30} color={C.pachaGreen} style={{marginTop: 14}} />
          </AbsoluteFill>
        </>
      )}

      {/* cortes de cámara */}
      <Flash at={60} len={7} peak={0.45} color={C.pachaGreen} />
      <Flash at={120} len={7} peak={0.35} />
      {/* transición: estallido de energía amarilla hacia KALLPA */}
      {f >= 164 && (
        <BurstToKallpa r={lerp(f, [166, 180], [40, 1400], POWER_IN)} opacity={lerp(f, [164, 168], [0, 1])} />
      )}
    </AbsoluteFill>
  );
};

/** Estallido de energía (degradado puro, sin sombras: se mantiene limpio a cualquier escala) */
const BurstToKallpa: React.FC<{r: number; opacity: number}> = ({r, opacity}) => (
  <div
    style={{
      position: 'absolute',
      left: 540 - r,
      top: 960 - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      opacity,
      background: `radial-gradient(circle, #fff6cf 0%, ${C.kallpaYellow} 38%, ${C.kallpaAmber} 58%, rgba(232,180,55,0.35) 66%, rgba(232,180,55,0) 72%)`,
    }}
  />
);
