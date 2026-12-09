import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getContent, saveContent } from "@/lib/storage";
import type { Content } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getContent());
}

export async function PUT(req: Request) {
  const body = (await req.json()) as Content;
  if (!body || !Array.isArray(body.items) || !Array.isArray(body.categories)) {
    return NextResponse.json({ error: "Nederīgs saturs" }, { status: 400 });
  }
  const saved = await saveContent(body);
  revalidatePath("/", "layout");
  return NextResponse.json(saved);
}
