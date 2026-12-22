"use client";
import { useSyncExternalStore } from "react";
import { checkOrder, type Order } from "./order";

/** Orders kept on this device. Customers and the shop use separate lists. */
function makeStore(key: string) {
  const none: Order[] = [];
  let cache: Order[] | null = null;
  const subs = new Set<() => void>();
  const read = () => {
    if (cache) return cache;
    try { const v = JSON.parse(localStorage.getItem(key) ?? "[]"); cache = Array.isArray(v) ? v.map(checkOrder).filter((o): o is Order => !!o) : none; } catch { cache = none; }
    return cache;
  };
  const write = (next: Order[]) => { cache = next; try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* private mode: memory only */ } subs.forEach((f) => f()); };
  const subscribe = (f: () => void) => {
    subs.add(f);
    const on = (e: StorageEvent) => { if (e.key === key) { cache = null; f(); } };
    window.addEventListener("storage", on);
    return () => { subs.delete(f); window.removeEventListener("storage", on); };
  };
  return {
    read,
    /** Newest first. An order with the same number is replaced. */
    save: (o: Order) => write([o, ...read().filter((x) => x.id !== o.id)].sort((a, b) => b.at - a.at).slice(0, 500)),
    remove: (id: string) => write(read().filter((x) => x.id !== id)),
    use: () => useSyncExternalStore(subscribe, read, () => none),
  };
}
export const myOrders = makeStore("uk-abaya-orders");
export const shopOrders = makeStore("uk-abaya-shop");
