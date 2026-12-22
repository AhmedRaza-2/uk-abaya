import { body, no, sameSite, tooMany, yes } from "@/lib/admin-auth";
import { checkOrder, itemsTotal, nowMinutes, type Order } from "@/lib/order";
import { forCustomer, orders } from "@/lib/order-server";
import { find, lookup } from "@/lib/products";
import { cleanCode, codeOff, itemsOf } from "@/lib/settings";
import { readSettings } from "@/lib/settings-store";
import { store } from "@/lib/store";

/** A customer places an order. Prices and discount come from the shop's settings, never from the browser. */
export async function POST(r: Request) {
  if (!sameSite(r)) return no(403, "Open this page on the shop's own website.");
  if (store === "none") return no(503, "Orders are not kept online yet.");
  try {
    if (await tooMany(r, "order", 12, 3600)) return no(429, "Too many orders from this connection.");
    const raw = await body(r, 12_000), o = checkOrder(raw);
    if (!o?.key || !o.name || o.lines.length !== (raw!.lines as unknown[]).length) return no(400, "This order is not complete.");
    const s = await readSettings(true), items = new Map(itemsOf(s).map((p) => [p.id, p]));
    for (const [k] of o.lines) {
      const l = lookup(k), p = l && items.get(l.id);
      if (!l || !p || p.hidden || p.gone || p.out) return no(409, `${l?.name ?? find(k.split("|")[0])?.name ?? "One item"} is no longer available. Remove it from your bag, then place the order again.`);
    }
    const order: Order = {
      id: o.id, at: nowMinutes(), name: o.name, phone: o.phone, how: o.how, address: o.address, date: o.date, note: o.note, lines: o.lines, status: "new", key: o.key,
      prices: o.lines.map(([k]) => items.get(lookup(k)!.id)!.price ?? 0),
    };
    const code = cleanCode(o.code), off = code ? codeOff(s.codes, code, itemsTotal(order)) : 0;
    if (code) order.code = code;
    if (off) order.off = off;
    if (!(await orders.set(o.id, order, true))) {
      // The same order sent twice, for example after a slow connection, is fine.
      const have = checkOrder(await orders.get(o.id));
      if (have?.key !== o.key) return no(409, "Please press Place order again.");
      return yes({ order: forCustomer(have) });
    }
    return yes({ order });
  } catch (e) { console.error(e); return no(502, "The order could not be saved online."); }
}
