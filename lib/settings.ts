import { groups, hex, isUpload, products, type Choice, type Option, type Product } from "./products";
import { shop } from "./shop";

/** What the shop changes in /admin. Everything else is in the code. */
export type Photo = { image: string; colour?: string };
/** Changes to one product. Products added in /admin have an id that starts with n- and must have a name, group and photo. */
export type ItemSettings = {
  price?: number; was?: number; out?: boolean; hidden?: boolean; top?: boolean;
  name?: string; detail?: string; about?: string; group?: string; photos?: Photo[]; options?: Option[];
  /** Deleted. Kept so that old orders still show it. */
  gone?: boolean;
};
export type App = (typeof shop.social)[number]["app"];
export type Code = { code: string; kind: "percent" | "rupees"; value: number; min?: number; until?: string; on: boolean };
export type Settings = {
  /** Goes up with every save, so two phones cannot overwrite each other. */
  rev: number;
  items: Record<string, ItemSettings>; groups: { id: string; label: string }[];
  notice: string; title: string; intro: string; delivery: number; freeOver: number;
  social: Partial<Record<App, { handle: string; href: string }>>;
  /** Not sent to visitors. */
  codes: Code[]; pay: string;
  /** For visitors: whether to offer a box for a discount code. */
  offers?: boolean;
};
export const noSettings: Settings = { rev: 0, items: {}, groups: [], notice: "", title: "", intro: "", delivery: 0, freeOver: 0, social: {}, codes: [], pay: "" };
/** Leaves out what only the shop should see. */
export const forVisitors = (s: Settings): Settings => ({ ...s, codes: [], pay: "", offers: s.codes.some((c) => live(c)) });

export const MAX_PHOTOS = 8;
const hosts: Record<App, string> = { Instagram: "instagram.com", Facebook: "facebook.com", TikTok: "tiktok.com" };
/** Only a secure link to that app's own site is accepted. */
export function socialLink(app: App, raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" && (u.hostname === hosts[app] || u.hostname.endsWith(`.${hosts[app]}`)) ? u.href : null;
  } catch { return null; }
}
const obj = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
const arr = (v: unknown) => (Array.isArray(v) ? v : []) as unknown[];
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
const long = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, "").trim().slice(0, max) : "");
const rs = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 && v < 1e7 ? Math.round(v) : 0);
/** Choices are joined with | in a bag line, so they cannot contain it. */
const word = (v: unknown, max: number) => text(v, max * 2).replace(/\|/g, "/").slice(0, max).trim();

export const isAdded = (id: string) => /^n-[a-z0-9]{8}$/.test(id);
const files = new Set(products.flatMap((p) => [p.image, ...Object.values(p.shots ?? {})]));
const imageOk = (v: unknown): v is string => typeof v === "string" && (isUpload(v) || files.has(v));

