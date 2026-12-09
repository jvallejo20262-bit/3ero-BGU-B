// "UN DÍA CON RIVO" — línea de tiempo (30 fps, 120 BPM: 1 tiempo = 15 frames)
// Sincronizada con scripts/generate_audio_reel.py
export const REEL_FPS = 30;
export const REEL_DURATION = 32 * REEL_FPS; // 960
export const BEAT = 15;

const s = (a: number, b: number) => ({from: Math.round(a * REEL_FPS), dur: Math.round((b - a) * REEL_FPS)});

export const REEL = {
  hook: s(0, 3),
  moments: [s(3, 7), s(7, 11), s(11, 15), s(15, 19), s(19, 23)],
  hero: s(23, 28),
  end: s(28, 32),
};

export type Moment = {
  clip: string;
  time: string;
  label: string;
  product: 'pacha' | 'kallpa';
  claim: string[]; // frases tomadas de las piezas oficiales de RIVO
  entry: 'punch' | 'whip';
  dayPos: number; // 0..1 posición en la barra del día
};

export const MOMENTS: Moment[] = [
  {clip: 'footage/ciudad.mp4', time: '07:30', label: 'EN LA CIUDAD', product: 'kallpa', claim: ['Energía que se sostiene', 'en el tiempo.'], entry: 'punch', dayPos: 0.1},
  {clip: 'footage/oficina.mp4', time: '10:00', label: 'EN EL TRABAJO', product: 'kallpa', claim: ['Potencia tu enfoque', 'durante el día.'], entry: 'whip', dayPos: 0.3},
  {clip: 'footage/bici.mp4', time: '15:00', label: 'AL AIRE LIBRE', product: 'pacha', claim: ['Fortalece tu', 'sistema inmune.'], entry: 'punch', dayPos: 0.55},
  {clip: 'footage/gym.mp4', time: '18:30', label: 'EN EL ENTRENAMIENTO', product: 'kallpa', claim: ['Energía limpia, estable', 'y sostenida.'], entry: 'whip', dayPos: 0.75},
  {clip: 'footage/yoga.mp4', time: '21:00', label: 'EN TU DESCANSO', product: 'pacha', claim: ['Favorece tu', 'equilibrio interno.'], entry: 'punch', dayPos: 0.95},
];
