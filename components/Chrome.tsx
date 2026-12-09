import type { Content } from "@/lib/types";
import { A, Button } from "./ui";
import MobileNav from "./MobileNav";

export function Logo({ c, light = false }: { c: Content; light?: boolean }) {
  if (c.brand.logo) {
    return <img src={c.brand.logo} alt={c.brand.name} style={{ height: c.brand.logoHeight || 44, width: "auto", display: "block" }} />;
  }
  return (
    <span className={`wordmark${light ? " light" : ""}`}>
      <span className="wm-name">{c.brand.name}</span>
      <span className="wm-tag">{c.brand.tagline}</span>
    </span>
  );
}

export function Header({ c }: { c: Content }) {
  return (
    <>
      {c.topbar.enabled && (
        <div className="topbar">
          <div className="wrap topbar-in">
            <span>{c.topbar.text}</span>
            <nav aria-label="Pilsētas" className="topbar-links">
              {c.topbar.links.map((l, i) => (
                <A key={i} href={l.href}>{l.label}</A>
              ))}
            </nav>
          </div>
        </div>
      )}
      <header className="header">
        <div className="wrap header-in">
          <a href="/" aria-label={`${c.brand.name} — sākumlapa`}><Logo c={c} light /></a>
          <nav aria-label="Galvenā navigācija" className="nav">
            {c.nav.map((l, i) => (
              <A key={i} href={l.href}>{l.label}</A>
            ))}
          </nav>
          <div className="header-btns">
            {c.headerButtons.map((b, i) => (
              <Button key={i} b={b} fallback={i === c.headerButtons.length - 1 ? "primary" : "outline"} dark />
            ))}
          </div>
          <MobileNav links={c.nav} buttons={c.headerButtons} />
        </div>
      </header>
    </>
  );
}

export function Footer({ c }: { c: Content }) {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <Logo c={c} light />
          <p>{c.footer.text}</p>
        </div>
        <FooterCol title="Lapa" links={c.footer.links} />
        <FooterCol title="Sazinies" links={c.footer.contacts} />
        <FooterCol title="Seko mums" links={c.footer.socials} />
      </div>
      <div className="wrap footer-bottom">
        <span>{c.footer.copyright}</span>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  if (!links?.length) return null;
  return (
    <div className="footer-col">
      <h3>{title}</h3>
      {links.map((l, i) => (
        <A key={i} href={l.href}>{l.label}</A>
      ))}
    </div>
  );
}
