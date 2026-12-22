"use client";
import { useState } from "react";
import { itemsTotal, rupees, showPhone, statusName, total, type Order } from "@/lib/order";
import { ordered } from "@/lib/products";
import type { Orders } from "./useShopOrders";

const spans = [["30", "Last 30 days"], ["7", "Last 7 days"], ["365", "Last 12 months"], ["0", "All time"]] as const;
/** Pakistan is always five hours ahead of UTC. */
const local = (o: Order) => new Date((o.at + 300) * 60_000).toISOString();
const month = (m: string) => new Date(`${m}-15T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
/** A text cell that a spreadsheet will never run as a formula. */
const cell = (v: string | number) => `"${String(typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
function csv(list: Order[]) {
  const rows: (string | number)[][] = [["Order", "Date", "Status", "Name", "Phone", "Collect by", "Address", "Items", "Items total", "Discount", "Code", "Delivery", "Total", "Paid", "Courier"],
    ...list.map((o) => [o.id, local(o).slice(0, 16).replace("T", " "), o.status === "new" ? "New" : statusName[o.status], o.name, showPhone(o.phone), o.how, o.address, o.lines.map(([k, q]) => { const l = ordered(k); return `${l.name}${l.choices ? ` (${l.choices})` : ""} x ${q}`; }).join("; "), itemsTotal(o), o.off ?? 0, o.code ?? "", o.delivery ?? 0, total(o), o.paid ? "Yes" : "No", o.track ?? ""])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  a.download = `uk-abaya-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
export function AdminReport({ orders }: { orders: Orders }) {
  const [span, setSpan] = useState<string>("30"), [now] = useState(() => Date.now() / 60_000);
  const inside = orders.list.filter((o) => span === "0" || o.at > now - Number(span) * 1440);
  const sold = inside.filter((o) => o.status !== "new" && o.status !== "cancelled"), value = sold.reduce((s, o) => s + total(o), 0);
  const group = (f: (add: (key: string, n: number, rs: number) => void) => void) => { const m = new Map<string, { n: number; rs: number }>(); f((k, n, rs) => { const x = m.get(k) ?? { n: 0, rs: 0 }; m.set(k, { n: x.n + n, rs: x.rs + rs }); }); return [...m]; };
  const best = group((add) => sold.forEach((o) => o.lines.forEach(([k, q], i) => add(ordered(k).name, q, q * (o.prices?.[i] ?? 0))))).sort((a, b) => b[1].n - a[1].n).slice(0, 10);
  const months = group((add) => sold.forEach((o) => add(local(o).slice(0, 7), 1, total(o)))).sort((a, b) => b[0].localeCompare(a[0]));
  const owed = sold.filter((o) => !o.paid);
  const table = (title: string, head: string, count: string, rows: [string, { n: number; rs: number }][]) => (
    <section><h2>{title}</h2><table><thead><tr><th scope="col">{head}</th><th scope="col">{count}</th><th scope="col">Value</th></tr></thead><tbody>{rows.map(([k, x]) => <tr key={k}><th scope="row">{k}</th><td>{x.n}</td><td>{rupees(x.rs)}</td></tr>)}</tbody></table></section>
  );
  return (
    <>
      <h1>Reports</h1>
      <div className="filters" role="group" aria-label="Period">{spans.map(([id, l]) => <button key={id} aria-pressed={span === id} onClick={() => setSpan(id)}>{l}</button>)}</div>
      <dl className="stats"><div><dt>Sales</dt><dd>{rupees(value)}</dd></div><div><dt>Orders sold</dt><dd>{sold.length}</dd></div><div><dt>Average order</dt><dd>{rupees(sold.length ? Math.round(value / sold.length) : 0)}</dd></div><div><dt>Not paid yet</dt><dd>{rupees(owed.reduce((s, o) => s + total(o), 0))}</dd></div><div><dt>Cancelled</dt><dd>{inside.filter((o) => o.status === "cancelled").length}</dd></div></dl>
      {sold.length ? <div className="tables">{table("Best sellers", "Product", "Sold", best)}{table("By month", "Month", "Orders", months.map(([m, x]) => [month(m), x]))}</div> : <p className="soft">{orders.ready ? "No confirmed orders in this period yet." : "Loading orders"}</p>}
      <p className="fine">Sales count confirmed, sent and completed orders, with delivery and after discounts.</p>
      <button className="btn btn-line" disabled={!inside.length} onClick={() => csv(inside)}>Download these orders for Excel</button>
    </>
  );
}
