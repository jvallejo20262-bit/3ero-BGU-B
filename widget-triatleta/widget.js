// Joaquín Vallejo, triatleta: cuenta regresiva al IRONMAN 70.3 Manta (mar y playa) y sus sesiones de la semana.
const NAME = "Joaquín Vallejo", SPORT = "Triatleta", RACE_NAME = "Ironman 70.3 Manta";
const KINDS = [
  { id: "swim", label: "Natación", icon: "person-simple-swim" },
  { id: "bike", label: "Ciclismo", icon: "person-simple-bike" },
  { id: "run", label: "Carrera", icon: "person-simple-run" },
];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

// Palette: graphite night, bone ink, lime light; the sea and the sand of Manta.
const GROUND = "#0B0C0E", LIME = "#C6FF3D", SKY = "#0F1A2A", SEA = "#14476B", SHALLOW = "#1F7A93", SAND = "#D8C396";
const { t, second, muted, root } = system({ ground: GROUND, well: "#1C1E23", ink: "#EDEDE8", gray: "#EDEDE8B8", accent: LIME, muted: "#EDEDE88C" });

// Race day: Sunday July 18, 2027 (31 weeks from Dec 16, 2026). The 2026 edition was on Sunday July 19.
const RACE = dayAt(2027, 7, 18);
const daysLeft = ctx => RACE - dayOf(ctx.now, ctx.timeZone);
const countdown = ctx => { const n = daysLeft(ctx);
  return n > 1 ? { big: n + " días", line: Math.ceil(n / 7) + " semanas · " + sayDay(RACE, "es", { day: "numeric", month: "short" }) }
    : n === 1 ? { big: "Mañana", line: "Último día de espera" } : n === 0 ? { big: "Hoy", line: "Día de carrera" } : { big: "Ya pasó", line: "Ya fue el " + sayDay(RACE, "es", { day: "numeric", month: "short" }) }; };

// The beach: deep sea with a wave edge, shallow water, then sand. Each Path fills its own frame.
const WAVE = [["M", 0, 0.4], ["C", 0.17, 0, 0.33, 0.8, 0.5, 0.4], ["C", 0.67, 0, 0.83, 0.8, 1, 0.4], ["L", 1, 1], ["L", 0, 1], ["Z"]];
const SHORE = [["M", 0, 0.5], ["C", 0.25, 0.1, 0.5, 0.9, 0.75, 0.45], ["C", 0.85, 0.3, 0.93, 0.35, 1, 0.5], ["L", 1, 1], ["L", 0, 1], ["Z"]];
const beach = (h, o = {}) => VStack({ spacing: 0, maxWidth: "infinity", height: h, label: "Mar y playa de Manta", ...o },
  Path({ d: WAVE, fill: SEA, height: Math.round(h * 0.45), maxWidth: "infinity" }),
  ZStack({ height: Math.round(h * 0.25), maxWidth: "infinity", background: SEA }, Path({ d: SHORE, fill: SHALLOW })),
  ZStack({ maxWidth: "infinity", maxHeight: "infinity", background: SHALLOW }, Path({ d: SHORE, fill: SAND })));
const sun = d => Circle({ fill: LIME, width: d, height: d, label: "Sol" });

// The log: one entry per day, { "2026-12-16": { swim: 1, bike: 0, run: 2 } }
const keyOf = day => { const p = partsOf(day); return p.year + "-" + String(p.month).padStart(2, "0") + "-" + String(p.n).padStart(2, "0"); };
const countOn = (s, day, kind) => (s.log[keyOf(day)] || {})[kind] || 0;
const weekDays = ctx => weekOf(dayOf(ctx.now, ctx.timeZone), 1);
const weekCount = (ctx, kind) => weekDays(ctx).reduce((a, d) => a + countOn(ctx.state, d, kind), 0);
const sessions = n => n + (n === 1 ? " sesión" : " sesiones");
const total = ctx => KINDS.reduce((a, k) => a + weekCount(ctx, k.id), 0);

const LANE = 154;   // the 7 day columns: dots and labels share this width
const lane = (ctx, kind, h) => { const today = dayOf(ctx.now, ctx.timeZone), days = weekDays(ctx);
  return Dots({ data: days.map(d => (countOn(ctx.state, d, kind) > 0 ? 1 : 0)), columns: 7, gap: 0.35, color: LIME, empty: "#EDEDE82E", today: days.indexOf(today), width: LANE, height: h, privacy: true, label: KINDS.find(k => k.id === kind).label + " esta semana" }); };
const addBtn = (k, w, h = w) => Button({ action: "add", args: { kind: k.id } },
  Icon(k.icon, { label: "Sumar " + k.label, font: 17, style: "fill", color: GROUND, width: w, height: h, background: LIME, cornerRadius: 10 }));
const count = (ctx, kind) => t(weekCount(ctx, kind), 15, "bold", { monospacedDigit: true, width: 32, textAlign: "trailing", frameAlign: "trailing", contentTransition: "numericText", privacy: true });
const undoBtn = (ctx, w, h = w) => { const l = ctx.state.last, on = !!l && l.k === keyOf(dayOf(ctx.now, ctx.timeZone));
  return Button({ action: "undo", hidden: !on }, Icon("arrow-bend-up-left", { label: "Deshacer", font: 17, color: "#EDEDE8B8", width: w, height: h, border: { color: "#EDEDE833", width: 1 }, cornerRadius: 10 })); };

