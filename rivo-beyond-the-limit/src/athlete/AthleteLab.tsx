import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Athlete} from './Athlete';
import {BikeSilhouette} from './Gear';
import {bikePose, runPose, squatPose, startPose} from './motions';

/** Hoja de pruebas del atleta (solo desarrollo): muestra posturas clave */
export const AthleteLab: React.FC = () => {
  const f = useCurrentFrame();
  const cells = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
  return (
    <AbsoluteFill style={{background: '#8a8f99'}}>
      {cells.map((p, i) => (
        <Athlete key={i} pose={runPose(p + f / 40)} x={140 + (i % 4) * 260} y={330 + Math.floor(i / 4) * 330} scale={1.6} />
      ))}
      {[0, 0.25, 0.5, 0.75].map((c, i) => {
        const b = bikePose(c + f / 30);
        return (
          <Athlete key={'b' + i} pose={b.pose} x={140 + i * 260} y={1050} scale={1.6} helmet between={<BikeSilhouette crank={b.crank} wheelTurns={c * 3} />} />
        );
      })}
      {[0, 0.5, 1].map((d, i) => (
        <Athlete key={'s' + i} pose={squatPose(d).pose} x={150 + i * 230} y={1450} scale={1.6} />
      ))}
      {[0, 0.5, 1].map((g, i) => (
        <Athlete key={'g' + i} pose={startPose(0, g)} x={150 + i * 300} y={1800} scale={1.6} />
      ))}
    </AbsoluteFill>
  );
};
