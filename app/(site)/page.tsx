import { getContent } from "@/lib/storage";
import { Hero, Strip, Featured, Locations, Catering, News, Awards, AboutTeaser } from "@/components/Sections";
import type { Content, HomeSectionId } from "@/lib/types";

export const revalidate = 3600;

// Sākumlapas sadaļu secību un redzamību nosaka admin → Sākumlapa → “Sadaļu secība”.
const RENDER: Record<HomeSectionId, (c: Content) => React.ReactNode> = {
  hero: (c) => <Hero c={c} />,
  strip: (c) => <Strip c={{ ...c, strip: { ...c.strip, enabled: true } }} />,
  awards: (c) => <Awards c={{ ...c, awards: { ...c.awards, enabled: true } }} />,
  featured: (c) => <Featured c={{ ...c, featured: { ...c.featured, enabled: true } }} />,
  about: (c) => <AboutTeaser c={{ ...c, about: { ...c.about, enabled: true } }} />,
  locations: (c) => <Locations c={{ ...c, locationsSection: { ...c.locationsSection, enabled: true } }} />,
  catering: (c) => <Catering c={{ ...c, catering: { ...c.catering, enabled: true } }} />,
  news: (c) => <News c={{ ...c, news: { ...c.news, enabled: true } }} limit={c.news.homeCount || 3} />,
};

export default async function Home() {
  const c = await getContent();
  return (
    <>
      {c.homeSections.filter((s) => s.visible && RENDER[s.id]).map((s) => (
        <div key={s.id}>{RENDER[s.id](c)}</div>
      ))}
    </>
  );
}
