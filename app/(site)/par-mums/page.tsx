import type { Metadata } from "next";
import { getContent } from "@/lib/storage";
import { About, Awards, PageTitle } from "@/components/Sections";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Par mums — Uguns Cafe, Latvijas burgeru čempioni" };

export default async function Page() {
  const c = await getContent();
  return (
    <>
      <PageTitle kicker={c.about.kicker} title={c.about.title} />
      <About c={c} />
      <Awards c={{ ...c, awards: { ...c.awards, enabled: true } }} full />
    </>
  );
}
