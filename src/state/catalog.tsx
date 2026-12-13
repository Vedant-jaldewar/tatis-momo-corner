import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { GalleryImage, Product, PublicCatalog, Settings, Stall } from "../../shared/types";
import { api } from "../lib/api";

interface CatalogValue {
  status: "loading" | "ready" | "error";
  error: string;
  settings: Settings;
  stalls: Stall[];
  products: Product[];
  gallery: GalleryImage[];
  productById: (id: string) => Product | undefined;
  reload: () => void;
}

/** Shown only while the very first load is running or if the server cannot be reached. */
const emptySettings: Settings = {
  businessName: "Tati's Momo Corner",
  address: "",
  addressLocal: "",
  phone: "",
  whatsapp: "",
  hours: "",
  mapsUrl: "",
  mapQuery: "",
  instagramHandle: "tatis_momo_corner",
  instagramUrl: "https://www.instagram.com/tatis_momo_corner/",
};

const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicCatalog | null>(null);
  const [status, setStatus] = useState<CatalogValue["status"]>("loading");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setStatus((s) => (s === "ready" ? s : "loading"));
    api
      .catalog()
      .then((d) => {
        setData(d);
        setStatus("ready");
      })
      .catch((e: Error) => {
        setError(e.message);
        setStatus((s) => (s === "ready" ? s : "error"));
      });
  }, []);

  useEffect(load, [load]);

  const value = useMemo<CatalogValue>(() => {
    const products = data?.products ?? [];
    const map = new Map(products.map((p) => [p.id, p]));
    return {
      status,
      error,
      settings: data?.settings ?? emptySettings,
      stalls: data?.stalls ?? [],
      products,
      gallery: data?.gallery ?? [],
      productById: (id) => map.get(id),
      reload: load,
    };
  }, [data, status, error, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside <CatalogProvider>");
  return ctx;
}
