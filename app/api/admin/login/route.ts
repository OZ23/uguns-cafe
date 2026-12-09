import { NextResponse } from "next/server";
import { checkPassword, cookieOpts, COOKIE, makeToken } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ error: "ADMIN_PASSWORD nav iestatīts serverī" }, { status: 500 });
  if (!checkPassword(String(password || ""))) {
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ error: "Nepareiza parole" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await makeToken(), cookieOpts);
  return res;
}
