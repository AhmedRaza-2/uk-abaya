import { timingSafeEqual } from "node:crypto";
import { body, no, sameSite, tooMany, yes } from "@/lib/admin-auth";
import { checkOrder, cleanPhone } from "@/lib/order";
import { forCustomer, orders } from "@/lib/order-server";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
/** A customer follows an order with its key, or finds it with the order number and the phone number they gave. */
export async function POST(r: Request) {
  if (!sameSite(r)) return no(403, "Open this page on the shop's own website.");
  try {
    const b = await body(r, 1000), id = String(b?.id ?? "").trim().toUpperCase(), key = typeof b?.key === "string" ? b.key : "", phone = typeof b?.phone === "string" ? cleanPhone(b.phone) : null;
    if (!key && (await tooMany(r, "find", 10, 600))) return no(429, "Too many tries. Wait ten minutes, or ask us on WhatsApp.");
    if (key && (await tooMany(r, "track", 400, 600))) return no(429, "Too many tries. Wait a few minutes.");
    const o = /^UK-[A-Z2-9]{5}$/.test(id) ? checkOrder(await orders.get(id)) : null;
    if (!o || !(key ? o.key && same(key, o.key) : phone && same(phone, o.phone))) return no(404, "No order matches that number and phone. Check both, or ask us on WhatsApp.");
    return yes({ order: forCustomer(o) });
  } catch (e) { console.error(e); return no(502, "Orders cannot be checked right now. Try again in a minute."); }
}
