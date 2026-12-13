import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ORDER_STATUSES, type Order, type OrderStatus } from "../../shared/types";
import { api, type Stats } from "../lib/api";
import { formatPrice } from "../lib/format";
import { btnOutline, Notice } from "./ui";

const label: Record<OrderStatus, string> = { new: "New", preparing: "Preparing", ready: "Ready", completed: "Completed", cancelled: "Cancelled" };

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([api.admin.orders(filter), api.admin.stats()]);
      setOrders(o);
      setStats(s);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [filter]);
  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  const setStatus = async (o: Order, status: OrderStatus) => {
    try {
      await api.admin.setOrderStatus(o.id, status);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const remove = async (o: Order) => {
    if (!confirm(`Delete order ${o.number}? This cannot be undone.`)) return;
    try {
      await api.admin.deleteOrder(o.id);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div>
      {stats && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["New orders", stats.newOrders],
            ["Orders today", stats.ordersToday],
            ["Sales today", formatPrice(stats.salesToday) || "₹0"],
            ["All orders", stats.totalOrders],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-brand-card p-4 shadow-card">
              <p className="text-sm font-bold text-brand-ink/60">{k}</p>
              <p className="font-display text-3xl font-extrabold text-brand-green">{v}</p>
            </div>
          ))}
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-11 rounded-full border-2 border-brand-green/30 bg-white px-4 font-bold">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{label[s]}</option>
          ))}
        </select>
        <button className={btnOutline} onClick={load}><RefreshCw className="h-4 w-4" aria-hidden="true" /> Refresh</button>
      </div>
      {error && <div className="mt-3"><Notice kind="error">{error}</Notice></div>}
      {orders.length === 0 && !error && <p className="mt-8 text-center text-brand-ink/60">No orders yet.</p>}
      <ul className="mt-4 space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="rounded-2xl bg-brand-card p-4 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-display text-xl font-extrabold text-brand-green">{o.number}</p>
                <p className="text-sm text-brand-ink/60">{new Date(o.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-extrabold">{formatPrice(o.total) || "₹0"}{o.unpricedItems > 0 && "+"}</p>
                {o.unpricedItems > 0 && <p className="text-xs text-brand-orange">{o.unpricedItems} unpriced</p>}
              </div>
            </div>
            <p className="mt-2 font-bold">{o.customer.name} · <a className="text-brand-green underline" href={`tel:${o.customer.phone}`}>{o.customer.phone}</a></p>
            {o.customer.note && <p className="text-sm italic text-brand-ink/70">“{o.customer.note}”</p>}
            <ul className="mt-2 text-sm">
              {o.lines.map((l) => (
                <li key={l.productId}>{l.qty} × {l.name} <span className="text-brand-ink/50">({l.stallName})</span>{l.price !== null && ` — ${formatPrice(l.price * l.qty)}`}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select aria-label={`Status of ${o.number}`} value={o.status} onChange={(e) => setStatus(o, e.target.value as OrderStatus)} className="h-10 rounded-full border-2 border-brand-green/30 bg-white px-3 font-bold">
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{label[s]}</option>
                ))}
              </select>
              <button className="px-3 text-sm font-bold text-brand-orange hover:underline" onClick={() => remove(o)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
