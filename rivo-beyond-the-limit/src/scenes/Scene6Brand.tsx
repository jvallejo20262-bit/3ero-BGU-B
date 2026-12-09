import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Flash, Glow, Particles, Vignette} from '../components/Atmosphere';
import {EXPO_OUT, IN_OUT, SOFT, lerp} from '../components/anim';
import {Duo} from '../components/Duo';
import {Display, MaskReveal, TrackingText} from '../components/Type';
import {ASPECT, C, IMG} from '../theme';

const LOGO_W = 500;
const LOGO_H = LOGO_W * ASPECT.logo;

/** ESCENA 6 — BRAND REVEAL (29–35 s) */
export const Scene6Brand: React.FC<{showText: boolean}> = ({showText}) => {
  const f = useCurrentFrame();
  const logoTop = showText ? 300 : 430;
  const wipe = lerp(f, [4, 34], [0, 112], IN_OUT);
  const logoScale = lerp(f, [4, 60], [1.1, 1], EXPO_OUT);
  const sweep = lerp(f, [110, 150], [-0.3, 1.3], IN_OUT);
  const end = lerp(f, [166, 180], [1, 0]);
  const floor = showText ? 1390 : 1430;

  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{opacity: end}}>
        <Glow x={300} y={floor - 160} r={560} color={`${C.pachaGreen}44`} />
        <Glow x={800} y={floor - 200} r={560} color={`${C.kallpaYellow}44`} />
        <Glow x={540} y={logoTop + LOGO_H / 2} r={520} color="rgba(255,255,255,0.10)" opacity={lerp(f, [10, 50], [0, 1])} />
        <Particles seed="brand" count={45} color="255,250,235" drift={-0.25} size={[2, 4]} opacity={0.4} />
        <Vignette strength={0.8} />

        {/* logotipo original, revelado por barrido de luz */}
        <div
          style={{
            position: 'absolute',
            left: 540 - LOGO_W / 2,
            top: logoTop,
            width: LOGO_W,
            height: LOGO_H,
            transform: `scale(${logoScale})`,
            WebkitMaskImage: `linear-gradient(90deg, #000 ${wipe - 12}%, transparent ${wipe}%)`,
            maskImage: `linear-gradient(90deg, #000 ${wipe - 12}%, transparent ${wipe}%)`,
          }}
        >
          <Img src={staticFile(IMG.logoWhite)} style={{width: LOGO_W, height: LOGO_H}} />
          {/* destello que recorre el logo */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              WebkitMaskImage: `url(${staticFile(IMG.logoWhite)})`,
              WebkitMaskSize: '100% 100%',
              background: `linear-gradient(100deg, transparent ${sweep * 100 - 12}%, ${C.kallpaYellow} ${sweep * 100}%, transparent ${sweep * 100 + 12}%)`,
            }}
          />
        </div>

        {showText && (
          <AbsoluteFill style={{alignItems: 'center', top: logoTop + LOGO_H + 90}}>
            <MaskReveal start={36}>
              <Display size={128}>Beyond the limit.</Display>
            </MaskReveal>
          </AbsoluteFill>
        )}

        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [14, 40], [0, 1], SOFT)}}>
          <Duo
            floorY={floor}
            pachaW={400}
            kallpaW={286}
            gap={30}
            riseP={lerp(f, [14, 50], [60, 0], EXPO_OUT)}
            riseK={lerp(f, [20, 56], [60, 0], EXPO_OUT)}
            specular={lerp(f, [110, 150], [-0.4, 1.5], IN_OUT)}
          />
        </div>

        {showText && (
          <AbsoluteFill style={{alignItems: 'center', top: floor + 140}}>
            <TrackingText text="YOUR PERFORMANCE" start={78} size={34} weight={300} from={0.7} to={0.3} />
            <TrackingText text="HAS NO LIMITS." start={86} size={34} weight={700} from={0.7} to={0.3} color={C.pachaGreen} style={{marginTop: 12}} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <Flash at={0} len={16} peak={1} />
    </AbsoluteFill>
  );
};
