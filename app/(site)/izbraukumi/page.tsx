import type { Metadata } from "next";
import { getContent } from "@/lib/storage";
import { Catering } from "@/components/Sections";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Izbraukumi un pasākumi — Uguns Cafe" };

export default async function Page() {
  const c = await getContent();
  return <Catering c={{ ...c, catering: { ...c.catering, enabled: true } }} full />;
}
