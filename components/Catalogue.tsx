"use client";
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { portable, rupees } from "@/lib/order";
import { setLive } from "@/lib/products";
import { checkSettings, groupsOf, itemsOf, noSettings, socialOf, type Item, type Settings } from "@/lib/settings";
export type { Item } from "@/lib/settings";

/** The preview has no server, so its admin page keeps changes in the browser. */
const KEY = "uk-abaya-preview-settings";
let seen: string | null = null, last: Settings = noSettings;
export const previewSettings = () => {
  try { const raw = localStorage.getItem(KEY); if (raw !== seen) { seen = raw; last = raw ? checkSettings(JSON.parse(raw)) : noSettings; } } catch { /* storage blocked */ }
  return last;
};
export const savePreview = (s: Settings) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ } };
const listen = (f: () => void) => { window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); };

type Catalogue = { list: Item[]; item: (id: string) => Item | undefined; can: (id: string) => boolean; settings: Settings; groups: ReturnType<typeof groupsOf>; social: ReturnType<typeof socialOf> };
const make = (s: Settings): Catalogue => {
  const every = itemsOf(s), list = every.filter((p) => !p.hidden && !p.gone);
  // Names and pictures in bags and orders come from the same list.
  setLive(every);
  const by = new Map(list.map((p) => [p.id, p]));
  return { list, item: (id) => by.get(id), can: (id) => { const p = by.get(id); return !!p && !p.out; }, settings: s, groups: groupsOf(s).filter((g) => list.some((p) => p.group === g.id)), social: socialOf(s) };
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
/** Heading and first lines of the home page. The shop can change both. */
export function HeroText() {
  const { settings: s } = useCatalogue();
  return <><h1>{s.title || "Everything for your Umrah, from one shop"}</h1><p className="lede">{s.intro || "Abayas, burqas, thobes, ihram and all the small things, from our shop in G-9 Markaz, Islamabad."}</p></>;
}
