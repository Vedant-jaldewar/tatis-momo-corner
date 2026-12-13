import { useEffect, useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import type { GalleryImage } from "../../shared/types";
import { api } from "../lib/api";
import { uploadImage } from "./imageUpload";
import { btnDanger, btnGreen, btnOutline, input, Notice } from "./ui";

export default function Gallery() {
  const [items, setItems] = useState<GalleryImage[] | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const addRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const replaceId = useRef<string | null>(null);

  const load = () => api.admin.gallery().then(setItems).catch((e) => setMsg({ kind: "error", text: e.message }));
  useEffect(() => { void load(); }, []);

  async function addMany(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setMsg(null);
    let ok = 0; const errs: string[] = [];
    for (const f of Array.from(files)) {
      try { await api.admin.addGallery(await uploadImage(f)); ok++; } catch (e) { errs.push(`${f.name}: ${(e as Error).message}`); }
    }
    await load(); setBusy(false);
    if (addRef.current) addRef.current.value = "";
    setMsg(errs.length ? { kind: "error", text: `${ok} added. ${errs.join(" · ")}` } : { kind: "ok", text: `${ok} photo${ok === 1 ? "" : "s"} added – now showing on the website.` });
  }

  async function replaceOne(files: FileList | null) {
    const id = replaceId.current;
    if (!files?.[0] || !id) return;
    setBusy(true); setMsg(null);
    try { await api.admin.updateGallery(id, { url: await uploadImage(files[0]) }); setMsg({ kind: "ok", text: "Photo replaced." }); }
    catch (e) { setMsg({ kind: "error", text: (e as Error).message }); }
    if (replaceRef.current) replaceRef.current.value = "";
    await load(); setBusy(false);
  }

  async function remove(g: GalleryImage) {
    if (!window.confirm("Delete this photo from the gallery?")) return;
    try { await api.admin.deleteGallery(g.id); setMsg({ kind: "ok", text: "Photo deleted." }); await load(); }
    catch (e) { setMsg({ kind: "error", text: (e as Error).message }); }
  }

  async function saveCaption(g: GalleryImage, caption: string) {
    if (caption === g.caption) return;
    try { await api.admin.updateGallery(g.id, { caption }); setMsg({ kind: "ok", text: "Caption saved." }); await load(); }
    catch (e) { setMsg({ kind: "error", text: (e as Error).message }); }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-green">Food Gallery</h1>
          <p className="text-brand-ink/70">Photos you add here appear in the “Food Gallery” section of the website. With no photos, the section stays hidden.</p>
        </div>
        <button className={btnGreen} disabled={busy} onClick={() => addRef.current?.click()}>
          <ImagePlus className="h-5 w-5" aria-hidden="true" /> {busy ? "Working…" : "Add photos"}
        </button>
        <input ref={addRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void addMany(e.target.files)} />
        <input ref={replaceRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void replaceOne(e.target.files)} />
      </div>
      {msg && <div className="mt-4"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
      {items === null ? <p className="mt-6">Loading…</p> : items.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-brand-card p-6 text-brand-ink/70">No photos yet. Tap “Add photos” – you can pick several at once.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((g) => (
            <li key={g.id} className="overflow-hidden rounded-2xl bg-white shadow-card">
              <img src={g.url} alt={g.caption || "Gallery photo"} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              <div className="space-y-3 p-3">
                <input className={input} defaultValue={g.caption} maxLength={80} placeholder="Caption (optional)" aria-label="Caption" onBlur={(e) => void saveCaption(g, e.target.value.trim())} />
                <div className="flex gap-2">
                  <button className={`${btnOutline} flex-1`} disabled={busy} onClick={() => { replaceId.current = g.id; replaceRef.current?.click(); }}>
                    <RefreshCw className="h-4 w-4" aria-hidden="true" /> Replace
                  </button>
                  <button className={`${btnDanger} flex-1`} onClick={() => void remove(g)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
