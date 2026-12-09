import type { Metadata } from "next";
import { getContent } from "@/lib/storage";
import { Locations, PageTitle } from "@/components/Sections";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Lokācijas un pasūtīšana — Uguns Cafe" };

export default async function Page() {
  const c = await getContent();
  return (
    <>
      <PageTitle kicker={c.locationsSection.kicker} title={c.locationsSection.title} />
      <Locations c={{ ...c, locationsSection: { ...c.locationsSection, enabled: true } }} title={false} />
    </>
  );
}
