import type { Btn, MenuItem } from "@/lib/types";

export const price = (p: number | null) =>
  p == null ? "" : `${p.toFixed(2).replace(".", ",")} €`;

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Saite, kas pati saprot ārējas saites, tel:, mailto: un iekšējās lapas. */
export function A({ href, className, children, style }: { href: string; className?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  const ext = /^https?:\/\//.test(href);
  return (
    <a href={href || "#"} className={className} style={style} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

export function Button({ b, fallback = "primary", dark = false }: { b: Btn; fallback?: "primary" | "outline"; dark?: boolean }) {
  if (!b?.label) return null;
  const s = b.style || fallback;
  return (
    <A href={b.href} className={`btn btn-${s}${dark ? " on-dark" : ""}`}>
      {b.href.startsWith("tel:") && <PhoneIcon />}
      {b.label}
    </A>
  );
}

export function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

export function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="kicker">{children}</p>;
}

export function DishCard({ item }: { item: MenuItem }) {
  return (
    <article className="dish">
      <div className="dish-img">
        {item.image ? <img src={item.image} alt={item.name} loading="lazy" /> : <div className="dish-ph" aria-hidden="true">🔥</div>}
        {item.badge && <span className="badge">{item.badge}</span>}
      </div>
      <div className="dish-body">
        <div className="dish-top">
          <h3>{item.name}</h3>
          <span className="price">{price(item.price)}</span>
        </div>
        {item.description && <p>{item.description}</p>}
      </div>
    </article>
  );
}

/** Ēdiens publiski redzams tikai, ja ieslēgts un tam ir cena. */
export const isPublic = (i: MenuItem) => i.visible && i.price != null;
