import { useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { images } from "../data/images";
import { btnGreen, Field, input, Notice } from "./ui";

export default function Login({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.admin.login(username, password);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-brand-beige p-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[2rem] bg-brand-card p-7 shadow-card-hover">
        <img src={images.logo} alt="" className="mx-auto h-16 w-16 rounded-full" />
        <h1 className="mt-3 text-center font-display text-3xl font-extrabold text-brand-green">Owner login</h1>
        <div className="mt-5 space-y-3">
          <Field label="Username">
            <input className={input} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus required />
          </Field>
          <Field label="Password">
            <input className={input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </Field>
          {error && <Notice kind="error">{error}</Notice>}
          <button className={`${btnGreen} w-full`} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </div>
        <a href="/" className="mt-4 block text-center text-sm font-bold text-brand-green hover:underline">← Back to website</a>
      </form>
    </div>
  );
}