widget = {
  layout: 2,
  initialState: { log: {}, last: null }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["add", "undo"] },
  actions: {
    add(ctx, a) { const s = ctx.state, k = keyOf(dayOf(ctx.now, ctx.timeZone)), e = { ...(s.log[k] || {}) }; e[a.kind] = (e[a.kind] || 0) + 1;
      s.log = Object.fromEntries([...Object.entries(s.log).filter(([d]) => d !== k).slice(-59), [k, e]]); s.last = { k, kind: a.kind }; },
    undo(ctx) { const s = ctx.state, l = s.last; if (!l || !s.log[l.k]) return; const e = { ...s.log[l.k] }; e[l.kind] = Math.max(0, (e[l.kind] || 0) - 1); s.log = { ...s.log, [l.k]: e }; s.last = null; },
  },
  render(ctx) {
    const f = ctx.family, c = countdown(ctx), gap = min => Spacer({ minLength: min });
    const big = (font, o = {}) => t(c.big, font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8, ...o });
    if (f === "small") return ZStack({ ...root, fullBleed: true, padding: 0, align: "bottom" }, beach(46),
      ZStack({ ...FULL, align: "topTrailing", padding: { top: 20, horizontal: 20, bottom: 56 } }, sun(20),
        VStack({ align: "leading", spacing: 0, ...FULL }, second("70.3 Manta", 13), big(28), Spacer({ minLength: 0 }), t(NAME, 13, "semibold", { color: LIME }))));
    if (f === "medium") return ZStack({ ...root, fullBleed: true, padding: 0, align: "bottom" }, beach(36),
      HStack({ ...FULL, spacing: 16, align: "top", padding: { top: 16, leading: 20, trailing: 16, bottom: 48 } },
        VStack({ align: "leading", spacing: 0, ...FULL, padding: { top: 4 } }, t(NAME, 15, "semibold", { color: LIME }), Spacer({ minLength: 8 }),
          second(RACE_NAME, 15), big(28)),
        Grid({ spacing: 8 }, GridRow(addBtn(KINDS[0], 40), addBtn(KINDS[1], 40)), GridRow(addBtn(KINDS[2], 40), undoBtn(ctx, 40)))));
    // large, extraLarge, extraWide
    const days = weekDays(ctx), today = dayOf(ctx.now, ctx.timeZone);
    const head = HStack({ spacing: 8 }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, t(NAME, 28, "bold", { minScale: 0.8 }),
      f === "large" ? null : t(SPORT, 17, "semibold", { color: LIME })), VStack({ margin: { trailing: -4 } }, undoBtn(ctx, 32)));
    const card = h => ZStack({ maxWidth: "infinity", height: h, align: "bottom", background: SKY, cornerRadius: f === "extraWide" ? "concentric" : 16, margin: f === "extraWide" ? 0 : { horizontal: -4 } }, beach(Math.round(h * 0.3)),
      HStack({ ...FULL, align: "top", padding: { top: 10, horizontal: 16, bottom: Math.round(h * 0.3) + 4 } },
        VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, t(f === "large" ? SPORT + " · 70.3 Manta" : RACE_NAME, 15, "semibold", { color: "#EDEDE8B8" }), big(34), second(c.line, 15)), sun(28)));
    const letters = HStack({ spacing: 0, width: LANE }, days.map(d => t(sayDay(d, "es", { weekday: "narrow" }).toUpperCase(), 13, d === today ? "bold" : "regular", { color: d === today ? "#EDEDE8" : muted, maxWidth: "infinity", textAlign: "center" })));
    const lanes = VStack({ spacing: 8, maxWidth: "infinity" },
      HStack({ spacing: 12, maxWidth: "infinity" }, Spacer({ minLength: 34, maxWidth: 34 }), letters, Spacer({ minLength: 0 })),
      KINDS.map(k => HStack({ spacing: 12, height: 32, maxWidth: "infinity" }, addBtn(k, 34, 32), lane(ctx, k.id, 22), Spacer({ minLength: 0 }), count(ctx, k.id))));
    const first = days[0] - 21, month = KINDS.map(k => HStack({ spacing: 12, height: 24 }, Icon(k.icon, { label: k.label, font: 17, style: "fill", color: LIME, width: 34 }),
      Dots({ data: daysFrom(first, 28).map(d => (d > today ? 0 : countOn(ctx.state, d, k.id) > 0 ? 1 : 0)), columns: 28, gap: 0.3, color: LIME, empty: "#EDEDE82E", today: today - first, height: 8, maxWidth: "infinity", privacy: true, label: k.label + ", 4 semanas" }),
      t(daysFrom(first, 28).reduce((a, d) => a + countOn(ctx.state, d, k.id), 0), 15, "bold", { monospacedDigit: true, width: 32, textAlign: "trailing", frameAlign: "trailing", privacy: true })));
    const four = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("Últimas 4 semanas", 15), VStack({ spacing: 6, maxWidth: "infinity" }, month));
    if (f === "extraWide") return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL }, head, gap(12), card(200)),
      VStack({ align: "leading", spacing: 0, ...FULL }, lanes, gap(16), four));
    return VStack({ ...root, align: "leading", spacing: 0 }, head, gap(8), card(f === "extraLarge" ? 170 : 132), gap(8), lanes, f === "extraLarge" ? [gap(20), four] : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = daysLeft(ctx); return VStack({ spacing: 0 }, Text(n > 0 ? String(n) : "70.3", { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 }), Text(n > 0 ? "días" : "Manta", { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(RACE_NAME, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text(countdown(ctx).big, { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(countdown(ctx).line, { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => { const n = daysLeft(ctx); return Text(n > 0 ? "70.3 Manta en " + n + " días" : "70.3 Manta: " + countdown(ctx).big, { lineLimit: 1, minScale: 0.6 }); },
  },
};
