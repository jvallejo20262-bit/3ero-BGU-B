// Canción y frase del día: una canción para escuchar y una frase corta, con un botón para cambiar.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const SONGS = [["Ojitos lindos", "Bad Bunny"], ["Tusa", "Karol G"], ["Despacito", "Luis Fonsi"], ["La bicicleta", "Carlos Vives"],
  ["Vivir mi vida", "Marc Anthony"], ["Blinding Lights", "The Weeknd"], ["Flowers", "Miley Cyrus"], ["Bohemian Rhapsody", "Queen"],
  ["Limón y sal", "Julieta Venegas"], ["Labios compartidos", "Maná"], ["De música ligera", "Soda Stereo"], ["Nuestro juramento", "Julio Jaramillo"],
  ["Shape of You", "Ed Sheeran"], ["Bailando", "Enrique Iglesias"], ["Un x100to", "Grupo Frontera"], ["Levitating", "Dua Lipa"],
  ["Mi gente", "J Balvin"], ["Clocks", "Coldplay"], ["Rayando el sol", "Maná"], ["Corazón espinado", "Santana y Maná"]];
const QUOTES = [["Sin música, la vida sería un error.", "Nietzsche"], ["Donde fallan las palabras, habla la música.", "Andersen"],
  ["Todo parece imposible hasta que se hace.", "Mandela"], ["Se hace camino al andar.", "Machado"],
  ["Hoy es un buen día para empezar.", "Anónimo"], ["El secreto de salir adelante es comenzar.", "Mark Twain"],
  ["Haz que los días cuenten.", "M. Ali"], ["Pequeños pasos también te llevan lejos.", "Anónimo"]];

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const ACCENT = P("#1B3D9C", "#ADC7FF");
const { t, second, main, quiet, round, pair, box, root } = system({ ground: P("#C0D4FE", "#152448"), well: P("#A8C4FE", "#21335E"), ink: P("#111E3B", "#ECF2FE"), gray: P("#111E3BBF", "#ECF2FEB8"), accent: ACCENT, muted: P("#111E3BB8", "#ECF2FE9E") });

const pick = (ctx, k = 0) => { const d = dayOf(ctx.now, ctx.timeZone), s = (ctx.state.skip || 0) + k; return { i: (d + s) % SONGS.length, song: SONGS[(d + s) % SONGS.length], quote: QUOTES[(d * 3 + s) % QUOTES.length] }; };
const spotify = s => "https://open.spotify.com/search/" + encodeURIComponent(s[0] + " " + s[1]);
// the equalizer: bars of fixed heights for each song
const bars = (seed, n, w, h, gap) => { const r = dice(seed * 97 + 13); return HStack({ align: "bottom", spacing: gap, height: h, label: "Ecualizador" }, Array.from({ length: n }, () => Capsule({ fill: ACCENT, width: w, height: Math.max(w, (0.25 + 0.75 * r()) * h) }))); };
const song = (s, font, lines, o = {}) => Link(spotify(s), t(s[0], font, "bold", { lineLimit: lines, ...LEFT, ...o }));
const said = q => "«" + q[0] + "» — " + q[1];

widget = {
  layout: 2,
  initialState: { skip: 0 }, refreshMinutes: 720,
  actions: { next(ctx) { ctx.state.skip = ((ctx.state.skip || 0) + 1) % (SONGS.length * QUOTES.length); } },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, { i, song: s, quote: q } = pick(ctx), col = { ...root, align: "leading", spacing: 0 }, gap = min => Spacer({ minLength: min });
    const corner = (size, label) => VStack({ margin: { top: -4, trailing: -4 } }, round("shuffle", label, "next", undefined, { width: size, height: size, background: { color: ACCENT, opacity: 0.15 }, clip: "circle", color: ACCENT }));
    if (f === "small") return ZStack({ ...root, align: "topTrailing" },
      VStack({ align: "leading", spacing: 0, ...FULL },
        bars(i, 7, 6, 32, 4), gap(8),
        t(s[0], 17, "bold", { lineLimit: 2, ...LEFT }), second(s[1], 15, { minScale: 0.8, padding: { top: 6 }, ...LEFT })),
      corner(36, "Otra canción"));
    if (f === "medium") return HStack({ ...root, spacing: 16, align: "top" },
      VStack({ align: "leading", spacing: 0, width: 150, maxHeight: "infinity" },
        bars(i, 9, 9, 28, 6), gap(8),
        Link(spotify(s), VStack({ align: "leading", spacing: 8, ...LEFT }, t(s[0], 20, "bold", { lineLimit: 2, ...LEFT }), second(s[1], 15, { minScale: 0.8, ...LEFT })))),
      box({ ...FULL, spacing: 4, margin: { top: -4, bottom: -4, trailing: -4 }, cornerRadius: "concentric" },
        t(q[0], 13, "semibold", { lineLimit: 4, ...LEFT }), Spacer(),
        HStack({ spacing: 4 }, second(q[1], 13, { minScale: 0.8 }), Spacer(), VStack({ margin: { trailing: -4, bottom: -4 } }, round("shuffle", "Otra canción y frase", "next", undefined, { color: ACCENT })))));
    const wide = f === "extraWide", xl = f === "extraLarge";
    const top = [bars(i, wide ? 14 : 18, wide ? 12 : 9, 48, wide ? 9 : 7.5), Spacer({ minLength: 12, maxHeight: 12 }),
      second("Canción del día"), song(s, 28, 1, { minScale: 0.7, padding: { top: 2 } }), second(s[1], 17, LEFT)];
    const quoteBox = box({ ...LEFT, spacing: 6, margin: wide ? 0 : { horizontal: -4 }, cornerRadius: wide ? "concentric" : 16, padding: { horizontal: 16, vertical: 12 } },
      t(q[0], 17, "semibold", { lineLimit: 3, ...LEFT }), second(q[1], 15));
    const button = VStack({ margin: { horizontal: -4, bottom: -4 } }, main("Otra canción", "next", undefined, { icon: "shuffle", ...WIDE }));
    const next = n => [second("Después suenan"), Spacer({ minLength: 12, maxHeight: 12 }), VStack({ align: "leading", spacing: 14 }, Array.from({ length: n }, (_, k) => pick(ctx, k + 1).song).map(x => Link(spotify(x), HStack({ spacing: 12, ...WIDE }, pair(x[0], x[1]), Icon("play", { font: 17, style: "fill", color: ACCENT, label: "Escuchar " + x[0] })))))];
    if (wide) return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL }, top, gap(16), button),
      VStack({ align: "leading", spacing: 0, ...FULL }, quoteBox, gap(16), next(3)));
    return VStack(col, top, Spacer({ minLength: 16, maxHeight: 16 }), quoteBox,
      xl ? [Spacer({ minLength: 20, maxHeight: 20 }), next(3)] : null, gap(12), button);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("music-note", { font: 20, style: "fill", label: "Canción del día" }), Text("Hoy", { font: 13, weight: "semibold" })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("music-note", { font: 14, style: "fill" }), Text("Canción del día", { font: 15, weight: "semibold" })),
      Text(pick(ctx).song[0], { font: 15, lineLimit: 1, minScale: 0.6 }), Text(pick(ctx).song[1], { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text("♪ " + pick(ctx).song[0], { lineLimit: 1, minScale: 0.6 }),
  },
};
