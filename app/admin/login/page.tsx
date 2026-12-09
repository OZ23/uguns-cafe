"use client";
import { useState } from "react";
import "../admin.css";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (r.ok) location.href = "/admin";
    else {
      setErr((await r.json().catch(() => ({}))).error || "Neizdevās");
      setBusy(false);
    }
  }

  return (
    <div className="ad-login">
      <form onSubmit={submit} className="ad-card ad-login-card">
        <div className="ad-logo">UGUNS <span>admin</span></div>
        <label className="ad-field">
          <span>Parole</span>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" />
        </label>
        {err && <p className="ad-err">{err}</p>}
        <button className="ad-btn ad-btn-primary" disabled={busy || !pw}>{busy ? "Ienāk…" : "Ienākt"}</button>
      </form>
    </div>
  );
}
