import type { Content, Location, NewsPost } from "@/lib/types";
import { A, Button, DishCard, Kicker, isPublic, telHref, PhoneIcon } from "./ui";

export function Hero({ c }: { c: Content }) {
  const h = c.hero;
  return (
    <section className="hero">
      <div className="wrap hero-in">
        <div className="hero-copy">
          {h.kicker && <p className="hero-kicker">{h.kicker}</p>}
          <h1>
            {h.title1}
            <br />
            <span className="hl">{h.title2}</span>
          </h1>
          <p className="hero-sub">{h.subtitle}</p>
          <div className="btn-row">
            {h.buttons.map((b, i) => (
              <Button key={i} b={b} fallback={i === 0 ? "primary" : "outline"} dark />
            ))}
          </div>
          {h.stats.length > 0 && (
            <div className="stats">
              {h.stats.map((s, i) => (
                <div key={i}>
                  <div className="stat-v">{s.value}</div>
                  <div className="stat-l">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="hero-art">
          {h.image && <img src={h.image} alt="" />}
          {h.badgeTitle && (
            <div className="award">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="6" />
                <path d="M8.2 13.2 7 22l5-3 5 3-1.2-8.8" />
              </svg>
              <div>
                <strong>{h.badgeTitle}</strong>
                <span>{h.badgeText}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Strip({ c }: { c: Content }) {
  if (!c.strip.enabled || !c.strip.words.length) return null;
  const words = [...c.strip.words, ...c.strip.words, ...c.strip.words];
  return (
    <div className="strip" aria-hidden="true">
      <div className="strip-track">
        {[...words, ...words].map((w, i) => (
          <span key={i}>{w}<i>✦</i></span>
        ))}
      </div>
    </div>
  );
}

export function Featured({ c }: { c: Content }) {
  if (!c.featured.enabled) return null;
  const items = c.items.filter((i) => i.featured && isPublic(i)).slice(0, 8);
  if (!items.length) return null;
  return (
    <section className="section wrap">
      <div className="sec-head">
        <div>
          <Kicker>{c.featured.kicker}</Kicker>
          <h2>{c.featured.title}</h2>
        </div>
        {c.featured.button?.label && <A href={c.featured.button.href} className="more">{c.featured.button.label} →</A>}
      </div>
      <div className="dish-grid">
        {items.map((i) => <DishCard key={i.id} item={i} />)}
      </div>
    </section>
  );
}

export function LocationCard({ l }: { l: Location }) {
  return (
    <article className="loc" id={l.id}>
      {l.image && <img src={l.image} alt={l.city} className="loc-img" />}
      <h3>{l.city}</h3>
      <p className="loc-addr">{l.address}</p>
      <p className="loc-hours">{l.hours}</p>
      {l.note && <p className="loc-note">{l.note}</p>}
      {l.phone && (
        <a href={telHref(l.phone)} className="loc-phone"><PhoneIcon /> {l.phone}</a>
      )}
      <div className="loc-btns">
        {l.buttons.map((b, i) => (
          <A key={i} href={b.href} className="chip">{b.label}</A>
        ))}
      </div>
    </article>
  );
}

export function Locations({ c, title = true }: { c: Content; title?: boolean }) {
  if (!c.locationsSection.enabled) return null;
  return (
    <section className="band-light" id="lokacijas">
      <div className="section wrap">
        {title && (
          <div className="sec-head">
            <div>
              <Kicker>{c.locationsSection.kicker}</Kicker>
              <h2>{c.locationsSection.title}</h2>
            </div>
          </div>
        )}
        <div className="loc-grid">
          {c.locations.map((l) => <LocationCard key={l.id} l={l} />)}
        </div>
      </div>
    </section>
  );
}

export function Catering({ c, full = false }: { c: Content; full?: boolean }) {
  const k = c.catering;
  if (!k.enabled) return null;
  return (
    <section className="band-dark">
      <div className="section wrap cat-in">
        <div className="cat-copy">
          <Kicker>{k.kicker}</Kicker>
          <h2>{k.title}</h2>
          <p className="lead">{k.text}</p>
          {full && k.eventTypes.length > 0 && (
            <ul className="tags">
              {k.eventTypes.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          )}
          <ol className="steps">
            {k.steps.map((s, i) => (
              <li key={i}><span>{String(i + 1).padStart(2, "0")}</span>{s}</li>
            ))}
          </ol>
          <div className="btn-row">
            {k.buttons.map((b, i) => <Button key={i} b={b} fallback={i === 0 ? "primary" : "outline"} dark />)}
            {!full && <A href="/izbraukumi" className="more on-dark">Vairāk par izbraukumiem →</A>}
          </div>
        </div>
        {k.image && <img src={k.image} alt="" className="cat-img" />}
      </div>
    </section>
  );
}

export function NewsCard({ p }: { p: NewsPost }) {
  const inner = (
    <>
      {p.image && <img src={p.image} alt="" className="news-img" loading="lazy" />}
      <div className="news-body">
        {p.tag && <span className="news-tag">{p.tag}</span>}
        <h3>{p.title}</h3>
        {p.text && <p>{p.text}</p>}
      </div>
    </>
  );
  return p.href ? <A href={p.href} className="news">{inner}</A> : <article className="news">{inner}</article>;
}

export function News({ c, limit }: { c: Content; limit?: number }) {
  if (!c.news.enabled) return null;
  const posts = c.news.posts.filter((p) => p.visible).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const shown = limit ? posts.slice(0, limit) : posts;
  if (!shown.length) return null;
  return (
    <section className="section wrap">
      <div className="sec-head">
        <div>
          <Kicker>{c.news.kicker}</Kicker>
          <h2>{c.news.title}</h2>
        </div>
        <div className="sec-links">
          {limit && posts.length > limit && <A href="/jaunumi" className="more">Visi jaunumi →</A>}
          {c.news.button?.label && <A href={c.news.button.href} className="more">{c.news.button.label} →</A>}
        </div>
      </div>
      <div className="news-grid">
        {shown.map((p) => <NewsCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}

export function PageTitle({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="page-title">
      <div className="wrap">
        <Kicker>{kicker}</Kicker>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}

export function Awards({ c, full = false }: { c: Content; full?: boolean }) {
  const a = c.awards;
  if (!a.enabled) return null;
  return (
    <section className="awards" id="cempioni">
      <div className="section wrap">
        <div className="aw-top">
          <div className="aw-copy">
            <p className="kicker">{a.kicker}</p>
            <h2>{a.title}</h2>
            <p className="lead">{a.text}</p>
            {a.button?.label && <div className="btn-row"><Button b={a.button} dark /></div>}
          </div>
          {a.image && <img src={a.image} alt="" className="aw-img" loading="lazy" />}
        </div>
        <div className="aw-grid">
          {a.items.map((x, i) => (
            <div key={i} className="aw-card">
              <div className="aw-medal" aria-hidden="true">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></svg>
              </div>
              {x.year && <span className="aw-year">{x.year}</span>}
              <h3>{x.title}</h3>
              {x.text && <p>{x.text}</p>}
            </div>
          ))}
        </div>
        {(full || a.press.length > 0) && a.press.length > 0 && (
          <div className="press">
            <h3>Par mums raksta</h3>
            <div className="press-list">
              {a.press.map((p, i) => (
                <A key={i} href={p.href} className="press-item">
                  <span className="press-src">{p.source}</span>
                  <span>{p.title}</span>
                  <span aria-hidden="true">↗</span>
                </A>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function AboutTeaser({ c }: { c: Content }) {
  const a = c.about;
  if (!a.enabled) return null;
  return (
    <section className="section wrap about-teaser">
      {a.image && <img src={a.image} alt="" className="about-img" loading="lazy" />}
      <div className="about-copy">
        <Kicker>{a.kicker}</Kicker>
        <h2>{a.title}</h2>
        <p className="lead">{a.intro}</p>
        {a.story[0] && <p>{a.story[0]}</p>}
        <div className="btn-row"><A href="/par-mums" className="btn btn-primary">Mūsu stāsts</A></div>
      </div>
    </section>
  );
}

export function About({ c }: { c: Content }) {
  const a = c.about;
  return (
    <>
      <section className="section wrap about-teaser">
        {a.image && <img src={a.image} alt="" className="about-img" />}
        <div className="about-copy">
          <p className="lead strong">{a.intro}</p>
          {a.story.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </section>
      {a.timeline.length > 0 && (
        <section className="band-dark">
          <div className="section wrap">
            <Kicker>Mūsu ceļš</Kicker>
            <ol className="timeline">
              {a.timeline.map((t, i) => (
                <li key={i}><span>{t.year}</span><p>{t.text}</p></li>
              ))}
            </ol>
          </div>
        </section>
      )}
      {a.values.length > 0 && (
        <section className="section wrap">
          <div className="values">
            {a.values.map((v, i) => (
              <div key={i} className="value"><h3>{v.title}</h3><p>{v.text}</p></div>
            ))}
          </div>
        </section>
      )}
      {a.team.length > 0 && (
        <section className="band-light">
          <div className="section wrap">
            <Kicker>Komanda</Kicker>
            <div className="team">
              {a.team.map((m, i) => (
                <div key={i} className="member">
                  {m.image ? <img src={m.image} alt={m.name} /> : <div className="member-ph" aria-hidden="true">{m.name.slice(0, 1)}</div>}
                  <h3>{m.name}</h3>
                  {m.role && <p>{m.role}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      {a.button?.label && (
        <div className="wrap" style={{ padding: "56px 24px 96px", textAlign: "center" }}>
          <Button b={a.button} />
        </div>
      )}
    </>
  );
}
