import type { AthleteProfile } from "../types";
import { demoArt, demoLogo } from "./demoArt";

/**
 * DATOS DE DEMOSTRACIÓN.
 * Nada de esto es real: nombre, cifras, eventos y marcas son de ejemplo.
 * Mientras `isDemo` sea true, el widget muestra la etiqueta "DEMO".
 */

const inDays = (days: number, hour = 7) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
};

export function createDemoProfile(): AthleteProfile {
  return {
    version: 1,
    isDemo: true,
    accent: "#C6FF3D",
    identity: {
      firstName: "Atleta",
      lastName: "Demo",
      disciplines: ["Trail running", "Ruta"],
      city: "Quito",
      country: "Ecuador",
      motto: "Cada kilómetro cuenta una historia.",
      bio: "Texto de ejemplo. Escribe aquí quién eres, qué corres y hacia dónde vas. Todo se edita desde el panel admin.",
      heroPhoto: demoArt(1, "Foto principal", "portrait"),
      category: "Categoría demo",
      bib: "07",
    },
    performance: {
      competitions: 42,
      podiums: 12,
      distanceKm: 18400,
      wins: 5,
      personalBests: [
        { id: "pb1", label: "10K", value: "00:00", event: "Ejemplo — reemplazar", date: "", isRecord: false },
        { id: "pb2", label: "21K", value: "0:00:00", event: "Ejemplo — reemplazar", date: "", isRecord: true },
        { id: "pb3", label: "42K", value: "0:00:00", event: "Ejemplo — reemplazar", date: "", isRecord: false },
      ],
    },
    journey: [
      { id: "j1", year: "2014", kind: "start", title: "El primer kilómetro", text: "Ejemplo: cómo empezó todo." },
      { id: "j2", year: "2016", kind: "race", title: "Primera competencia", text: "Ejemplo: tu primera carrera oficial." },
      { id: "j3", year: "2018", kind: "podium", title: "Primer podio", text: "Ejemplo: el día que subiste al cajón." },
      { id: "j4", year: "2021", kind: "achievement", title: "Logro importante", text: "Ejemplo: un hito que te cambió." },
      { id: "j5", year: "2025", kind: "goal", title: "Gran objetivo", text: "Ejemplo: la meta que persigues." },
      { id: "j6", year: "Próximo", kind: "next", title: "Próximo desafío", text: "Ejemplo: lo que viene." },
    ],
    photos: [
      { id: "p1", src: demoArt(2, "Competition", "landscape"), caption: "Foto demo — competencia", category: "competition", ratio: "landscape", demo: true },
      { id: "p2", src: demoArt(3, "Training", "portrait"), caption: "Foto demo — entrenamiento", category: "training", ratio: "portrait", demo: true },
      { id: "p3", src: demoArt(4, "Lifestyle", "square"), caption: "Foto demo — lifestyle", category: "lifestyle", ratio: "square", demo: true },
      { id: "p4", src: demoArt(5, "Behind the scenes", "portrait"), caption: "Foto demo — detrás de cámaras", category: "bts", ratio: "portrait", demo: true },
      { id: "p5", src: demoArt(6, "Training", "landscape"), caption: "Foto demo — series en pista", category: "training", ratio: "landscape", demo: true },
      { id: "p6", src: demoArt(7, "Competition", "portrait"), caption: "Foto demo — línea de meta", category: "competition", ratio: "portrait", demo: true },
      { id: "p7", src: demoArt(8, "Lifestyle", "landscape"), caption: "Foto demo — recuperación", category: "lifestyle", ratio: "landscape", demo: true },
      { id: "p8", src: demoArt(9, "Competition", "square"), caption: "Foto demo — salida", category: "competition", ratio: "square", demo: true },
    ],
    instagram: {
      mode: "manual",
      username: "tu_usuario",
      bio: "Bio de ejemplo. Conecta tu cuenta o escribe tu bio en el panel.",
      followers: undefined,
      posts: undefined,
      manualPosts: [],
      api: {
        appId: "",
        redirectUri: typeof window !== "undefined" ? window.location.origin + window.location.pathname : "",
        tokenEndpoint: "",
        status: "pending",
      },
    },
    sponsors: [
      { id: "s1", name: "Marca Demo", logo: demoLogo("Marca Demo"), url: "", type: "Patrocinador principal" },
      { id: "s2", name: "Nutri Demo", logo: demoLogo("Nutri Demo"), url: "", type: "Nutrición" },
      { id: "s3", name: "Gear Demo", logo: demoLogo("Gear Demo"), url: "", type: "Equipamiento" },
    ],
    races: [
      { id: "r1", name: "Carrera Demo 21K", date: inDays(24), location: "Quito, Ecuador", discipline: "Ruta", distance: "21 km" },
      { id: "r2", name: "Trail Demo", date: inDays(68, 6), location: "Cotopaxi, Ecuador", discipline: "Trail", distance: "42 km" },
    ],
    contact: {
      instagram: "",
      email: "",
      whatsapp: "",
      website: "",
      proposalsEmail: "",
    },
  };
}

/** Perfil vacío para empezar con datos reales (sin nada inventado). */
export function createEmptyProfile(): AthleteProfile {
  const demo = createDemoProfile();
  return {
    ...demo,
    isDemo: false,
    identity: { firstName: "", lastName: "", disciplines: [], city: "", country: "", motto: "", bio: "", heroPhoto: "", category: "", bib: "" },
    performance: { competitions: null, podiums: null, distanceKm: null, wins: null, personalBests: [] },
    journey: [],
    photos: [],
    instagram: { ...demo.instagram, username: "", bio: "", manualPosts: [] },
    sponsors: [],
    races: [],
  };
}
