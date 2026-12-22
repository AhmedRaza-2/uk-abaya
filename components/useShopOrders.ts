"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { call } from "@/lib/call";
import { checkOrder, type Order } from "@/lib/order";
import { shopOrders } from "@/lib/order-store";

export type Orders = { list: Order[]; online: boolean; ready: boolean; error: string; fresh: number; seen: () => void; look: () => Promise<Order[]>; save: (o: Order) => Promise<string | null>; remove: (id: string) => Promise<string | null> };
/** The shop's orders. Online they are shared by every phone. Without storage they stay in this browser. */
export function useShopOrders(online: boolean, out: () => void): Orders {
  const local = shopOrders.use();
  const [list, setList] = useState<Order[]>([]), [ready, setReady] = useState(false), [error, setError] = useState(""), [fresh, setFresh] = useState(0);
  const now = useRef<{ v: number; list: Order[] | null }>({ v: -1, list: null });
  const put = (l: Order[]) => { now.current.list = l; setList(l); };
  const look = useCallback(async () => {
    if (!online) return shopOrders.read();
    const r = await call(`admin/orders?v=${now.current.v}`);
    if (r.status === 401) { out(); return now.current.list ?? []; }
    setError(r.ok ? "" : r.data.error ?? "Orders could not be loaded. Try again in a minute.");
    if (!r.ok || r.data.same) return now.current.list ?? [];
    const next = (r.data.orders as unknown[]).map(checkOrder).filter((o): o is Order => !!o), had = now.current.list;
    if (had) { const ids = new Set(had.map((o) => o.id)), n = next.filter((o) => o.status === "new" && !ids.has(o.id)).length; if (n) setFresh((f) => f + n); }
    now.current.v = r.data.v; put(next); setReady(true);
    return next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);
  useEffect(() => {
    if (!online) return;
    const go = () => { if (!document.hidden) void look(); };
    go();
    const t = setInterval(go, 30_000);
    document.addEventListener("visibilitychange", go);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", go); };
  }, [online, look]);
  const save = async (o: Order) => {
    if (!online) { shopOrders.save(o); return null; }
    const r = await call("admin/orders", "PUT", o), got = r.ok ? checkOrder(r.data.order) : null;
    if (!got) return (r.data.error as string) ?? "Not saved. Try again in a minute.";
    put([got, ...(now.current.list ?? []).filter((x) => x.id !== got.id)].sort((a, b) => b.at - a.at));
    return null;
  };
  const remove = async (id: string) => {
    if (!online) { shopOrders.remove(id); return null; }
    const r = await call(`admin/orders?id=${id}`, "DELETE");
    if (!r.ok) return (r.data.error as string) ?? "Not deleted. Try again in a minute.";
    put((now.current.list ?? []).filter((x) => x.id !== id));
    return null;
  };
  return { list: online ? list : local, online, ready: ready || !online, error, fresh, seen: () => setFresh(0), look, save, remove };
}
