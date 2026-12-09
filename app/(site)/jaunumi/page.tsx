import type { Metadata } from "next";
import { getContent } from "@/lib/storage";
import { News } from "@/components/Sections";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Jaunumi — Uguns Cafe" };

export default async function Page() {
  const c = await getContent();
  return <div className="pt"><News c={{ ...c, news: { ...c.news, enabled: true } }} /></div>;
}
