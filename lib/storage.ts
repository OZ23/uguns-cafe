import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { list, put, del } from "@vercel/blob";
import type { Content } from "./types";
import { seed } from "./seed";

/**
 * Kur glabājas saturs:
 *  - Ja ir BLOB_READ_WRITE_TOKEN (Vercel Blob) → content/<laiks>.json un uploads/* Vercel Blob krātuvē.
 *    Katra saglabāšana ir jauna versija, tāpēc var atgriezties pie iepriekšējās.
 *  - Citādi (lokāli / savs serveris) → data/content.json un public/uploads/*.
 */
const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_FILE = path.join(DATA_DIR, "content.json");
const KEEP_VERSIONS = 50;

function withDefaults(c: Partial<Content>): Content {
  // Ja nākotnē pievieno jaunus laukus, vecais saturs tos paņem no seed.
  const out: any = { ...seed };
  for (const k of Object.keys(c) as (keyof Content)[]) {
    const v: any = (c as any)[k];
    out[k] = v && typeof v === "object" && !Array.isArray(v) ? { ...(seed as any)[k], ...v } : v;
  }
  // jaunas sākumlapas sadaļas, kas pievienotas vēlāk, parādās saraksta beigās
  const ids = new Set((out.homeSections || []).map((x: any) => x.id));
  out.homeSections = [...(out.homeSections || []), ...seed.homeSections.filter((x) => !ids.has(x.id))];
  return out as Content;
}

export async function getContent(): Promise<Content> {
  try {
    if (useBlob()) {
      const { blobs } = await list({ prefix: "content/", limit: 1000 });
      if (!blobs.length) return seed;
      const latest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))[0];
      // Katra versija ir jauns fails ar unikālu adresi, tāpēc to drīkst kešot.
      const res = await fetch(latest.url, { cache: "force-cache" });
      return withDefaults(await res.json());
    }
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return withDefaults(JSON.parse(raw));
  } catch {
    return seed;
  }
}

export async function saveContent(c: Content): Promise<Content> {
  const next: Content = { ...c, version: (c.version || 0) + 1, updatedAt: new Date().toISOString() };
  const body = JSON.stringify(next, null, 2);
  if (useBlob()) {
    await put(`content/${Date.now()}.json`, body, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
    });
    // vecās versijas tīra, paturot pēdējās KEEP_VERSIONS
    const { blobs } = await list({ prefix: "content/", limit: 1000 });
    const old = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(KEEP_VERSIONS);
    if (old.length) await del(old.map((b) => b.url));
  } else {
    await fs.mkdir(path.join(DATA_DIR, "history"), { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, "history", `${Date.now()}.json`), body);
    await fs.writeFile(LOCAL_FILE, body);
  }
  return next;
}

export async function listVersions(): Promise<{ id: string; at: string }[]> {
  if (useBlob()) {
    const { blobs } = await list({ prefix: "content/", limit: 1000 });
    return blobs
      .sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))
      .map((b) => ({ id: b.url, at: new Date(b.uploadedAt).toISOString() }));
  }
  try {
    const files = await fs.readdir(path.join(DATA_DIR, "history"));
    return files
      .filter((f) => f.endsWith(".json"))
      .sort()
      .reverse()
      .map((f) => ({ id: f, at: new Date(Number(f.replace(".json", ""))).toISOString() }));
  } catch {
    return [];
  }
}

export async function readVersion(id: string): Promise<Content> {
  if (useBlob()) {
    if (!id.includes(".blob.vercel-storage.com/content/")) throw new Error("bad id");
    return withDefaults(await (await fetch(id, { cache: "no-store" })).json());
  }
  if (!/^\d+\.json$/.test(id)) throw new Error("bad id");
  return withDefaults(JSON.parse(await fs.readFile(path.join(DATA_DIR, "history", id), "utf8")));
}

export async function readLocalUpload(name: string): Promise<Buffer | null> {
  if (!/^[\w.-]+$/.test(name)) return null;
  try {
    return await fs.readFile(path.join(DATA_DIR, "uploads", name));
  } catch {
    return null;
  }
}

export async function saveImage(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  if (useBlob()) {
    const b = await put(`uploads/${name}`, file, { access: "public", contentType: file.type || undefined });
    return b.url;
  }
  const dir = path.join(DATA_DIR, "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

const MAX_REMOTE = 10 * 1024 * 1024;

/** Lejupielādē bildi no ārējas saites un saglabā savā krātuvē. */
export async function importRemoteImage(url: string): Promise<string> {
  const u = new URL(url);
  if (u.protocol !== "https:") throw new Error("Atļautas tikai https saites");
  const res = await fetch(url, { cache: "no-store", redirect: "follow" });
  if (!res.ok) throw new Error(`Neizdevās lejupielādēt (${res.status})`);
  const type = (res.headers.get("content-type") || "").split(";")[0];
  if (!type.startsWith("image/")) throw new Error("Saite nav bilde");
  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX_REMOTE) throw new Error("Bilde ir pārāk liela");
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif" } as Record<string, string>)[type] || "jpg";
  return saveImage(new File([buf], `import.${ext}`, { type }));
}

/** true, ja bilde vēl nav mūsu krātuvē (ārēja saite). */
export const isExternalImage = (src: string) =>
  /^https?:\/\//.test(src) && !src.includes(".blob.vercel-storage.com/");
