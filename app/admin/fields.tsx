"use client";
import { useRef, useState } from "react";
import type { Btn } from "@/lib/types";

export function Field({ label, value, onChange, placeholder, hint, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; hint?: string; type?: string }) {
  return (
    <label className="ad-field">
      <span>{label}</span>
      <input type={type} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Area({ label, value, onChange, rows = 3, hint }: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string }) {
  return (
    <label className="ad-field">
      <span>{label}</span>
      <textarea rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function PriceField({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const [txt, setTxt] = useState(value == null ? "" : value.toFixed(2).replace(".", ","));
  return (
    <label className="ad-field">
      <span>Cena, €</span>
      <input
        inputMode="decimal"
        value={txt}
        placeholder="piem. 9,20"
        className={value == null ? "ad-warn-input" : ""}
        onChange={(e) => {
          const t = e.target.value.replace(/[^\d.,]/g, "");
          setTxt(t);
          const n = parseFloat(t.replace(",", "."));
          onChange(t === "" || isNaN(n) ? null : Math.round(n * 100) / 100);
        }}
      />
      {value == null && <small className="ad-warn">Bez cenas ēdiens lapā netiek rādīts</small>}
    </label>
  );
}

export function NumField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <label className="ad-field">
      <span>{label}</span>
      <input type="number" value={value} min={min} max={max} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="ad-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="ad-switch" aria-hidden="true" />
      {label}
    </label>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="ad-field ad-color">
      <span>{label}</span>
      <div>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </label>
  );
}

export function ImageField({ label, value, onChange, wide = false }: { label: string; value: string; onChange: (v: string) => void; wide?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function upload(f: File) {
    setBusy(true);
    setErr("");
    const fd = new FormData();
    fd.append("file", f);
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) onChange(j.url);
    else setErr(j.error || "Augšupielāde neizdevās");
  }

  async function fromUrl() {
    const url = prompt("Ielīmē bildes saiti (https://…)");
    if (!url) return;
    setBusy(true);
    setErr("");
    const r = await fetch("/api/admin/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) onChange(j.url);
    else setErr(j.error || "Neizdevās");
  }

  return (
    <div className="ad-field">
      <span>{label}</span>
      <div
        className={`ad-img${wide ? " wide" : ""}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) upload(f);
        }}
      >
        {value ? <img src={value} alt="" /> : <div className="ad-img-empty">Ievelc bildi vai spied “Augšupielādēt”</div>}
        {busy && <div className="ad-img-busy">Augšupielādē…</div>}
      </div>
      <div className="ad-row">
        <button type="button" className="ad-btn" onClick={() => ref.current?.click()}>Augšupielādēt</button>
        <button type="button" className="ad-btn ad-btn-ghost" onClick={fromUrl}>No saites</button>
        {value && <button type="button" className="ad-btn ad-btn-ghost" onClick={() => onChange("")}>Noņemt</button>}
      </div>
      {err && <small className="ad-warn">{err}</small>}
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
    </div>
  );
}

const LINK_HINT = "Saite: https://… · lapa: /edienkarte · zvans: tel:+37120000000 · e-pasts: mailto:info@…";

export function BtnList({ label, value, onChange, withStyle = false, max }: { label: string; value: Btn[]; onChange: (v: Btn[]) => void; withStyle?: boolean; max?: number }) {
  const set = (i: number, p: Partial<Btn>) => onChange(value.map((b, j) => (j === i ? { ...b, ...p } : b)));
  const move = (i: number, d: number) => {
    const a = [...value];
    const [x] = a.splice(i, 1);
    a.splice(i + d, 0, x);
    onChange(a);
  };
  return (
    <div className="ad-field">
      <span>{label}</span>
      <div className="ad-list">
        {value.map((b, i) => (
          <div key={i} className="ad-btnrow">
            <input value={b.label} placeholder="Teksts" onChange={(e) => set(i, { label: e.target.value })} aria-label="Pogas teksts" />
            <input value={b.href} placeholder="Saite vai tel:+371…" onChange={(e) => set(i, { href: e.target.value })} aria-label="Pogas saite" />
            {withStyle && (
              <select value={b.style || ""} onChange={(e) => set(i, { style: (e.target.value || undefined) as Btn["style"] })} aria-label="Pogas stils">
                <option value="">Auto</option>
                <option value="primary">Pilna</option>
                <option value="outline">Kontūra</option>
              </select>
            )}
            <Mini onUp={i > 0 ? () => move(i, -1) : undefined} onDown={i < value.length - 1 ? () => move(i, 1) : undefined} onDel={() => onChange(value.filter((_, j) => j !== i))} />
          </div>
        ))}
        {(!max || value.length < max) && (
          <button type="button" className="ad-btn ad-btn-ghost" onClick={() => onChange([...value, { label: "", href: "" }])}>+ Pievienot</button>
        )}
      </div>
      <small>{LINK_HINT}</small>
    </div>
  );
}

export function StrList({ label, value, onChange, placeholder }: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <div className="ad-field">
      <span>{label}</span>
      <div className="ad-list">
        {value.map((s, i) => (
          <div key={i} className="ad-btnrow">
            <input value={s} placeholder={placeholder} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
            <Mini
              onUp={i > 0 ? () => { const a = [...value]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; onChange(a); } : undefined}
              onDown={i < value.length - 1 ? () => { const a = [...value]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; onChange(a); } : undefined}
              onDel={() => onChange(value.filter((_, j) => j !== i))}
            />
          </div>
        ))}
        <button type="button" className="ad-btn ad-btn-ghost" onClick={() => onChange([...value, ""])}>+ Pievienot</button>
      </div>
    </div>
  );
}

export function Mini({ onUp, onDown, onDel, onCopy }: { onUp?: () => void; onDown?: () => void; onDel?: () => void; onCopy?: () => void }) {
  return (
    <div className="ad-mini">
      <button type="button" onClick={onUp} disabled={!onUp} aria-label="Uz augšu" title="Uz augšu">↑</button>
      <button type="button" onClick={onDown} disabled={!onDown} aria-label="Uz leju" title="Uz leju">↓</button>
      {onCopy && <button type="button" onClick={onCopy} aria-label="Dublēt" title="Dublēt">⧉</button>}
      {onDel && (
        <button type="button" className="del" onClick={() => confirm("Tiešām dzēst?") && onDel()} aria-label="Dzēst" title="Dzēst">✕</button>
      )}
    </div>
  );
}

export function Card({ title, children, actions }: { title?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="ad-card">
      {(title || actions) && (
        <div className="ad-card-head">
          {title && <h2>{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || uid("k");
