import { ordered } from "./products";
import { shop } from "./shop";

/**
 * 1. The customer places an order. It is saved in the shop's store and on their device, and sent on WhatsApp.
 * 2. The shop sees it in /admin on any phone, sets prices and confirms.
 * 3. The customer's /order page shows each change. Their link holds the order's secret key.
 * If the store cannot be reached, the whole order travels inside the link instead, after #, so no order is lost.
 */
export const statuses = ["new", "confirmed", "sent", "done", "cancelled"] as const;
export type Status = (typeof statuses)[number];
export const statusName: Record<Status, string> = { new: "Waiting for the shop", confirmed: "Confirmed", sent: "On its way", done: "Completed", cancelled: "Cancelled" };

export type Order = {
  id: string;
  /** Minutes since 1970. */
  at: number;
  name: string;
  phone: string;
  how: "Delivery" | "Shop pickup";
  address: string;
  date: string;
  note: string;
  lines: [key: string, qty: number][];
  status: Status;
  /** Set by the shop, in rupees, one per line. */
  prices?: number[];
  delivery?: number;
  pay?: string;
  reply?: string;
  /** Discount code, and the rupees it takes off. */
  code?: string;
  off?: number;
  paid?: boolean;
  /** Courier and tracking number. */
  track?: string;
  /** Lets the customer follow the order. Present only when it is in the shop's store. */
  key?: string;
  /** Private note. Never sent to the customer. */
  memo?: string;
};

const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const newId = () => "UK-" + Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => LETTERS[b % LETTERS.length]).join("");

export const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, "0")).join("");
export const nowMinutes = () => Math.floor(Date.now() / 60_000);

