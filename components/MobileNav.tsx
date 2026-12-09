"use client";
import { useState } from "react";
import type { Btn } from "@/lib/types";

export default function MobileNav({ links, buttons }: { links: Btn[]; buttons: Btn[] }) {
  const [open, setOpen] = useState(false);
  const ext = (h: string) => (/^https?:\/\//.test(h) ? { target: "_blank", rel: "noopener noreferrer" } : {});
  return (
    <>
      <button className="burger" aria-label={open ? "Aizvērt izvēlni" : "Atvērt izvēlni"} aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="mnav" onClick={() => setOpen(false)}>
          {links.map((l, i) => (
            <a key={i} href={l.href} {...ext(l.href)}>{l.label}</a>
          ))}
          <div className="mnav-btns">
            {buttons.map((b, i) => (
              <a key={i} href={b.href} className={`btn btn-${b.style || (i === buttons.length - 1 ? "primary" : "outline")}`} {...ext(b.href)}>{b.label}</a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
