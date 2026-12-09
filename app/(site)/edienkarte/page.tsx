import type { Metadata } from "next";
import { getContent } from "@/lib/storage";
import { PageTitle } from "@/components/Sections";
import { DishCard, isPublic } from "@/components/ui";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Ēdienkarte — Uguns Cafe" };

export default async function MenuPage() {
  const c = await getContent();
  const cats = c.categories
    .filter((k) => k.visible)
    .map((k) => ({ ...k, items: c.items.filter((i) => i.categoryId === k.id && isPublic(i)) }))
    .filter((k) => k.items.length);
  return (
    <>
      <PageTitle kicker={c.menuPage.kicker} title={c.menuPage.title} />
      <nav className="cat-nav" aria-label="Ēdienkartes kategorijas">
        <div className="wrap cat-nav-in">
          {cats.map((k) => <a key={k.id} href={`#${k.id}`} className="chip">{k.name}</a>)}
        </div>
      </nav>
      <div className="wrap menu">
        {cats.map((k) => (
          <section key={k.id} id={k.id} className="menu-cat">
            <h2>{k.name}</h2>
            {k.description && <p className="menu-cat-desc">{k.description}</p>}
            <div className="dish-grid">
              {k.items.map((i) => <DishCard key={i.id} item={i} />)}
            </div>
          </section>
        ))}
        <p className="menu-note">{c.menuPage.note}</p>
      </div>
    </>
  );
}
