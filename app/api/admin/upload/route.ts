import { NextResponse } from "next/server";
import { saveImage } from "@/lib/storage";

export const dynamic = "force-dynamic";
const MAX = 8 * 1024 * 1024;
const OK = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/avif"];

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Nav faila" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Bilde ir lielāka par 8 MB" }, { status: 400 });
  if (!OK.includes(file.type)) return NextResponse.json({ error: "Atļauti tikai attēli (JPG, PNG, WEBP, SVG)" }, { status: 400 });
  return NextResponse.json({ url: await saveImage(file) });
}