function checkOptions(v: unknown): Option[] {
  const seen = new Set<string>();
  return arr(v).slice(0, 5).flatMap((x) => {
    const o = obj(x), label = word(o.label, 24), names = new Set<string>();
    const values = arr(o.values).slice(0, 40).flatMap((y): Choice[] => {
      const c = obj(y), name = word(c.name, 40);
      if (!name || names.has(name)) return [];
      names.add(name);
      return [{ name, ...(label === "Colour" ? { hex: typeof c.hex === "string" && /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : hex[name] ?? "#8d9094" } : {}) }];
    });
    if (!label || seen.has(label) || !values.length) return [];
    seen.add(label);
    return [{ label, values }];
  // The colour picture is found by the first choice.
  }).sort((a, b) => Number(b.label === "Colour") - Number(a.label === "Colour"));
}
/** Anything from the browser or the store passes through here, so odd values never reach the site. */
export function checkSettings(x: unknown): Settings {
  const r = obj(x), all = obj(r.items), items: Settings["items"] = {}, social: Settings["social"] = {};
  const own = arr(r.groups).slice(0, 12).flatMap((g) => { const id = String(obj(g).id), label = text(obj(g).label, 30); return /^g-[a-z0-9]{4,8}$/.test(id) && label ? [{ id, label }] : []; });
  const known = new Set([...groups, ...own].map((g) => g.id));
  const mine = Object.keys(all).filter(isAdded).slice(0, 500);
  for (const id of [...products.map((p) => p.id), ...mine]) {
    const i = obj(all[id]), added = isAdded(id), price = rs(i.price), was = rs(i.was), one: ItemSettings = {};
    if (price) one.price = price;
    if (price && was > price) one.was = was;
    for (const k of ["out", "hidden", "top"] as const) if (i[k] === true) one[k] = true;
    const name = text(i.name, 60), detail = text(i.detail, 90), about = long(i.about, 900);
    if (name) one.name = name;
    if (detail) one.detail = detail;
    if (about) one.about = about;
    if (typeof i.group === "string" && known.has(i.group)) one.group = i.group;
    const photos = arr(i.photos).flatMap((p): Photo[] => { const { image, colour } = obj(p); return imageOk(image) ? [{ image, ...(word(colour, 40) ? { colour: word(colour, 40) } : {}) }] : []; }).slice(0, MAX_PHOTOS);
    if (photos.length) one.photos = photos;
    if (Array.isArray(i.options)) one.options = checkOptions(i.options);
    if (added) {
      if (!one.name || !one.photos) continue;
      one.group ??= groups[0].id;
      if (i.gone === true) one.gone = true;
    }
    if (Object.keys(one).length) items[id] = one;
  }
  for (const { app } of shop.social) {
    const s = obj(obj(r.social)[app]), handle = text(s.handle, 40), href = typeof s.href === "string" ? socialLink(app, s.href.slice(0, 200)) : null;
    if (handle && href) social[app] = { handle, href };
  }
  const used = new Set<string>();
  const codes = arr(r.codes).slice(0, 50).flatMap((y): Code[] => {
    const c = obj(y), code = cleanCode(c.code), kind = c.kind === "rupees" ? "rupees" : "percent", value = kind === "percent" ? Math.min(rs(c.value), 90) : rs(c.value);
    if (code.length < 3 || !value || used.has(code)) return [];
    used.add(code);
    return [{ code, kind, value, ...(rs(c.min) ? { min: rs(c.min) } : {}), ...(/^\d{4}-\d\d-\d\d$/.test(String(c.until)) ? { until: String(c.until) } : {}), on: c.on !== false }];
  });
  return { rev: rs(r.rev), items, groups: own, notice: text(r.notice, 140), title: text(r.title, 70), intro: text(r.intro, 200), delivery: rs(r.delivery), freeOver: rs(r.freeOver), social, codes, pay: long(r.pay, 300), ...(r.offers === true ? { offers: true } : {}) };
}
export const socialOf = (s: Settings) => shop.social.map((x) => ({ ...x, ...s.social[x.app] }));
export const groupsOf = (s: Settings) => [...groups, ...s.groups];

export type Item = Product & { was?: number; out?: boolean; hidden?: boolean; gone?: boolean };
/** Every product with the shop's changes: chosen favourites first, then the newest added, then the rest. Includes hidden and deleted ones. */
export function itemsOf(s: Settings): Item[] {
  const added = Object.keys(s.items).filter(isAdded).reverse().map((id): Product => ({ id, name: "", detail: "", group: groups[0].id, image: "", alt: "", photo: "shop" }));
  const list = [...added, ...products].map((p): Item => {
    const e = s.items[p.id];
    if (!e) return p;
    const { photos, price, name, detail, about, group, options, was, out, hidden, gone } = e;
    const item: Item = { ...p, was, out, hidden, gone, price: price ?? p.price, about, name: name ?? p.name, detail: detail ?? p.detail, group: group ?? p.group, options: options ? (options.length ? options : undefined) : p.options };
    if (!photos) return item;
    const shots = Object.fromEntries(photos.filter((x) => x.colour).map((x) => [x.colour!, x.image]));
    return { ...item, image: photos[0].image, wide: undefined, shots, more: photos.length > 1 ? photos.map((x) => x.image) : undefined, alt: photos[0].image === p.image ? p.alt : item.name, photo: isUpload(photos[0].image) ? "shop" : p.photo };
  });
  return list.sort((a, b) => Number(!!s.items[b.id]?.top) - Number(!!s.items[a.id]?.top));
}

export const cleanCode = (v: unknown) => (typeof v === "string" ? v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16) : "");
/** Today in Pakistan, as 2026-12-31. */
export const today = () => new Date(Date.now() + 5 * 3_600_000).toISOString().slice(0, 10);
export const live = (c: Code) => c.on && (!c.until || c.until >= today());
/** Rupees off for a code, or 0 if it does not apply. Not strict: the code may have ended since the order was placed. */
export function codeOff(codes: Code[], code: string | undefined, sum: number, strict = true): number {
  const c = codes.find((x) => x.code === code);
  if (!c || (strict && !live(c)) || sum < (c.min ?? 0)) return 0;
  return Math.min(sum, c.kind === "percent" ? Math.round((sum * c.value) / 100) : c.value);
}
/** Usual delivery charge for a basket. */
export const deliveryFor = (s: Settings, sum: number) => (s.freeOver && sum >= s.freeOver ? 0 : s.delivery);
