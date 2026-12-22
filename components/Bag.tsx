"use client";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { lookup } from "@/lib/products";
import { useCatalogue } from "./Catalogue";

type Items = Record<string, number>;
const KEY = "uk-abaya-bag";
const EMPTY: Items = {};

/** Small localStorage-backed store. Bad quantities are dropped on read. Items the shop does not sell now are left out by BagProvider. */
let cache: Items | null = null;
const listeners = new Set<() => void>();
function clean(raw: unknown): Items {
  if (!raw || typeof raw !== "object") return EMPTY;
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>)
      .filter(([id, n]) => id.length < 260 && Number.isInteger(n) && (n as number) > 0)
      .map(([id, n]) => [id, Math.min(n as number, 99)]),
  );
}
function read(): Items {
  if (cache) return cache;
  try { cache = clean(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { cache = EMPTY; }
  return cache;
}
function write(next: Items) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep it in memory */ }
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; fn(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
}

/** Product detail window: which product, and any choices already made. */
export type View = { id: string; picks?: string[] } | null;
type Bag = { items: Items; count: number; set: (id: string, n: number) => void; add: (id: string, n?: number) => void; clear: () => void; open: boolean; setOpen: (v: boolean) => void; view: View; setView: (v: View) => void; said: string };
const Ctx = createContext<Bag | null>(null);
export const useBag = () => { const b = useContext(Ctx); if (!b) throw new Error("useBag needs BagProvider"); return b; };

export function BagProvider({ children }: { children: ReactNode }) {
  const { can } = useCatalogue();
  const kept = useSyncExternalStore(subscribe, read, () => EMPTY);
  // Items the shop has hidden or marked out of stock stay saved, but cannot be ordered until they are back.
  const items = useMemo(() => Object.fromEntries(Object.entries(kept).filter(([k]) => { const l = lookup(k); return !!l && can(l.id); })), [kept, can]);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>(null);
  const [said, setSaid] = useState("");
  const set = useCallback((id: string, n: number) => {
    const next = { ...read() };
    if (n <= 0) delete next[id]; else next[id] = Math.min(n, 99);
    write(next);
  }, []);
  const add = useCallback((id: string, n = 1) => {
    set(id, (read()[id] ?? 0) + n);
    setSaid(`${lookup(id)?.name} added to bag`);
  }, [set]);
  const clear = useCallback(() => write(EMPTY), []);
  const count = Object.values(items).reduce((a, b) => a + b, 0);
  const value = useMemo(() => ({ items, count, set, add, clear, open, setOpen, view, setView, said }), [items, count, set, add, clear, open, view, said]);
  return <Ctx.Provider value={value}>{children}<div className="sr" role="status">{said}</div></Ctx.Provider>;
}

export function AddButton({ id, label = "Add to bag" }: { id: string; label?: string }) {
  const { items, add, set } = useBag();
  const n = items[id] ?? 0;
  const name = lookup(id)?.name ?? "";
  if (!n) return <button className="btn btn-line" onClick={() => add(id)} aria-label={`${label}: ${name}`}>{label}</button>;
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${name}`}>
      <button onClick={() => set(id, n - 1)} aria-label="One less">−</button>
      <span>{n} in bag</span>
      <button onClick={() => add(id)} aria-label="One more">+</button>
    </div>
  );
}