/** Pakistani mobile numbers in any common form become 923XXXXXXXXX. Other countries need their code. */
export function cleanPhone(raw: string): string | null {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1); else if (d.startsWith("00")) d = d.slice(2);
  if (/^03\d{9}$/.test(d)) d = "92" + d.slice(1); else if (/^3\d{9}$/.test(d)) d = "92" + d;
  if (d.startsWith("92")) return /^923\d{9}$/.test(d) ? d : null;
  return /^[1-9]\d{9,14}$/.test(d) ? d : null;
}
export const showPhone = (p: string) => (p.startsWith("92") ? `0${p.slice(2, 5)} ${p.slice(5)}` : `+${p}`);
export const rupees = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
export const itemsTotal = (o: Order) => o.lines.reduce((s, [, q], i) => s + q * (o.prices?.[i] ?? 0), 0);
export const total = (o: Order) => Math.max(0, itemsTotal(o) - (o.off ?? 0)) + (o.delivery ?? 0);

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, "").slice(0, max) : "");
const money = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e8 ? Math.round(v) : 0);
/** Anything read from a link or storage passes through here first. */
export function checkOrder(x: unknown): Order | null {
  if (!x || typeof x !== "object") return null;
  const r = x as Record<string, unknown>;
  const lines = (Array.isArray(r.lines) ? r.lines : []).filter((l): l is [string, number] => Array.isArray(l) && typeof l[0] === "string" && l[0].length > 0 && l[0].length < 260 && Number.isInteger(l[1]) && l[1] > 0 && l[1] < 100).slice(0, 60);
  const phone = typeof r.phone === "string" ? cleanPhone("+" + r.phone.replace(/\D/g, "")) : null;
  if (typeof r.id !== "string" || !/^UK-[A-Z2-9]{5}$/.test(r.id) || !lines.length || !phone) return null;
  const all = lines.length === (r.lines as unknown[]).length;
  return {
    id: r.id, at: money(r.at), name: str(r.name, 60), phone, how: r.how === "Shop pickup" ? "Shop pickup" : "Delivery", address: str(r.address, 200), date: /^\d{4}-\d\d-\d\d$/.test(String(r.date)) ? String(r.date) : "", note: str(r.note, 400), lines,
    status: statuses.includes(r.status as Status) ? (r.status as Status) : "new",
    ...(all && Array.isArray(r.prices) ? { prices: lines.map((_, i) => money((r.prices as unknown[])[i])) } : {}),
    ...(r.delivery !== undefined ? { delivery: money(r.delivery) } : {}), ...(r.pay ? { pay: str(r.pay, 300) } : {}), ...(r.reply ? { reply: str(r.reply, 300) } : {}),
    ...(r.code ? { code: str(r.code, 16) } : {}), ...(r.off ? { off: money(r.off) } : {}), ...(r.paid === true ? { paid: true } : {}), ...(r.track ? { track: str(r.track, 80) } : {}),
    ...(typeof r.key === "string" && /^[0-9a-f]{20}$/.test(r.key) ? { key: r.key } : {}), ...(r.memo ? { memo: str(r.memo, 400) } : {}),
  };
}
const FIELDS = ["id", "at", "name", "phone", "how", "address", "date", "note", "lines", "status", "prices", "delivery", "pay", "reply", "code", "off", "paid", "track"] as const;
export function pack(o: Order): string {
  const row = FIELDS.map((f) => o[f] ?? null);
  while (row[row.length - 1] === null) row.pop();
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(row)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unpack(code: string): Order | null {
  try {
    const row = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
    return Array.isArray(row) ? checkOrder(Object.fromEntries(FIELDS.map((f, i) => [f, row[i] ?? undefined]))) : null;
  } catch { return null; }
}
/** Finds an order code in a link, or in a whole pasted WhatsApp message. */
export const codeIn = (text: string) => text.match(/#o=([\w-]{20,})/)?.[1] ?? null;
export const idIn = (text: string) => text.toUpperCase().match(/UK-[A-Z2-9]{5}(?![A-Z0-9])/)?.[0] ?? null;
/** The short customer link: number and key. */
export const ticketIn = (text: string) => { const m = text.match(/#t=(UK-[A-Z2-9]{5})\.([0-9a-f]{20})/); return m && { id: m[1], key: m[2] }; };

/** In the portable preview there is no web address to put in a message. */
export const portable = process.env.NEXT_PUBLIC_PORTABLE === "1";
export const page = (p: "admin" | "order" | "privacy") => (portable ? `./${p}.html` : `/${p}`);
const link = (p: "admin" | "order", o: Order) => (portable ? "" : `${location.origin}/${p}#${!o.key ? `o=${pack(o)}` : p === "admin" ? `id=${o.id}` : `t=${o.id}.${o.key}`}`);

const lineText = (o: Order) => o.lines.map(([k, q], i) => {
  const l = ordered(k), price = o.prices?.[i];
  return `${i + 1}. ${l.name}${l.choices ? ` (${l.choices})` : ""} x ${q}${price ? ` = ${rupees(price * q)}` : ""}`;
});
const join = (rows: (string | false | undefined)[]) => rows.filter((l) => l !== false && l !== undefined).join("\n").replace(/\n{3,}/g, "\n\n").trim();

/** Customer to shop. */
export function orderMessage(o: Order) {
  const url = link("admin", o);
  return join([`Assalam o alaikum UK Abaya, I have placed order ${o.id}.`, "", ...lineText(o), "", `Name: ${o.name}`, `Phone: ${showPhone(o.phone)}`, `Collect by: ${o.how}`,
    o.how === "Delivery" && `Deliver to: ${o.address}`, o.date && `Needed by: ${o.date}`, o.note && `Note: ${o.note}`, o.code && `Discount code: ${o.code}`, "", "Please confirm the price, availability and how to pay.", url && "", url && `For the shop, open to confirm: ${url}`]);
}
/** Shop to customer. */
export function replyMessage(o: Order) {
  const url = link("order", o), head: Record<Status, string> = {
    new: `we have your order ${o.id} and will confirm it soon.`, confirmed: `your order ${o.id} is confirmed.`, sent: o.how === "Delivery" ? `your order ${o.id} is on its way.` : `your order ${o.id} is ready to collect.`,
    done: `thank you, your order ${o.id} is complete.`, cancelled: `we could not complete your order ${o.id}.`,
  };
  const bill = o.status === "confirmed";
  return join([`Assalam o alaikum ${o.name}, ${head[o.status]}`, "", ...(bill ? lineText(o) : []), bill && "", bill && !!o.off && `Discount: -${rupees(o.off)}`, bill && !!o.delivery && `Delivery: ${rupees(o.delivery)}`, bill && total(o) > 0 && `Total: ${rupees(total(o))}`, bill && !o.paid && o.pay && `Payment: ${o.pay}`,
    o.status === "sent" && o.track && `Courier: ${o.track}`, o.reply && "", o.reply, "", url && `Your order: ${url}`, "", `${shop.name}, ${shop.phoneDisplay}`]);
}
export const waTo = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
