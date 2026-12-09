import React from 'react';
import {Img, staticFile} from 'remotion';

/**
 * Envase ORIGINAL de RIVO con iluminación de estudio simulada.
 * La foto del producto nunca se deforma: solo se añaden capas de luz
 * (rim light, sombreado cilíndrico, brillo especular) enmascaradas con su silueta.
 */
export const Product: React.FC<{
  src: string;
  width: number;
  aspect: number; // alto / ancho
  rimColor?: string; // 'r,g,b'
  rimLeft?: number; // 0..1
  rimRight?: number; // 0..1
  shade?: number; // sombreado cilíndrico 0..1
  specular?: number | null; // posición del brillo -0.5..1.5 (null = sin brillo)
  specularStrength?: number;
  exposure?: number; // 0..1 (revelado por luz)
  reflection?: number; // opacidad del reflejo en el piso
  shadow?: number; // opacidad de la sombra de contacto
  style?: React.CSSProperties;
}> = ({
  src,
  width,
  aspect,
  rimColor = '255,255,255',
  rimLeft = 0,
  rimRight = 0,
  shade = 0.35,
  specular = null,
  specularStrength = 0.35,
  exposure = 1,
  reflection = 0,
  shadow = 0,
  style,
}) => {
  const h = width * aspect;
  const url = staticFile(src);
  const mask: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    WebkitMaskImage: `url(${url})`,
    WebkitMaskSize: '100% 100%',
    maskImage: `url(${url})`,
    maskSize: '100% 100%',
    pointerEvents: 'none',
  };
  return (
    <div style={{position: 'relative', width, height: h, ...style}}>
      {shadow > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '-8%',
            width: '116%',
            top: h - width * 0.09,
            height: width * 0.18,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 70%)',
            opacity: shadow,
          }}
        />
      )}
      {reflection > 0 && (
        <Img
          src={url}
          style={{
            position: 'absolute',
            left: 0,
            top: h - 2,
            width,
            height: h,
            transform: 'scaleY(-1)',
            opacity: reflection,
            filter: `brightness(${0.75 * exposure}) blur(1.5px)`,
            WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 38%)',
            maskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 38%)',
          }}
        />
      )}
      <Img
        src={url}
        style={{position: 'absolute', inset: 0, width, height: h, filter: exposure < 1 ? `brightness(${exposure})` : undefined}}
      />
      {/* sombreado cilíndrico: da volumen sin tocar el diseño */}
      {shade > 0 && (
        <div
          style={{
            ...mask,
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.25) 16%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.25) 84%, rgba(0,0,0,0.9) 100%)',
            opacity: shade,
          }}
        />
      )}
      {/* rim lights */}
      {(rimLeft > 0 || rimRight > 0) && (
        <div
          style={{
            ...mask,
            mixBlendMode: 'screen',
            background: `linear-gradient(90deg, rgba(${rimColor},${rimLeft}) 0%, rgba(${rimColor},${rimLeft * 0.25}) 5%, rgba(${rimColor},0) 12%, rgba(${rimColor},0) 88%, rgba(${rimColor},${rimRight * 0.25}) 95%, rgba(${rimColor},${rimRight}) 100%)`,
          }}
        />
      )}
      {/* brillo especular que recorre el envase (sugiere rotación orbital) */}
      {specular !== null && (
        <div
          style={{
            ...mask,
            mixBlendMode: 'screen',
            background: `linear-gradient(100deg, rgba(255,255,255,0) ${specular * 100 - 14}%, rgba(255,255,255,${specularStrength}) ${specular * 100}%, rgba(255,255,255,0) ${specular * 100 + 14}%)`,
          }}
        />
      )}
    </div>
  );
};
