/**
 * Almacén de imágenes subidas por el atleta.
 * Las fotos pesan mucho para localStorage, así que van a IndexedDB
 * y en el perfil solo se guarda la referencia "idb:<id>".
 */
import { useEffect, useState } from "react";

const DB = "athlete-identity";
const STORE = "media";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Reduce la imagen (lado mayor `max` px) para que la galería cargue rápido. */
async function shrink(file: File, max = 2400): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  if (scale === 1 && file.size < 1_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res) => canvas.toBlob((b) => res(b ?? file), "image/jpeg", 0.86));
}

/** Guarda un archivo y devuelve su referencia + proporción detectada. */
export async function saveImage(file: File): Promise<{ ref: string; ratio: "portrait" | "landscape" | "square" }> {
  const blob = await shrink(file);
  const id = uid();
  await tx("readwrite", (s) => s.put(blob, id));
  let ratio: "portrait" | "landscape" | "square" = "square";
  try {
    const bmp = await createImageBitmap(blob);
    const r = bmp.width / bmp.height;
    ratio = r > 1.15 ? "landscape" : r < 0.87 ? "portrait" : "square";
  } catch {
    /* SVG u otro formato: se queda cuadrada */
  }
  return { ref: "idb:" + id, ratio };
}

export async function deleteImage(ref?: string) {
  if (!ref?.startsWith("idb:")) return;
  await tx("readwrite", (s) => s.delete(ref.slice(4)));
}

export async function getBlob(ref: string): Promise<Blob | undefined> {
  return tx("readonly", (s) => s.get(ref.slice(4)) as IDBRequest<Blob | undefined>);
}

const cache = new Map<string, string>();

/** Convierte cualquier `src` del perfil en una URL que el navegador puede pintar. */
export function useMediaUrl(src?: string): string | undefined {
  const [url, setUrl] = useState<string | undefined>(() => (src?.startsWith("idb:") ? cache.get(src) : src));
  useEffect(() => {
    if (!src) return setUrl(undefined);
    if (!src.startsWith("idb:")) return setUrl(src);
    if (cache.has(src)) return setUrl(cache.get(src));
    let alive = true;
    getBlob(src).then((b) => {
      if (!b || !alive) return;
      const u = URL.createObjectURL(b);
      cache.set(src, u);
      setUrl(u);
    });
    return () => {
      alive = false;
    };
  }, [src]);
  return url;
}

/** Convierte una referencia idb en data URI (para exportar el perfil completo). */
export async function refToDataUri(ref: string): Promise<string> {
  const b = await getBlob(ref);
  if (!b) return "";
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(b);
  });
}
