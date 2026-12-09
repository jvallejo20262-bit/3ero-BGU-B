import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bg, Flash, Glow, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, SOFT, lerp} from '../components/anim';
import {cam} from '../components/camera';
import {Product} from '../components/Product';
import {Display, TrackingText} from '../components/Type';
import {ASPECT, C, FONT_DISPLAY, IMG} from '../theme';

const KW = 540;
const KH = KW * ASPECT.kallpa;
const KX = 540 - KW / 2;
const KY = 1000 - KH / 2;

/**
 * ESCENA 4 — KALLPA (15–21 s)
 * Lenguaje propio: energía ascendente, luz cálida, ángulo holandés, tipografía gigante detrás del envase.
 */
export const Scene4Kallpa: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();

  // el estallido amarillo de la escena anterior se contrae hasta ser el halo del producto
  const burst = lerp(f, [0, 18], [1, 0], EXPO_OUT);
  const inMacro = f >= 66 && f < 126;

  const transform = inMacro
    ? cam(
        2.3 * lerp(f, [66, 126], [1, 1.05]),
        KX + KW * 0.5,
        KY + KH * lerp(f, [66, 126], [0.33, 0.6], IN_OUT),
        lerp(f, [66, 126], [-4, -1]),
      )
    : f < 66
      ? cam(lerp(f, [0, 66], [1.08, 1.0], SOFT), 540, 960)
      : cam(lerp(f, [126, 166], [1.22, 1.0], EXPO_OUT), 540, 960);

  const tilt = f < 66 ? lerp(f, [0, 40], [-24, -7], EXPO_OUT) : f < 126 ? 0 : lerp(f, [126, 170], [-7, 0], EXPO_OUT);
  const drop = lerp(f, [0, 30], [-380, 0], EXPO_OUT);
  const orbit = f >= 126 ? lerp(f, [126, 178], [16, -12], IN_OUT) : 0;
  const specular = f < 66 ? lerp(f, [10, 60], [1.3, -0.3]) : f < 126 ? lerp(f, [66, 126], [1.2, -0.2]) : lerp(f, [126, 178], [-0.3, 1.3], IN_OUT);
  const bigType = lerp(f, [6, 30], [0, 1], EXPO_OUT);
  const endDim = lerp(f, [168, 180], [1, 0.0]);

  return (
    <AbsoluteFill>
      <Bg color="#070503" />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 60% at 50% 105%, ${C.kallpaAmber}88 0%, transparent 70%)`}} />
      <Glow x={540} y={960} r={800} color={`${C.kallpaYellow}55`} />
      {/* streaks de energía ascendente */}
      <Particles seed="kStreak" count={55} color="254,224,112" drift={-7} sway={4} size={[2, 4]} streak={14} opacity={0.6} />

      <AbsoluteFill style={{transformOrigin: '0 0', transform, opacity: endDim}}>
        {/* tipografía gigante detrás del envase */}
        {showText && (
          <div
            style={{
              position: 'absolute',
              top: 560,
              left: -200,
              width: 1480,
              textAlign: 'center',
              fontFamily: FONT_DISPLAY,
              fontSize: 430,
              lineHeight: 1,
              color: 'transparent',
              WebkitTextStroke: `3px ${C.kallpaYellow}`,
              opacity: bigType * (inMacro ? 0 : 0.55),
              transform: `scale(${lerp(f, [0, 180], [1.12, 1])}) rotate(${f < 66 ? -7 : 0}deg)`,
              letterSpacing: lerp(f, [0, 66], [0.08, 0.02], EXPO_OUT) + 'em',
            }}
          >
            KALLPA
          </div>
        )}
        <div style={{position: 'absolute', left: KX, top: KY, perspective: 1600}}>
          <div style={{transform: `translateY(${drop}px) rotate(${tilt}deg) rotateY(${orbit}deg) translateX(${-orbit * 2.5}px)`}}>
            <Product
              src={IMG.kallpa}
              width={KW}
              aspect={ASPECT.kallpa}
              rimColor="255,214,120"
              rimLeft={0.45}
              rimRight={0.95}
              shade={0.42}
              specular={specular}
              specularStrength={0.3}
              reflection={0.2}
              shadow={0.85}
            />
          </div>
        </div>
      </AbsoluteFill>

      <Particles seed="kNear" count={12} color="255,240,190" drift={-2.5} size={[6, 12]} opacity={0.4} />
      <Vignette strength={inMacro ? 0.95 : 0.82} />

      {showText && (
        <>
          <AbsoluteFill style={{alignItems: 'center', top: 1560}}>
            <TrackingText text="ENERGY WITHIN" start={22} end={64} size={38} weight={700} color={C.kallpaYellow} />
          </AbsoluteFill>
          <AbsoluteFill style={{alignItems: 'center', top: 1600}}>
            <TrackingText text="ENERGÍA QUE SE SOSTIENE" start={134} end={176} size={28} />
            <TrackingText text="EN EL TIEMPO." start={140} end={176} size={28} style={{marginTop: 14}} />
          </AbsoluteFill>
          <AbsoluteFill style={{alignItems: 'center', top: 250, opacity: endDim}}>
            <div style={{opacity: lerp(f, [130, 142], [0, 1])}}>
              <Display size={170} color={C.kallpaYellow}>
                Kallpa
              </Display>
            </div>
          </AbsoluteFill>
        </>
      )}

      {/* el estallido que llega desde PACHA */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, #fff6cf 0%, ${C.kallpaYellow} 40%, ${C.kallpaAmber} 100%)`, opacity: burst}} />
      <Flash at={66} len={7} peak={0.4} color={C.kallpaYellow} />
      <Flash at={126} len={7} peak={0.35} />
    </AbsoluteFill>
  );
};
