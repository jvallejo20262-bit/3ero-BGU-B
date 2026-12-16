/**
 * Modelo de datos del perfil del atleta.
 * Todo lo que se ve en el widget sale de aquí y se edita desde el panel admin.
 */

export type PhotoCategory = "training" | "competition" | "lifestyle" | "bts";

export const PHOTO_CATEGORIES: { id: PhotoCategory; label: string }[] = [
  { id: "training", label: "Training" },
  { id: "competition", label: "Competition" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "bts", label: "Behind the Scenes" },
];

/** `src` puede ser una URL (https://…), un data URI o "idb:<id>" (foto subida, guardada en IndexedDB). */
export interface Photo {
  id: string;
  src: string;
  caption: string;
  category: PhotoCategory;
  /** Colección libre creada por el atleta (p. ej. "Maratón 2025"). */
  collection?: string;
  /** Proporción con la que se pinta en la galería. */
  ratio: "portrait" | "landscape" | "square";
  /** Marcada como foto de demostración. */
  demo?: boolean;
}

export interface PersonalBest {
  id: string;
  label: string; // "10K", "Media maratón"
  value: string; // "38:42"
  event?: string;
  date?: string; // ISO yyyy-mm-dd
  isRecord?: boolean; // récord personal / nacional / de categoría
}

export type JourneyKind = "start" | "race" | "podium" | "goal" | "achievement" | "next";

export const JOURNEY_KINDS: { id: JourneyKind; label: string }[] = [
  { id: "start", label: "Inicio deportivo" },
  { id: "race", label: "Primeras competencias" },
  { id: "podium", label: "Podio" },
  { id: "goal", label: "Gran objetivo" },
  { id: "achievement", label: "Logro importante" },
  { id: "next", label: "Próximo desafío" },
];

export interface JourneyItem {
  id: string;
  year: string;
  title: string;
  text: string;
  kind: JourneyKind;
}

export interface Sponsor {
  id: string;
  name: string;
  /** Logo: URL, data URI o "idb:<id>". Vacío = se muestra el nombre como wordmark. */
  logo?: string;
  url?: string;
  type: string; // "Patrocinador principal", "Equipamiento", "Nutrición"…
}

export interface Race {
  id: string;
  name: string;
  date: string; // ISO local "2027-04-18T07:00"
  location: string;
  discipline: string;
  distance: string;
}

export interface ManualPost {
  id: string;
  image: string; // URL, data URI o "idb:<id>"
  url: string; // enlace a la publicación en Instagram
  caption: string;
  isReel: boolean;
}

export type InstagramStatus = "connected" | "pending" | "error";

/** Datos que devuelve la API (se guardan como caché para mostrarlos sin volver a pedirlos). */
export interface InstagramApiProfile {
  username: string;
  name?: string;
  biography?: string;
  profilePictureUrl?: string;
  followersCount?: number;
  mediaCount?: number;
}

export interface InstagramApiMedia {
  id: string;
  caption?: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  mediaProductType?: string; // "REELS", "FEED"…
  mediaUrl?: string;
  thumbnailUrl?: string;
  permalink: string;
  timestamp: string;
}

export interface InstagramConfig {
  /** "api" = Instagram Graph API; "manual" = publicaciones cargadas a mano. */
  mode: "api" | "manual";
  // Datos manuales (también sirven de respaldo si la API falla)
  username: string;
  profilePic?: string;
  bio: string;
  followers?: number;
  posts?: number;
  manualPosts: ManualPost[];
  // Integración real
  api: {
    appId: string; // Instagram App ID (Meta for Developers)
    redirectUri: string;
    tokenEndpoint: string; // tu backend que cambia `code` por token (ver server/)
    accessToken?: string;
    tokenExpiresAt?: number;
    status: InstagramStatus;
    lastSync?: number;
    error?: string;
    profile?: InstagramApiProfile;
    media?: InstagramApiMedia[];
  };
}

export interface Contact {
  instagram: string; // usuario sin @
  email: string;
  whatsapp: string; // número con código de país, solo dígitos
  website: string;
  proposalsEmail: string; // correo para patrocinios / propuestas
}

export interface Identity {
  firstName: string;
  lastName: string;
  disciplines: string[];
  city: string;
  country: string;
  motto: string;
  bio: string;
  heroPhoto: string;
  category: string; // categoría deportiva: "Élite", "Sub-23", "Master 35"…
  bib?: string; // dorsal / número
}

export interface Performance {
  competitions: number | null;
  podiums: number | null;
  distanceKm: number | null;
  wins: number | null;
  personalBests: PersonalBest[];
}

export interface AthleteProfile {
  version: 1;
  /** true mientras el perfil tenga datos de demostración. */
  isDemo: boolean;
  accent: string; // color de acento en hex
  identity: Identity;
  performance: Performance;
  journey: JourneyItem[];
  photos: Photo[];
  instagram: InstagramConfig;
  sponsors: Sponsor[];
  races: Race[];
  contact: Contact;
}
