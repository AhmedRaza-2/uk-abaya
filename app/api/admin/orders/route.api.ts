import { body, forShop, no, yes } from "@/lib/admin-auth";
import { checkOrder, newKey, type Order } from "@/lib/order";
import { orders } from "@/lib/order-server";

/** The whole list, or only "no change" when the caller already has this version. */
export const GET = (r: Request) => forShop(r, async () => {
  const v = await orders.version();
  if (new URL(r.url).searchParams.get("v") === String(v)) return yes({ v, same: true });
  return yes({ v, orders: (await orders.all()).map(checkOrder).filter((o): o is Order => !!o).sort((a, b) => b.at - a.at) });
});
export const PUT = (r: Request) => forShop(r, async () => {
  const o = checkOrder(await body(r, 30_000));
  if (!o) return no(400, "This order is not complete, so it was not saved.");
  const was = checkOrder(await orders.get(o.id));
  // The customer's link must keep working, so the key never changes.
  const next: Order = { ...o, key: was?.key ?? newKey() };
  await orders.set(o.id, next);
  return yes({ order: next });
});
export const DELETE = (r: Request) => forShop(r, async () => {
  const id = new URL(r.url).searchParams.get("id") ?? "";
  if (!/^UK-[A-Z2-9]{5}$/.test(id)) return no(400, "Nothing was deleted.");
  await orders.remove(id);
  return yes({ id });
});
