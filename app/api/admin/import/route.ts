import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getContent, importRemoteImage, isExternalImage, saveContent } from "@/lib/storage";
import type { Content } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

// POST {url} → importē vienu bildi un atgriež jauno adresi.
// POST {all:true} → iekopē visas ārējās bildes (piem. no Wolt) savā krātuvē un saglabā saturu.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body.url) {
    try {
      return NextResponse.json({ url: await importRemoteImage(String(body.url)) });
    } catch (e: any) {
      return NextResponse.json({ error: e.message || "Neizdevās" }, { status: 400 });
    }
  }
  if (!body.all) return NextResponse.json({ error: "Nav ko importēt" }, { status: 400 });

  const c: Content = await getContent();
  const refs: { get: () => string; set: (v: string) => void }[] = [];
  const add = (o: any, k: string) => refs.push({ get: () => o[k], set: (v) => (o[k] = v) });
  c.items.forEach((i) => add(i, "image"));
  c.locations.forEach((l) => add(l, "image"));
  c.news.posts.forEach((p) => add(p, "image"));
  add(c.hero, "image");
  add(c.catering, "image");
  add(c.brand, "logo");
  add(c.awards, "image");
  add(c.about, "image");
  c.about.team.forEach((m) => add(m, "image"));

  const todo = refs.filter((r) => isExternalImage(r.get() || ""));
  const cache = new Map<string, Promise<string>>();
  let ok = 0;
  const failed: string[] = [];
  const queue = [...todo];
  async function worker() {
    while (queue.length) {
      const r = queue.shift()!;
      const src = r.get();
      try {
        if (!cache.has(src)) cache.set(src, importRemoteImage(src));
        r.set(await cache.get(src)!);
        ok++;
      } catch {
        cache.delete(src);
        failed.push(src);
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  if (ok) {
    await saveContent(c);
    revalidatePath("/", "layout");
  }
  return NextResponse.json({ imported: ok, failed: failed.length, total: todo.length });
}
