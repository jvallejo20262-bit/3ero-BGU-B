// Línea de tiempo maestra (30 fps). Sincronizada con scripts/generate_audio.py
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 35 * FPS; // 1050

const s = (a: number, b: number) => ({from: Math.round(a * FPS), dur: Math.round((b - a) * FPS)});

export const SCENES = {
  beginning: s(0, 4),
  process: s(4, 9),
  pacha: s(9, 15),
  kallpa: s(15, 21),
  hero: s(21, 29),
  brand: s(29, 35),
};
