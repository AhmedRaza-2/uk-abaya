"use client";
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { portable, rupees } from "@/lib/order";
import { products, type Product } from "@/lib/products";
import { checkSettings, noSettings, socialOf, type Settings } from "@/lib/settings";

/** The preview has no server, so its admin page keeps changes in the browser. */
const KEY = "uk-abaya-preview-settings";
let seen: string | null = null, last: Settings = noSettings;
export const previewSettings = () => {
  try { const raw = localStorage.getItem(KEY); if (raw !== seen) { seen = raw; last = raw ? checkSettings(JSON.parse(raw)) : noSettings; } } catch { /* storage blocked */ }
  return last;
};
export const savePreview = (s: Settings) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ } };
const listen = (f: () => void) => { window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); };

export type Item = Product & { was?: number; out?: boolean };
type Catalogue = { list: Item[]; item: (id: string) => Item | undefined; can: (id: string) => boolean; settings: Settings; social: ReturnType<typeof socialOf> };
const make = (s: Settings): Catalogue => {
  const list = products.filter((p) => !s.items[p.id]?.hidden).map((p) => ({ ...p, price: s.items[p.id]?.price ?? p.price, was: s.items[p.id]?.was, out: s.items[p.id]?.out }));
  const by = new Map(list.map((p) => [p.id, p]));
  return { list, item: (id) => by.get(id), can: (id) => { const p = by.get(id); return !!p && !p.out; }, settings: s, social: socialOf(s) };
};
const Ctx = createContext<Catalogue>(make(noSettings));
export const useCatalogue = () => useContext(Ctx);

export function CatalogueProvider({ settings, children }: { settings: Settings; children: ReactNode }) {
  const demo = useSyncExternalStore(listen, previewSettings, () => noSettings);
  const s = portable ? demo : settings;
  const value = useMemo(() => make(s), [s]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function Price({ p }: { p: Item }) {
  if (!p.price) return null;
  return <>{p.was && <><s><span className="sr">Before </span>{rupees(p.was)}</s> <span className="sr">now </span></>}{rupees(p.price)}</>;
}
export function Notice() {
  const { settings } = useCatalogue();
  return settings.notice ? <p className="notice">{settings.notice}</p> : null;
}
