import { products } from "./products";
import { shop } from "./shop";

/** What the shop can change in /admin. Everything else is in the code. */
export type ItemSettings = { price?: number; was?: number; out?: boolean; hidden?: boolean };
export type App = (typeof shop.social)[number]["app"];
export type Settings = { items: Record<string, ItemSettings>; notice: string; delivery: number; social: Partial<Record<App, { handle: string; href: string }>> };
export const noSettings: Settings = { items: {}, notice: "", delivery: 0, social: {} };

const hosts: Record<App, string> = { Instagram: "instagram.com", Facebook: "facebook.com", TikTok: "tiktok.com" };
/** Only a secure link to that app's own site is accepted. */
export function socialLink(app: App, raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" && (u.hostname === hosts[app] || u.hostname.endsWith(`.${hosts[app]}`)) ? u.href : null;
  } catch { return null; }
}
const obj = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
const rs = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 && v < 1e7 ? Math.round(v) : 0);

/** Anything from the browser or the store passes through here, so unknown items and odd values never reach the site. */
export function checkSettings(x: unknown): Settings {
  const r = obj(x), all = obj(r.items), items: Settings["items"] = {}, social: Settings["social"] = {};
  for (const { id } of products) {
    const i = obj(all[id]), price = rs(i.price), was = rs(i.was), one: ItemSettings = {};
    if (price) one.price = price;
    if (price && was > price) one.was = was;
    if (i.out === true) one.out = true;
    if (i.hidden === true) one.hidden = true;
    if (Object.keys(one).length) items[id] = one;
  }
  for (const { app } of shop.social) {
    const s = obj(obj(r.social)[app]), handle = text(s.handle, 40), href = typeof s.href === "string" ? socialLink(app, s.href.slice(0, 200)) : null;
    if (handle && href) social[app] = { handle, href };
  }
  return { items, notice: text(r.notice, 140), delivery: rs(r.delivery), social };
}
export const socialOf = (s: Settings) => shop.social.map((x) => ({ ...x, ...s.social[x.app] }));
