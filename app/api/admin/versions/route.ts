import { NextResponse } from "next/server";
import { listVersions, readVersion } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (id) {
    try {
      return NextResponse.json(await readVersion(id));
    } catch {
      return NextResponse.json({ error: "Versija nav atrasta" }, { status: 404 });
    }
  }
  return NextResponse.json(await listVersions());
}
