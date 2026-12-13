import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Product, Stall } from "../../shared/types";
import { api, type ProductInput } from "../lib/api";
import { formatPrice } from "../lib/format";
import { btnDanger, btnGreen, btnOutline, Field, ImageField, input, Notice } from "./ui";

type Draft = ProductInput & { id?: string; priceText: string };

export default function Products() {
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stallId, setStallId] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [p, s] = await Promise.all([api.admin.products(), api.admin.settings()]);
      setProducts(p);
      setStalls(s.stalls);
      setStallId((cur) => cur || s.stalls[0]?.id || "");
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const stall = stalls.find((s) => s.id === stallId);
  const list = products.filter((p) => p.stallId === stallId).sort((a, b) => a.sort - b.sort);

  const blank = (): Draft => ({
    stallId,
    categoryId: stall?.categories[0]?.id ?? "",
    name: "",
    local: "",
    price: null,
    priceText: "",
    image: null,
    available: true,
    sundaySpecial: false,
  });
  const edit = (p: Product): Draft => ({ ...p, priceText: p.price === null ? "" : String(p.price) });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError("");
    const { id, priceText, ...rest } = draft;
    const body: ProductInput = { ...rest, price: priceText.trim() === "" ? null : Number(priceText) };
    try {
      if (id) await api.admin.updateProduct(id, body);
      else await api.admin.createProduct(body);
      setDraft(null);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async (p: Product) => {
    if (!confirm(`Delete “${p.name}” from the menu?`)) return;
    try {
      await api.admin.deleteProduct(p.id);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const toggle = async (p: Product) => {
    const { id, sort: _s, ...rest } = p;
    void _s;
    try {
      await api.admin.updateProduct(id, { ...rest, available: !p.available });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {stalls.map((s) => (
          <button key={s.id} onClick={() => setStallId(s.id)} className={`rounded-full px-4 py-2 font-display font-bold ${s.id === stallId ? "bg-brand-green text-white" : "bg-brand-card text-brand-green"}`}>
            {s.name}
          </button>
        ))}
        <button className={`${btnGreen} ml-auto`} onClick={() => setDraft(blank())}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add item
        </button>
      </div>
      {error && <div className="mt-3"><Notice kind="error">{error}</Notice></div>}

      {draft && (
        <form onSubmit={save} className="mt-4 rounded-2xl border-2 border-brand-green bg-brand-card p-4">
          <h3 className="font-display text-2xl font-extrabold text-brand-green">{draft.id ? "Edit item" : "New item"}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Name (English)"><input className={input} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={80} required /></Field>
            <Field label="Name (Marathi, optional)"><input className={input} value={draft.local} onChange={(e) => setDraft({ ...draft, local: e.target.value })} maxLength={80} /></Field>
            <Field label="Stall">
              <select className={input} value={draft.stallId} onChange={(e) => {
                const s = stalls.find((x) => x.id === e.target.value);
                setDraft({ ...draft, stallId: e.target.value, categoryId: s?.categories[0]?.id ?? "" });
              }}>
                {stalls.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Category">
              <select className={input} value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}>
                {(stalls.find((s) => s.id === draft.stallId)?.categories ?? []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </Field>
            <Field label="Price in ₹ (leave empty if not decided)"><input className={input} inputMode="decimal" value={draft.priceText} onChange={(e) => setDraft({ ...draft, priceText: e.target.value })} /></Field>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={draft.available} onChange={(e) => setDraft({ ...draft, available: e.target.checked })} className="h-5 w-5 accent-[#066926]" /> Available on the menu</label>
              <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={draft.sundaySpecial} onChange={(e) => setDraft({ ...draft, sundaySpecial: e.target.checked })} className="h-5 w-5 accent-[#066926]" /> Sunday Special (featured)</label>
            </div>
          </div>
          <div className="mt-3"><ImageField value={draft.image} onChange={(image) => setDraft({ ...draft, image })} /></div>
          <div className="mt-4 flex gap-2">
            <button className={btnGreen} disabled={busy}>{busy ? "Saving…" : "Save"}</button>
            <button type="button" className={btnOutline} onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      )}

      <ul className="mt-4 space-y-2">
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-brand-card p-3 shadow-card">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-beige">{p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{p.name} {p.sundaySpecial && <span className="rounded-full bg-brand-orange px-2 py-0.5 text-xs text-white">Sunday</span>}</p>
              <p className="text-sm text-brand-ink/60">{stall?.categories.find((c) => c.id === p.categoryId)?.title} · {formatPrice(p.price) || "No price"}</p>
            </div>
            <button onClick={() => toggle(p)} className={`rounded-full px-3 py-1.5 text-sm font-bold ${p.available ? "bg-brand-green/10 text-brand-green" : "bg-brand-orange/10 text-brand-orange"}`} aria-label={`${p.name} is ${p.available ? "available" : "hidden"}. Toggle`}>
              {p.available ? "Available" : "Hidden"}
            </button>
            <button className="grid h-10 w-10 place-items-center rounded-full text-brand-green hover:bg-brand-green/10" onClick={() => setDraft(edit(p))} aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></button>
            <button className="grid h-10 w-10 place-items-center rounded-full text-brand-orange hover:bg-brand-orange/10" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
        {list.length === 0 && <p className="py-8 text-center text-brand-ink/60">No items on this stall yet.</p>}
      </ul>
      <span className="hidden"><button className={btnDanger} /></span>
    </div>
  );
}
