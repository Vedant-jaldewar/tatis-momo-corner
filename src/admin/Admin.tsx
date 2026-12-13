import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { images } from "../data/images";
import { api } from "../lib/api";
import Gallery from "./Gallery";
import Login from "./Login";
import Orders from "./Orders";
import Products from "./Products";
import Settings from "./Settings";

const tabs = [
  ["orders", "Orders"],
  ["products", "Menu & Products"],
  ["gallery", "Gallery"],
  ["settings", "Stalls & Settings"],
] as const;

export default function Admin() {
  const [auth, setAuth] = useState<"checking" | "in" | "out">("checking");
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("orders");

  useEffect(() => {
    document.title = "Admin – Tati's Momo Corner";
    api.admin.me().then(() => setAuth("in")).catch(() => setAuth("out"));
  }, []);

  if (auth === "checking") return <p className="p-8">Loading…</p>;
  if (auth === "out") return <Login onDone={() => setAuth("in")} />;

  return (
    <div className="min-h-screen bg-brand-beige">
      <header className="sticky top-0 z-40 border-b border-brand-green/10 bg-brand-cream">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2 font-display text-lg font-extrabold text-brand-green">
            <img src={images.logo} alt="" className="h-9 w-9 rounded-full" /> Admin
          </a>
          <div className="flex items-center gap-2">
            <a href="/" className="hidden text-sm font-bold text-brand-green hover:underline sm:inline">View website</a>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-brand-green px-4 font-bold text-brand-green hover:bg-brand-green hover:text-white"
              onClick={async () => {
                await api.admin.logout().catch(() => undefined);
                setAuth("out");
              }}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
            </button>
          </div>
        </div>
        <nav className="container-page flex gap-2 overflow-x-auto pb-3" aria-label="Admin sections">
          {tabs.map(([id, l]) => (
            <button key={id} onClick={() => setTab(id)} aria-current={tab === id} className={`shrink-0 rounded-full px-5 py-2 font-display font-bold ${tab === id ? "bg-brand-green text-white" : "bg-brand-card text-brand-green"}`}>
              {l}
            </button>
          ))}
        </nav>
      </header>
      <main className="container-page py-6">
        {tab === "orders" && <Orders />}
        {tab === "products" && <Products />}
        {tab === "gallery" && <Gallery />}
        {tab === "settings" && <Settings />}
      </main>
    </div>
  );
}
