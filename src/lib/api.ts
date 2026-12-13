import type { GalleryImage, Order, OrderStatus, PlaceOrderRequest, PlaceOrderResponse, Product, PublicCatalog, Settings, Stall } from "../../shared/types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Could not reach the server. Please check your internet connection and try again.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error ?? "Something went wrong.", res.status);
  return data as T;
}

export interface Stats {
  newOrders: number;
  ordersToday: number;
  salesToday: number;
  totalOrders: number;
  products: number;
  hidden: number;
}

export type ProductInput = Omit<Product, "id" | "sort">;

export const api = {
  catalog: () => request<PublicCatalog>("/api/catalog"),
  placeOrder: (body: PlaceOrderRequest) => request<PlaceOrderResponse>("/api/orders", "POST", body),
  admin: {
    me: () => request<{ ok: true; username: string }>("/api/admin/me"),
    login: (username: string, password: string) => request<{ ok: true; username: string }>("/api/admin/login", "POST", { username, password }),
    logout: () => request<{ ok: true }>("/api/admin/logout", "POST", {}),
    stats: () => request<Stats>("/api/admin/stats"),
    orders: (status = "") => request<Order[]>(`/api/admin/orders${status ? `?status=${status}` : ""}`),
    setOrderStatus: (id: string, status: OrderStatus) => request<Order>(`/api/admin/orders/${id}`, "PATCH", { status }),
    deleteOrder: (id: string) => request<{ ok: true }>(`/api/admin/orders/${id}`, "DELETE"),
    products: () => request<Product[]>("/api/admin/products"),
    createProduct: (p: ProductInput) => request<Product>("/api/admin/products", "POST", p),
    updateProduct: (id: string, p: ProductInput) => request<Product>(`/api/admin/products/${id}`, "PUT", p),
    deleteProduct: (id: string) => request<{ ok: true }>(`/api/admin/products/${id}`, "DELETE"),
    settings: () => request<{ settings: Settings; stalls: Stall[] }>("/api/admin/settings"),
    saveSettings: (body: { settings?: Settings; stalls?: Stall[] }) => request<{ settings: Settings; stalls: Stall[] }>("/api/admin/settings", "PUT", body),
    gallery: () => request<GalleryImage[]>("/api/admin/gallery"),
    addGallery: (url: string, caption = "") => request<GalleryImage>("/api/admin/gallery", "POST", { url, caption }),
    updateGallery: (id: string, body: { url?: string; caption?: string }) => request<GalleryImage>(`/api/admin/gallery/${id}`, "PUT", body),
    deleteGallery: (id: string) => request<{ ok: true }>(`/api/admin/gallery/${id}`, "DELETE"),
    upload: (dataUrl: string) => request<{ url: string }>("/api/admin/upload", "POST", { dataUrl }),
  },
};
