import { useRef, useState, type ReactNode } from "react";
import { ImagePlus } from "lucide-react";
import { uploadImage } from "./imageUpload";

export const input = "mt-1 w-full rounded-xl border-2 border-brand-green/20 bg-white px-3 py-2.5 text-base outline-none focus:border-brand-green";
export const btnGreen = "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-green px-5 font-display text-[15px] font-bold text-white transition hover:bg-[#055a20] disabled:opacity-60";
export const btnOutline = "inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-brand-green px-5 font-display text-[15px] font-bold text-brand-green transition hover:bg-brand-green hover:text-white disabled:opacity-60";
export const btnDanger = "inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-brand-orange px-5 font-display text-[15px] font-bold text-brand-orange transition hover:bg-brand-orange hover:text-white disabled:opacity-60";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-bold text-brand-ink">
      {label}
      {children}
    </label>
  );
}

export function Notice({ kind, children }: { kind: "ok" | "error"; children: ReactNode }) {
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-xl px-3 py-2 text-sm font-bold ${kind === "error" ? "bg-brand-orange/10 text-brand-orange" : "bg-brand-green/10 text-brand-green"}`}>
      {children}
    </p>
  );
}

/** Photo picker: shows the current photo, uploads a new one on choose. */
export function ImageField({ value, onChange, label = "Photo" }: { value: string | null; onChange: (url: string | null) => void; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      onChange(await uploadImage(file));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };
  return (
    <div>
      <p className="text-sm font-bold text-brand-ink">{label}</p>
      <div className="mt-1 flex items-center gap-3">
        <div className="grid h-20 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-beige text-brand-ink/40">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-6 w-6" aria-hidden="true" />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnOutline} disabled={busy} onClick={() => ref.current?.click()}>
            {busy ? "Uploading…" : value ? "Change photo" : "Upload photo"}
          </button>
          {value && (
            <button type="button" className="px-3 text-sm font-bold text-brand-orange hover:underline" onClick={() => onChange(null)}>
              Remove
            </button>
          )}
        </div>
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {err && <p className="mt-1 text-sm font-bold text-brand-orange">{err}</p>}
    </div>
  );
}
