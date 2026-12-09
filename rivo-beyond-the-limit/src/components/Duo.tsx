import React from 'react';
import {Product} from './Product';
import {ASPECT, IMG} from '../theme';

/** PACHA + KALLPA sobre piso de estudio brillante, alineados a la misma base. */
export const Duo: React.FC<{
  floorY: number;
  pachaW: number;
  kallpaW: number;
  gap: number;
  exposureP?: number;
  exposureK?: number;
  specular?: number | null;
  riseP?: number;
  riseK?: number;
}> = ({floorY, pachaW, kallpaW, gap, exposureP = 1, exposureK = 1, specular = null, riseP = 0, riseK = 0}) => {
  const pH = pachaW * ASPECT.pacha;
  const kH = kallpaW * ASPECT.kallpa;
  const total = pachaW + gap + kallpaW;
  const x0 = 540 - total / 2;
  return (
    <>
      <div style={{position: 'absolute', left: x0, top: floorY - pH + riseP}}>
        <Product
          src={IMG.pacha}
          width={pachaW}
          aspect={ASPECT.pacha}
          rimColor="225,236,160"
          rimLeft={0.9}
          rimRight={0.15}
          shade={0.38}
          exposure={exposureP}
          specular={specular}
          specularStrength={0.25}
          reflection={0.28}
          shadow={0.9}
        />
      </div>
      <div style={{position: 'absolute', left: x0 + pachaW + gap, top: floorY - kH + riseK}}>
        <Product
          src={IMG.kallpa}
          width={kallpaW}
          aspect={ASPECT.kallpa}
          rimColor="255,214,120"
          rimLeft={0.15}
          rimRight={0.9}
          shade={0.38}
          exposure={exposureK}
          specular={specular === null ? null : specular - 0.25}
          specularStrength={0.25}
          reflection={0.28}
          shadow={0.9}
        />
      </div>
    </>
  );
};
