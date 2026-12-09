"use client";
import { useEffect, useMemo, useState } from "react";
import type { Content, MenuItem, Location, NewsPost } from "@/lib/types";
import { Area, BtnList, Card, ColorField, Field, ImageField, Mini, NumField, PriceField, StrList, Toggle, slugify, uid } from "./fields";

type Tab = "menu" | "home" | "about" | "news" | "locations" | "nav" | "brand" | "history";
const TABS: { id: Tab; label: string }[] = [
  { id: "menu", label: "Ēdienkarte" },
  { id: "home", label: "Sākumlapa" },
  { id: "about", label: "Čempioni un Par mums" },
  { id: "news", label: "Jaunumi" },
  { id: "locations", label: "Lokācijas" },
  { id: "nav", label: "Izvēlne, pogas, kājene" },
  { id: "brand", label: "Logo, krāsas, SEO" },
  { id: "history", label: "Versijas" },
];

export default function Editor({ storage }: { storage: string }) {
  const [c, setC] = useState<Content | null>(null);
  const [saved, setSaved] = useState("");
  const [tab, setTab] = useState<Tab>("menu");
  const [status, setStatus] = useState<"" | "saving" | "ok" | "err">("");

  useEffect(() => {
    fetch("/api/admin/content").then((r) => r.json()).then((j) => { setC(j); setSaved(JSON.stringify(j)); });
  }, []);

  const dirty = c && JSON.stringify(c) !== saved;
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  /** Maina saturu: edit(d => { d.hero.title1 = "…" }) */
  const edit = (fn: (d: Content) => void) => setC((prev) => { const d = structuredClone(prev!) as Content; fn(d); return d; });

  async function save() {
    if (!c) return;
    setStatus("saving");
    const r = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
    if (r.ok) {
      const j = await r.json();
      setC(j);
      setSaved(JSON.stringify(j));
      setStatus("ok");
      setTimeout(() => setStatus(""), 2500);
    } else setStatus("err");
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    location.href = "/admin/login";
  }

  if (!c) return <div className="ad-loading">Ielādē…</div>;

  const ext = (u: string) => /^https?:\/\//.test(u || "") && !u.includes(".blob.vercel-storage.com/");
  const externalCount = [...c.items.map((i) => i.image), ...c.news.posts.map((p) => p.image), ...c.locations.map((l) => l.image), c.hero.image, c.catering.image, c.brand.logo, c.awards.image, c.about.image, ...c.about.team.map((m) => m.image)].filter(ext).length;

  async function importAll() {
    if (dirty && !confirm("Ir nesaglabātas izmaiņas — tās tiks zaudētas. Turpināt?")) return;
    setStatus("saving");
    const r = await fetch("/api/admin/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) });
    const j = await r.json().catch(() => ({}));
    const fresh = await (await fetch("/api/admin/content")).json();
    setC(fresh);
    setSaved(JSON.stringify(fresh));
    setStatus("");
    alert(r.ok ? `Iekopētas ${j.imported} no ${j.total} bildēm.${j.failed ? ` Neizdevās: ${j.failed}.` : ""}` : j.error || "Neizdevās");
  }

  return (
    <div className="ad">
      <aside className="ad-side">
        <div className="ad-logo">UGUNS <span>admin</span></div>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </nav>
        <div className="ad-side-foot">
          <a href="/" target="_blank" rel="noopener">Skatīt lapu ↗</a>
          <button onClick={logout}>Iziet</button>
          <small>Glabātuve: {storage}</small>
        </div>
      </aside>
      <div className="ad-main">
        <div className="ad-bar">
          <h1>{TABS.find((t) => t.id === tab)?.label}</h1>
          <div className="ad-bar-r">
            {status === "ok" && <span className="ad-ok">Saglabāts — lapa atjaunota</span>}
            {status === "err" && <span className="ad-warn">Neizdevās saglabāt</span>}
            {dirty && status !== "saving" && <span className="ad-dirty">Ir nesaglabātas izmaiņas</span>}
            {dirty && <button className="ad-btn ad-btn-ghost" onClick={() => setC(JSON.parse(saved))}>Atcelt</button>}
            <button className="ad-btn ad-btn-primary" onClick={save} disabled={!dirty || status === "saving"}>
              {status === "saving" ? "Saglabā…" : "Saglabāt un publicēt"}
            </button>
          </div>
        </div>
        <div className="ad-body">
          {externalCount > 0 && storage.startsWith("Vercel") && (
            <div className="ad-notice ad-row" style={{ justifyContent: "space-between" }}>
              <span>{externalCount} bildes vēl tiek rādītas no ārējām saitēm (piem. Wolt). Iekopē tās savā krātuvē, lai tās nepazūd.</span>
              <button className="ad-btn ad-btn-primary" onClick={importAll} disabled={status === "saving"}>Iekopēt bildes</button>
            </div>
          )}
          {tab === "menu" && <MenuTab c={c} edit={edit} />}
          {tab === "home" && <HomeTab c={c} edit={edit} />}
          {tab === "about" && <AboutTab c={c} edit={edit} />}
          {tab === "news" && <NewsTab c={c} edit={edit} />}
          {tab === "locations" && <LocTab c={c} edit={edit} />}
          {tab === "nav" && <NavTab c={c} edit={edit} />}
          {tab === "brand" && <BrandTab c={c} edit={edit} />}
          {tab === "history" && <HistoryTab load={(v) => { setC(v); setTab("menu"); }} />}
        </div>
      </div>
    </div>
  );
}

type P = { c: Content; edit: (fn: (d: Content) => void) => void };

function move<T>(a: T[], i: number, d: number) {
  const [x] = a.splice(i, 1);
  a.splice(i + d, 0, x);
}

/* ---------------- Ēdienkarte ---------------- */
function MenuTab({ c, edit }: P) {
  const [cat, setCat] = useState(c.categories[0]?.id || "");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const noPrice = c.items.filter((i) => i.price == null && i.visible).length;

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return c.items
      .map((it, idx) => ({ it, idx }))
      .filter(({ it }) => (s ? (it.name + " " + it.description).toLowerCase().includes(s) : it.categoryId === cat));
  }, [c.items, cat, q]);

  const catIdx = c.categories.findIndex((k) => k.id === cat);
  const current = c.categories[catIdx];

  function addItem() {
    const id = uid("i");
    edit((d) => {
      const lastIdx = d.items.map((x) => x.categoryId).lastIndexOf(cat);
      const item: MenuItem = { id, categoryId: cat, name: "Jauns ēdiens", description: "", price: null, image: "", visible: true, featured: false, badge: "" };
      d.items.splice(lastIdx + 1, 0, item);
    });
    setQ("");
    setOpen(id);
  }

  function addCat() {
    const name = prompt("Kategorijas nosaukums");
    if (!name) return;
    let id = slugify(name);
    if (c.categories.some((k) => k.id === id)) id += "-" + uid("");
    edit((d) => { d.categories.push({ id, name, description: "", visible: true }); });
    setCat(id);
  }

  return (
    <div className="ad-menu">
      {noPrice > 0 && <div className="ad-notice">⚠ {noPrice} ēdieniem nav cenas — tie lapā netiek rādīti, kamēr neievadīsiet cenu.</div>}
      <div className="ad-menu-grid">
        <Card title="Kategorijas" actions={<button className="ad-btn ad-btn-ghost" onClick={addCat}>+ Jauna</button>}>
          <div className="ad-cats">
            {c.categories.map((k, i) => {
              const n = c.items.filter((x) => x.categoryId === k.id).length;
              return (
                <div key={k.id} className={`ad-cat${k.id === cat && !q ? " on" : ""}${!k.visible ? " off" : ""}`}>
                  <button onClick={() => { setCat(k.id); setQ(""); }}>{k.name} <em>{n}</em></button>
                  <Mini
                    onUp={i > 0 ? () => edit((d) => move(d.categories, i, -1)) : undefined}
                    onDown={i < c.categories.length - 1 ? () => edit((d) => move(d.categories, i, 1)) : undefined}
                    onDel={() => {
                      if (n) return alert("Vispirms pārvietojiet vai izdzēsiet šīs kategorijas ēdienus.");
                      edit((d) => { d.categories.splice(i, 1); });
                      setCat(c.categories[0]?.id || "");
                    }}
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <div className="ad-stack">
          {current && !q && (
            <Card title="Kategorijas iestatījumi">
              <div className="ad-grid2">
                <Field label="Nosaukums" value={current.name} onChange={(v) => edit((d) => { d.categories[catIdx].name = v; })} />
                <Toggle label="Rādīt lapā" checked={current.visible} onChange={(v) => edit((d) => { d.categories[catIdx].visible = v; })} />
              </div>
              <Field label="Apraksts (nav obligāts)" value={current.description} onChange={(v) => edit((d) => { d.categories[catIdx].description = v; })} />
            </Card>
          )}

          <div className="ad-toolbar">
            <input className="ad-search" placeholder="Meklēt visā ēdienkartē…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Meklēt ēdienu" />
            {!q && current && <button className="ad-btn ad-btn-primary" onClick={addItem}>+ Pievienot ēdienu</button>}
          </div>

          <div className="ad-items">
            {items.map(({ it, idx }, pos) => {
              const isOpen = open === it.id;
              const set = (p: Partial<MenuItem>) => edit((d) => { Object.assign(d.items[idx], p); });
              return (
                <div key={it.id} className={`ad-item${isOpen ? " open" : ""}${!it.visible ? " off" : ""}`}>
                  <div className="ad-item-row">
                    <button className="ad-item-main" onClick={() => setOpen(isOpen ? null : it.id)}>
                      {it.image ? <img src={it.image} alt="" /> : <span className="ad-noimg">bez bildes</span>}
                      <span className="ad-item-name">
                        <strong>{it.name || "—"}</strong>
                        <small>{it.description}</small>
                      </span>
                      <span className={`ad-item-price${it.price == null ? " missing" : ""}`}>
                        {it.price == null ? "nav cenas" : it.price.toFixed(2).replace(".", ",") + " €"}
                      </span>
                      {it.featured && <span className="ad-pill">Sākumlapā</span>}
                      {!it.visible && <span className="ad-pill grey">Paslēpts</span>}
                    </button>
                    {!q && (
                      <Mini
                        onUp={pos > 0 ? () => edit((d) => { const [x] = d.items.splice(idx, 1); d.items.splice(items[pos - 1].idx, 0, x); }) : undefined}
                        onDown={pos < items.length - 1 ? () => edit((d) => { const [x] = d.items.splice(idx, 1); d.items.splice(items[pos + 1].idx, 0, x); }) : undefined}
                        onCopy={() => edit((d) => { d.items.splice(idx + 1, 0, { ...d.items[idx], id: uid("i"), name: d.items[idx].name + " (kopija)" }); })}
                        onDel={() => edit((d) => { d.items.splice(idx, 1); })}
                      />
                    )}
                  </div>
                  {isOpen && (
                    <div className="ad-item-edit" key={it.id}>
                      <div className="ad-item-cols">
                        <ImageField label="Bilde" value={it.image} onChange={(v) => set({ image: v })} />
                        <div className="ad-stack">
                          <Field label="Nosaukums" value={it.name} onChange={(v) => set({ name: v })} />
                          <Area label="Apraksts / sastāvs" value={it.description} onChange={(v) => set({ description: v })} />
                          <div className="ad-grid2">
                            <PriceField value={it.price} onChange={(v) => set({ price: v })} />
                            <Field label="Uzlīme (nav obligāta)" value={it.badge} placeholder="Populārs, Jaunums…" onChange={(v) => set({ badge: v })} />
                          </div>
                          <label className="ad-field">
                            <span>Kategorija</span>
                            <select value={it.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
                              {c.categories.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                            </select>
                          </label>
                          <div className="ad-row">
                            <Toggle label="Rādīt lapā" checked={it.visible} onChange={(v) => set({ visible: v })} />
                            <Toggle label="Rādīt sākumlapā (izcelts)" checked={it.featured} onChange={(v) => set({ featured: v })} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {!items.length && <p className="ad-empty">{q ? "Nekas nav atrasts." : "Šajā kategorijā vēl nav ēdienu."}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Sākumlapa ---------------- */
const SECTION_NAMES: Record<string, string> = {
  hero: "Galvenais bloks (augšā)",
  strip: "Skrejošā josla",
  awards: "Čempioni / balvas",
  featured: "Izceltie ēdieni",
  about: "Par mums (īsā versija)",
  locations: "Lokācijas",
  catering: "Izbraukumi un pasākumi",
  news: "Jaunumi",
};

function HomeTab({ c, edit }: P) {
  return (
    <div className="ad-stack">
      <Card title="Sadaļu secība sākumlapā">
        <p className="ad-help">Ieslēdz/izslēdz sadaļas un maini to secību ar bultiņām. Katras sadaļas saturu rediģē zemāk (un cilnē “Čempioni un Par mums”, “Jaunumi”, “Lokācijas”).</p>
        <div className="ad-list">
          {c.homeSections.map((s, i) => (
            <div key={s.id} className="ad-secrow">
              <span className="ad-secnum">{i + 1}</span>
              <strong>{SECTION_NAMES[s.id] || s.id}</strong>
              <Toggle label="Rādīt" checked={s.visible} onChange={(v) => edit((d) => { d.homeSections[i].visible = v; })} />
              <Mini
                onUp={i > 0 ? () => edit((d) => move(d.homeSections, i, -1)) : undefined}
                onDown={i < c.homeSections.length - 1 ? () => edit((d) => move(d.homeSections, i, 1)) : undefined}
              />
            </div>
          ))}
        </div>
      </Card>
      <Card title="Galvenais bloks (augšā)">
        <div className="ad-cols">
          <div className="ad-stack">
            <Field label="Mazais teksts virs virsraksta" value={c.hero.kicker} onChange={(v) => edit((d) => { d.hero.kicker = v; })} />
            <div className="ad-grid2">
              <Field label="Virsraksts — 1. rinda" value={c.hero.title1} onChange={(v) => edit((d) => { d.hero.title1 = v; })} />
              <Field label="Virsraksts — 2. rinda (izcelta)" value={c.hero.title2} onChange={(v) => edit((d) => { d.hero.title2 = v; })} />
            </div>
            <Area label="Apakšvirsraksts" value={c.hero.subtitle} onChange={(v) => edit((d) => { d.hero.subtitle = v; })} />
            <BtnList label="Pogas" value={c.hero.buttons} withStyle onChange={(v) => edit((d) => { d.hero.buttons = v; })} />
          </div>
          <ImageField label="Galvenā bilde" value={c.hero.image} onChange={(v) => edit((d) => { d.hero.image = v; })} />
        </div>
        <div className="ad-field">
          <span>Skaitļi</span>
          <div className="ad-list">
            {c.hero.stats.map((s, i) => (
              <div key={i} className="ad-btnrow">
                <input value={s.value} placeholder="2×" onChange={(e) => edit((d) => { d.hero.stats[i].value = e.target.value; })} aria-label="Skaitlis" />
                <input value={s.label} placeholder="Apraksts" onChange={(e) => edit((d) => { d.hero.stats[i].label = e.target.value; })} aria-label="Apraksts" />
                <Mini onDel={() => edit((d) => { d.hero.stats.splice(i, 1); })} />
              </div>
            ))}
            <button className="ad-btn ad-btn-ghost" onClick={() => edit((d) => { d.hero.stats.push({ value: "", label: "" }); })}>+ Pievienot</button>
          </div>
        </div>
        <div className="ad-grid2">
          <Field label="Balvas uzlīme — virsraksts" value={c.hero.badgeTitle} hint="Atstāj tukšu, lai paslēptu" onChange={(v) => edit((d) => { d.hero.badgeTitle = v; })} />
          <Field label="Balvas uzlīme — teksts" value={c.hero.badgeText} onChange={(v) => edit((d) => { d.hero.badgeText = v; })} />
        </div>
      </Card>

      <Card title="Skrejošā josla">
        <StrList label="Vārdi" value={c.strip.words} placeholder="#BURGERS" onChange={(v) => edit((d) => { d.strip.words = v; })} />
      </Card>

      <Card title="Izceltie ēdieni">
        <p className="ad-help">Kuri ēdieni te parādās, izvēlas sadaļā Ēdienkarte → “Rādīt sākumlapā”. Maksimums 8.</p>
        <div className="ad-grid2">
          <Field label="Mazais virsraksts" value={c.featured.kicker} onChange={(v) => edit((d) => { d.featured.kicker = v; })} />
          <Field label="Virsraksts" value={c.featured.title} onChange={(v) => edit((d) => { d.featured.title = v; })} />
        </div>
        <BtnList label="Saite" value={[c.featured.button]} max={1} onChange={(v) => edit((d) => { d.featured.button = v[0] || { label: "", href: "" }; })} />
      </Card>

      <Card title="Lokāciju sadaļa">
        <div className="ad-grid2">
          <Field label="Mazais virsraksts" value={c.locationsSection.kicker} onChange={(v) => edit((d) => { d.locationsSection.kicker = v; })} />
          <Field label="Virsraksts" value={c.locationsSection.title} onChange={(v) => edit((d) => { d.locationsSection.title = v; })} />
        </div>
      </Card>

      <Card title="Izbraukumi un pasākumi">
        <div className="ad-cols">
          <div className="ad-stack">
            <Field label="Mazais virsraksts" value={c.catering.kicker} onChange={(v) => edit((d) => { d.catering.kicker = v; })} />
            <Field label="Virsraksts" value={c.catering.title} onChange={(v) => edit((d) => { d.catering.title = v; })} />
            <Area label="Teksts" value={c.catering.text} onChange={(v) => edit((d) => { d.catering.text = v; })} />
          </div>
          <ImageField label="Bilde" value={c.catering.image} onChange={(v) => edit((d) => { d.catering.image = v; })} />
        </div>
        <StrList label="Soļi" value={c.catering.steps} onChange={(v) => edit((d) => { d.catering.steps = v; })} />
        <StrList label="Pasākumu veidi (rādās lapā /izbraukumi)" value={c.catering.eventTypes} onChange={(v) => edit((d) => { d.catering.eventTypes = v; })} />
        <BtnList label="Pogas" value={c.catering.buttons} withStyle onChange={(v) => edit((d) => { d.catering.buttons = v; })} />
      </Card>

      <Card title="Ēdienkartes lapa">
        <div className="ad-grid2">
          <Field label="Mazais virsraksts" value={c.menuPage.kicker} onChange={(v) => edit((d) => { d.menuPage.kicker = v; })} />
          <Field label="Virsraksts" value={c.menuPage.title} onChange={(v) => edit((d) => { d.menuPage.title = v; })} />
        </div>
        <Area label="Piezīme apakšā" value={c.menuPage.note} onChange={(v) => edit((d) => { d.menuPage.note = v; })} />
      </Card>
    </div>
  );
}

/* ---------------- Jaunumi ---------------- */
function NewsTab({ c, edit }: P) {
  const [open, setOpen] = useState<string | null>(null);
  function add() {
    const id = uid("n");
    edit((d) => {
      d.news.posts.unshift({ id, tag: "", title: "Jauns ieraksts", text: "", image: "", href: "", date: new Date().toISOString().slice(0, 10), visible: true });
    });
    setOpen(id);
  }
  return (
    <div className="ad-stack">
      <Card title="Sadaļas iestatījumi">
        <div className="ad-grid2">
          <Field label="Mazais virsraksts" value={c.news.kicker} onChange={(v) => edit((d) => { d.news.kicker = v; })} />
          <Field label="Virsraksts" value={c.news.title} onChange={(v) => edit((d) => { d.news.title = v; })} />
        </div>
        <div className="ad-grid2">
          <NumField label="Cik jaunumus rādīt sākumlapā" value={c.news.homeCount} min={1} max={12} onChange={(v) => edit((d) => { d.news.homeCount = v; })} />
        </div>
        <BtnList label="Saite blakus virsrakstam" value={[c.news.button]} max={1} onChange={(v) => edit((d) => { d.news.button = v[0] || { label: "", href: "" }; })} />
      </Card>
      <div className="ad-toolbar">
        <p className="ad-help">Jaunākie (pēc datuma) rādās pirmie. Visi redzami lapā /jaunumi.</p>
        <button className="ad-btn ad-btn-primary" onClick={add}>+ Jauns ieraksts</button>
      </div>
      <div className="ad-items">
        {c.news.posts.map((p, i) => {
          const set = (x: Partial<NewsPost>) => edit((d) => { Object.assign(d.news.posts[i], x); });
          const isOpen = open === p.id;
          return (
            <div key={p.id} className={`ad-item${isOpen ? " open" : ""}${!p.visible ? " off" : ""}`}>
              <div className="ad-item-row">
                <button className="ad-item-main" onClick={() => setOpen(isOpen ? null : p.id)}>
                  {p.image ? <img src={p.image} alt="" /> : <span className="ad-noimg">bez bildes</span>}
                  <span className="ad-item-name"><strong>{p.title}</strong><small>{p.date} · {p.tag}</small></span>
                  {!p.visible && <span className="ad-pill grey">Paslēpts</span>}
                </button>
                <Mini onDel={() => edit((d) => { d.news.posts.splice(i, 1); })} />
              </div>
              {isOpen && (
                <div className="ad-item-edit">
                  <div className="ad-item-cols">
                    <ImageField label="Bilde (nav obligāta)" value={p.image} onChange={(v) => set({ image: v })} />
                    <div className="ad-stack">
                      <div className="ad-grid2">
                        <Field label="Uzlīme" value={p.tag} placeholder="Rīga · līdz 3. janvārim" onChange={(v) => set({ tag: v })} />
                        <Field label="Datums" type="date" value={p.date} onChange={(v) => set({ date: v })} />
                      </div>
                      <Field label="Virsraksts" value={p.title} onChange={(v) => set({ title: v })} />
                      <Area label="Teksts" value={p.text} onChange={(v) => set({ text: v })} />
                      <Field label="Saite, uz kuru ved kartīte" value={p.href} placeholder="https://instagram.com/… vai tel:+371…" onChange={(v) => set({ href: v })} />
                      <Toggle label="Rādīt lapā" checked={p.visible} onChange={(v) => set({ visible: v })} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Lokācijas ---------------- */
function LocTab({ c, edit }: P) {
  return (
    <div className="ad-stack">
      {c.locations.map((l, i) => {
        const set = (x: Partial<Location>) => edit((d) => { Object.assign(d.locations[i], x); });
        return (
          <Card
            key={l.id}
            title={l.city || "Jauna lokācija"}
            actions={
              <Mini
                onUp={i > 0 ? () => edit((d) => move(d.locations, i, -1)) : undefined}
                onDown={i < c.locations.length - 1 ? () => edit((d) => move(d.locations, i, 1)) : undefined}
                onDel={() => edit((d) => { d.locations.splice(i, 1); })}
              />
            }
          >
            <div className="ad-cols">
              <div className="ad-stack">
                <div className="ad-grid2">
                  <Field label="Pilsēta" value={l.city} onChange={(v) => set({ city: v })} />
                  <Field label="Adrese" value={l.address} onChange={(v) => set({ address: v })} />
                </div>
                <div className="ad-grid2">
                  <Area label="Darba laiks" rows={3} value={l.hours} onChange={(v) => set({ hours: v })} />
                  <div className="ad-stack">
                    <Field label="Telefons (uzspiežot — zvana)" value={l.phone} placeholder="+371 20 000 000" onChange={(v) => set({ phone: v })} />
                    <Field label="Piezīme" value={l.note} onChange={(v) => set({ note: v })} />
                  </div>
                </div>
                <BtnList label="Pogas (Bolt, Wolt, karte, rezervācija…)" value={l.buttons} onChange={(v) => set({ buttons: v })} />
              </div>
              <ImageField label="Bilde (nav obligāta)" value={l.image} onChange={(v) => set({ image: v })} />
            </div>
          </Card>
        );
      })}
      <button className="ad-btn ad-btn-primary" onClick={() => edit((d) => { d.locations.push({ id: uid("l"), city: "", address: "", hours: "", phone: "", note: "", image: "", buttons: [] }); })}>
        + Pievienot lokāciju
      </button>
    </div>
  );
}

/* ---------------- Izvēlne, pogas, kājene ---------------- */
function NavTab({ c, edit }: P) {
  return (
    <div className="ad-stack">
      <Card title="Augšējā josla">
        <Toggle label="Rādīt" checked={c.topbar.enabled} onChange={(v) => edit((d) => { d.topbar.enabled = v; })} />
        <Field label="Teksts" value={c.topbar.text} onChange={(v) => edit((d) => { d.topbar.text = v; })} />
        <BtnList label="Saites labajā pusē" value={c.topbar.links} onChange={(v) => edit((d) => { d.topbar.links = v; })} />
      </Card>
      <Card title="Galvenā izvēlne">
        <BtnList label="Izvēlnes punkti" value={c.nav} onChange={(v) => edit((d) => { d.nav = v; })} />
      </Card>
      <Card title="Pogas galvenē">
        <BtnList label="Pogas (piem. Rezervēt, Pasūtīt, Zvanīt)" value={c.headerButtons} withStyle onChange={(v) => edit((d) => { d.headerButtons = v; })} />
      </Card>
      <Card title="Kājene">
        <Area label="Teksts par uzņēmumu" value={c.footer.text} onChange={(v) => edit((d) => { d.footer.text = v; })} />
        <BtnList label="Saites — “Lapa”" value={c.footer.links} onChange={(v) => edit((d) => { d.footer.links = v; })} />
        <BtnList label="Kontakti — “Sazinies” (tālruņi, e-pasts)" value={c.footer.contacts} onChange={(v) => edit((d) => { d.footer.contacts = v; })} />
        <BtnList label="Sociālie tīkli" value={c.footer.socials} onChange={(v) => edit((d) => { d.footer.socials = v; })} />
        <Field label="Autortiesības" value={c.footer.copyright} onChange={(v) => edit((d) => { d.footer.copyright = v; })} />
      </Card>
    </div>
  );
}

/* ---------------- Logo, krāsas, SEO ---------------- */
function BrandTab({ c, edit }: P) {
  return (
    <div className="ad-stack">
      <Card title="Logo">
        <div className="ad-cols">
          <div className="ad-stack">
            <p className="ad-help">Ja logo bilde nav augšupielādēta, rāda teksta logo no nosaukuma un apakšvirsraksta.</p>
            <Field label="Nosaukums" value={c.brand.name} onChange={(v) => edit((d) => { d.brand.name = v; })} />
            <Field label="Apakšvirsraksts" value={c.brand.tagline} onChange={(v) => edit((d) => { d.brand.tagline = v; })} />
            <NumField label="Logo augstums (px)" value={c.brand.logoHeight} min={20} max={120} onChange={(v) => edit((d) => { d.brand.logoHeight = v; })} />
          </div>
          <ImageField label="Logo bilde (PNG/SVG ar caurspīdīgu fonu)" value={c.brand.logo} onChange={(v) => edit((d) => { d.brand.logo = v; })} />
        </div>
      </Card>
      <Card title="Krāsas">
        <div className="ad-grid3">
          <ColorField label="Fons" value={c.colors.bg} onChange={(v) => edit((d) => { d.colors.bg = v; })} />
          <ColorField label="Kartīšu fons" value={c.colors.surface} onChange={(v) => edit((d) => { d.colors.surface = v; })} />
          <ColorField label="Teksts" value={c.colors.text} onChange={(v) => edit((d) => { d.colors.text = v; })} />
          <ColorField label="Galvenā krāsa (pogas, cenas)" value={c.colors.primary} onChange={(v) => edit((d) => { d.colors.primary = v; })} />
          <ColorField label="Akcents (izceltais)" value={c.colors.accent} onChange={(v) => edit((d) => { d.colors.accent = v; })} />
          <ColorField label="Tumšās sadaļas" value={c.colors.dark} onChange={(v) => edit((d) => { d.colors.dark = v; })} />
        </div>
      </Card>
      <Card title="Google un sociālie tīkli (SEO)">
        <Field label="Lapas virsraksts" value={c.seo.title} onChange={(v) => edit((d) => { d.seo.title = v; })} />
        <Area label="Apraksts" value={c.seo.description} onChange={(v) => edit((d) => { d.seo.description = v; })} />
      </Card>
    </div>
  );
}

/* ---------------- Versijas ---------------- */
function HistoryTab({ load }: { load: (c: Content) => void }) {
  const [list, setList] = useState<{ id: string; at: string }[] | null>(null);
  useEffect(() => { fetch("/api/admin/versions").then((r) => r.json()).then(setList); }, []);
  async function restore(id: string) {
    const r = await fetch("/api/admin/versions?id=" + encodeURIComponent(id));
    if (r.ok) {
      load(await r.json());
      alert("Versija ielādēta redaktorā. Pārbaudiet un spiediet “Saglabāt un publicēt”, lai to atjaunotu lapā.");
    }
  }
  return (
    <Card title="Saglabātās versijas">
      <p className="ad-help">Katra saglabāšana izveido jaunu versiju (tiek glabātas pēdējās 50). Ja kaut kas sabojājies — ielādējiet iepriekšējo.</p>
      {!list ? <p>Ielādē…</p> : !list.length ? <p className="ad-empty">Vēl nav saglabātu versiju.</p> : (
        <div className="ad-versions">
          {list.map((v, i) => (
            <div key={v.id} className="ad-version">
              <span>{new Date(v.at).toLocaleString("lv-LV")}{i === 0 && <em> — pašreizējā</em>}</span>
              {i > 0 && <button className="ad-btn" onClick={() => restore(v.id)}>Ielādēt</button>}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ---------------- Čempioni un Par mums ---------------- */
type FieldDef = { key: string; label: string; area?: boolean; image?: boolean; placeholder?: string };

function ObjList<T extends Record<string, any>>({ label, value, onChange, fields, blank }: { label: string; value: T[]; onChange: (v: T[]) => void; fields: FieldDef[]; blank: T }) {
  const set = (i: number, k: string, v: string) => onChange(value.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const mv = (i: number, d: number) => { const a = [...value]; const [x] = a.splice(i, 1); a.splice(i + d, 0, x); onChange(a); };
  return (
    <div className="ad-field">
      <span>{label}</span>
      <div className="ad-list">
        {value.map((x, i) => (
          <div key={i} className="ad-objrow">
            <div className="ad-objfields">
              {fields.map((f) =>
                f.image ? (
                  <ImageField key={f.key} label={f.label} value={x[f.key]} onChange={(v) => set(i, f.key, v)} />
                ) : f.area ? (
                  <Area key={f.key} label={f.label} value={x[f.key]} onChange={(v) => set(i, f.key, v)} />
                ) : (
                  <Field key={f.key} label={f.label} value={x[f.key]} placeholder={f.placeholder} onChange={(v) => set(i, f.key, v)} />
                )
              )}
            </div>
            <Mini onUp={i > 0 ? () => mv(i, -1) : undefined} onDown={i < value.length - 1 ? () => mv(i, 1) : undefined} onDel={() => onChange(value.filter((_, j) => j !== i))} />
          </div>
        ))}
        <button type="button" className="ad-btn ad-btn-ghost" onClick={() => onChange([...value, { ...blank }])}>+ Pievienot</button>
      </div>
    </div>
  );
}

function AboutTab({ c, edit }: P) {
  const a = c.awards;
  const b = c.about;
  return (
    <div className="ad-stack">
      <Card title="Čempionu sadaļa (sākumlapā un lapā /par-mums)">
        <div className="ad-cols">
          <div className="ad-stack">
            <Field label="Mazais virsraksts" value={a.kicker} onChange={(v) => edit((d) => { d.awards.kicker = v; })} />
            <Field label="Virsraksts" value={a.title} onChange={(v) => edit((d) => { d.awards.title = v; })} />
            <Area label="Teksts" rows={4} value={a.text} onChange={(v) => edit((d) => { d.awards.text = v; })} />
            <BtnList label="Poga" value={[a.button]} max={1} onChange={(v) => edit((d) => { d.awards.button = v[0] || { label: "", href: "" }; })} />
          </div>
          <ImageField label="Bilde" value={a.image} onChange={(v) => edit((d) => { d.awards.image = v; })} />
        </div>
        <ObjList label="Apbalvojumi" value={a.items} blank={{ year: "", title: "", text: "" }}
          fields={[{ key: "year", label: "Gads", placeholder: "2025" }, { key: "title", label: "Nosaukums" }, { key: "text", label: "Apraksts", area: true }]}
          onChange={(v) => edit((d) => { d.awards.items = v; })} />
        <ObjList label="Raksti presē (saites)" value={a.press} blank={{ source: "", title: "", href: "" }}
          fields={[{ key: "source", label: "Izdevums", placeholder: "Delfi" }, { key: "title", label: "Virsraksts" }, { key: "href", label: "Saite", placeholder: "https://…" }]}
          onChange={(v) => edit((d) => { d.awards.press = v; })} />
      </Card>

      <Card title="Par mums">
        <div className="ad-cols">
          <div className="ad-stack">
            <Field label="Mazais virsraksts" value={b.kicker} onChange={(v) => edit((d) => { d.about.kicker = v; })} />
            <Field label="Virsraksts" value={b.title} onChange={(v) => edit((d) => { d.about.title = v; })} />
            <Area label="Ievads" value={b.intro} onChange={(v) => edit((d) => { d.about.intro = v; })} />
          </div>
          <ImageField label="Bilde" value={b.image} onChange={(v) => edit((d) => { d.about.image = v; })} />
        </div>
        <div className="ad-field">
          <span>Stāsts (rindkopas)</span>
          <div className="ad-list">
            {b.story.map((p, i) => (
              <div key={i} className="ad-btnrow">
                <textarea rows={3} value={p} onChange={(e) => edit((d) => { d.about.story[i] = e.target.value; })} aria-label={`Rindkopa ${i + 1}`} />
                <Mini onDel={() => edit((d) => { d.about.story.splice(i, 1); })} />
              </div>
            ))}
            <button type="button" className="ad-btn ad-btn-ghost" onClick={() => edit((d) => { d.about.story.push(""); })}>+ Rindkopa</button>
          </div>
        </div>
        <ObjList label="Mūsu ceļš (laika līnija)" value={b.timeline} blank={{ year: "", text: "" }}
          fields={[{ key: "year", label: "Gads" }, { key: "text", label: "Notikums" }]}
          onChange={(v) => edit((d) => { d.about.timeline = v; })} />
        <ObjList label="Vērtības" value={b.values} blank={{ title: "", text: "" }}
          fields={[{ key: "title", label: "Virsraksts" }, { key: "text", label: "Teksts", area: true }]}
          onChange={(v) => edit((d) => { d.about.values = v; })} />
        <ObjList label="Komanda" value={b.team} blank={{ name: "", role: "", image: "" }}
          fields={[{ key: "name", label: "Vārds" }, { key: "role", label: "Amats" }, { key: "image", label: "Foto", image: true }]}
          onChange={(v) => edit((d) => { d.about.team = v; })} />
        <BtnList label="Poga lapas beigās" value={[b.button]} max={1} onChange={(v) => edit((d) => { d.about.button = v[0] || { label: "", href: "" }; })} />
      </Card>
    </div>
  );
}
