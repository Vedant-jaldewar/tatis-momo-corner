import { useEffect, useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import type { Settings as S, Stall } from "../../shared/types";
import { api } from "../lib/api";
import { btnGreen, btnOutline, Field, ImageField, input, Notice } from "./ui";

const keys: [Exclude<keyof S, "heroImage" | "aboutImage">, string, string?][] = [
  ["businessName", "Business name"],
  ["phone", "Phone number (shown on Call Now)", "tel"],
  ["whatsapp", "WhatsApp number (digits with country code, e.g. 917350620720)", "tel"],
  ["hours", "Opening hours"],
  ["address", "Address (English)"],
  ["addressLocal", "Address (Marathi)"],
  ["mapsUrl", "Google Maps link (used by Get Directions)", "url"],
  ["mapQuery", "Map search text (used for the embedded map)"],
  ["instagramHandle", "Instagram handle (without @)"],
  ["instagramUrl", "Instagram link", "url"],
];

export default function Settings() {
  const [settings, setSettings] = useState<S | null>(null);
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.admin.settings().then((d) => {
      setSettings(d.settings);
      setStalls(d.stalls);
    }).catch((e: Error) => setMsg({ kind: "error", text: e.message }));
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setBusy(true);
    setMsg(null);
    try {
      const d = await api.admin.saveSettings({ settings, stalls });
      setSettings(d.settings);
      setStalls(d.stalls);
      setMsg({ kind: "ok", text: "Saved. The website now shows the new details." });
    } catch (err) {
      setMsg({ kind: "error", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const patchStall = (i: number, p: Partial<Stall>) => setStalls((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x)));

  if (!settings) return msg ? <Notice kind="error">{msg.text}</Notice> : <p>Loading…</p>;

  return (
    <form onSubmit={save} className="space-y-6">
      <section className="rounded-2xl bg-brand-card p-4 shadow-card">
        <h3 className="font-display text-2xl font-extrabold text-brand-green">Homepage picture</h3>
        <p className="mt-1 text-sm text-brand-ink/70">Shown on the right of the homepage headline. Use a portrait or square photo (a person with a plain/transparent background looks best). Remove it to go back to the default food photo.</p>
        <div className="mt-3"><ImageField label="Hero picture" value={settings.heroImage ?? null} onChange={(heroImage) => setSettings({ ...settings, heroImage })} /></div>
      </section>

      <section className="rounded-2xl bg-brand-card p-4 shadow-card">
        <h3 className="font-display text-2xl font-extrabold text-brand-green">About section picture</h3>
        <p className="mt-1 text-sm text-brand-ink/70">Shown beside “Freshly prepared. Served hot.” Landscape photo (4:3) works best.</p>
        <div className="mt-3"><ImageField label="About picture" value={settings.aboutImage ?? null} onChange={(aboutImage) => setSettings({ ...settings, aboutImage })} /></div>
      </section>

      <section className="rounded-2xl bg-brand-card p-4 shadow-card">
        <h3 className="font-display text-2xl font-extrabold text-brand-green">Contact, hours & links</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {keys.map(([k, l, type]) => (
            <Field key={k} label={l}>
              <input className={input} type={type === "url" ? "url" : "text"} value={settings[k]} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} />
            </Field>
          ))}
        </div>
      </section>

      {stalls.map((s, i) => (
        <section key={s.id} className="rounded-2xl bg-brand-card p-4 shadow-card">
          <h3 className="font-display text-2xl font-extrabold text-brand-green">Stall: {s.name}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Stall name"><input className={input} value={s.name} onChange={(e) => patchStall(i, { name: e.target.value })} /></Field>
            <Field label="Short description"><input className={input} value={s.tagline} onChange={(e) => patchStall(i, { tagline: e.target.value })} /></Field>
          </div>
          <div className="mt-3"><ImageField label="Stall photo" value={s.photo} onChange={(photo) => patchStall(i, { photo })} /></div>
          <p className="mt-4 text-sm font-bold">Menu categories</p>
          <ul className="mt-1 space-y-2">
            {s.categories.map((c, ci) => (
              <li key={c.id} className="flex gap-2">
                <input aria-label="Category name" className={input + " !mt-0"} value={c.title} onChange={(e) => patchStall(i, { categories: s.categories.map((x, j) => (j === ci ? { ...x, title: e.target.value } : x)) })} />
                <input aria-label="Category name in Marathi" className={input + " !mt-0"} value={c.local} onChange={(e) => patchStall(i, { categories: s.categories.map((x, j) => (j === ci ? { ...x, local: e.target.value } : x)) })} />
                <button type="button" aria-label={`Remove category ${c.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-brand-orange hover:bg-brand-orange/10" onClick={() => patchStall(i, { categories: s.categories.filter((_, j) => j !== ci) })}>
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className={`${btnOutline} mt-2`} onClick={() => patchStall(i, { categories: [...s.categories, { id: `cat-${Date.now().toString(36)}`, title: "New category", local: "" }] })}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add category
          </button>
        </section>
      ))}

      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      <button className={btnGreen} disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
    </form>
  );
}
