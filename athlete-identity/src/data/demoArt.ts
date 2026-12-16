/**
 * Imágenes de demostración generadas en SVG (no son fotos reales de nadie).
 * Llevan la marca "DEMO" para que se vea claramente que hay que reemplazarlas.
 */

const SIZES = { portrait: [800, 1100], landscape: [1200, 800], square: [900, 900] } as const;

type Ratio = keyof typeof SIZES;

const rand = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const PALETTES = [
  ["#0B0B0D", "#1C1F26", "#C6FF3D"],
  ["#0A0A0B", "#2A1A12", "#FF6A2B"],
  ["#08090C", "#13202B", "#5BC8FF"],
  ["#0B0B0B", "#222222", "#EDEDE8"],
  ["#0A0B0A", "#18231A", "#9DFF7A"],
  ["#0C0A0E", "#241634", "#C59BFF"],
];

export function demoArt(seed: number, label: string, ratio: Ratio = "portrait"): string {
  const [w, h] = SIZES[ratio];
  const r = rand(seed * 7919 + 17);
  const [bg, mid, glow] = PALETTES[seed % PALETTES.length];
  const cx = Math.round(w * (0.3 + r() * 0.4));
  const cy = Math.round(h * (0.25 + r() * 0.4));
  const lanes = Array.from({ length: 7 }, (_, i) => {
    const y = h * 0.55 + i * h * 0.07;
    const skew = (r() - 0.5) * 120;
    return `<path d="M-50 ${y} C ${w * 0.3} ${y - 60 + skew}, ${w * 0.7} ${y + 40}, ${w + 50} ${y - 30}" stroke="${glow}" stroke-opacity="${0.05 + i * 0.025}" stroke-width="${1 + i * 0.6}" fill="none"/>`;
  }).join("");
  const ticks = Array.from({ length: 40 }, (_, i) => {
    const x = (w / 40) * i + 20;
    const th = i % 5 === 0 ? 18 : 8;
    return `<rect x="${x}" y="${h - 70}" width="1.5" height="${th}" fill="${glow}" fill-opacity="${i % 5 === 0 ? 0.6 : 0.25}"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
<radialGradient id="g" cx="${cx}" cy="${cy}" r="${Math.max(w, h) * 0.75}" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="${glow}" stop-opacity="0.55"/><stop offset="0.25" stop-color="${mid}"/><stop offset="1" stop-color="${bg}"/>
</radialGradient>
<linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></linearGradient>
</defs>
<rect width="${w}" height="${h}" fill="url(#g)"/>
${lanes}
<rect width="${w}" height="${h}" fill="url(#v)"/>
${ticks}
<text x="24" y="44" font-family="monospace" font-size="20" letter-spacing="4" fill="${glow}" fill-opacity="0.9">DEMO · ${label.toUpperCase()}</text>
<text x="24" y="${h - 24}" font-family="monospace" font-size="16" letter-spacing="3" fill="#EDEDE8" fill-opacity="0.55">REEMPLAZA ESTA IMAGEN EN EL PANEL ADMIN</text>
</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/** Wordmark de sponsor de demostración (marca inventada, sin logos reales). */
export function demoLogo(name: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><text x="160" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="40" letter-spacing="2" fill="#EDEDE8">${name.toUpperCase()}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
