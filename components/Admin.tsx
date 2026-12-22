"use client";
import { useState } from "react";
import { codeIn, idIn, itemsTotal, pack, portable, replyMessage, rupees, showPhone, statusName, total, unpack, waTo, type Order, type Status } from "@/lib/order";
import { ordered } from "@/lib/products";
import { codeOff, deliveryFor, type Settings } from "@/lib/settings";
import { shop } from "@/lib/shop";
import { Search, WhatsApp } from "./Icons";
import { Lines, when, Who } from "./OrderCard";
import { useLinkOrder } from "./useLinkOrder";
import type { Orders } from "./useShopOrders";

const MEMO = "uk-abaya-shop-memo";
/** Last prices typed by hand, for products without a price in the shop. */
const memo = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(MEMO) ?? "{}").prices ?? {}; } catch { return {}; } };
const tabs: { id: Status | "all"; label: string }[] = [{ id: "new", label: "New" }, { id: "confirmed", label: "Confirmed" }, { id: "sent", label: "Sent or ready" }, { id: "done", label: "Completed" }, { id: "cancelled", label: "Cancelled" }, { id: "all", label: "All" }];

export function Admin({ settings, orders }: { settings: Settings; orders: Orders }) {
  const { list } = orders;
  const [tab, setTab] = useState<Status | "all">("new");
  const [at, setAt] = useState<string | null>(null);
  const [paste, setPaste] = useState(""), [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const take = async (text: string) => {
    const c = codeIn(text), o = c ? unpack(c) : null, id = o?.id ?? idIn(text);
    // The newest list first, so opening the customer's link again never undoes a confirmation.
    const have = id && (await orders.look()).find((x) => x.id === id);
    if (have) { setTab(have.status); setAt(have.id); setPaste(""); setQ(""); setMsg(`${have.id} is in your list.`); return; }
    if (!o) { setMsg(id ? `${id} is not in your list. Paste the whole WhatsApp message, including the link at the end.` : "No order found. Copy the whole WhatsApp message, including the link at the end, and paste it here."); return; }
    const err = await orders.save({ ...o, status: "new", prices: undefined, off: undefined, delivery: undefined, pay: undefined, reply: undefined, paid: undefined, track: undefined });
    if (err) { setMsg(err); return; }
    setTab("new"); setAt(o.id); setPaste(""); setQ(""); setMsg(`${o.id} added.`);
  };
  useLinkOrder((h) => void take(h));
  const words = q.toLowerCase().trim(), digits = words.replace(/\D/g, "").replace(/^0/, "");
  const hit = (o: Order) => `${o.id} ${o.name} ${o.address}`.toLowerCase().includes(words) || (digits.length > 2 && o.phone.includes(digits));
  const shown = list.filter((o) => (words ? hit(o) : tab === "all" || o.status === tab));
  const o = shown.find((x) => x.id === at) ?? shown[0];
  const n = (f: (o: Order) => boolean) => list.filter(f).length;
  return (
    <>
      <h1>Orders</h1>
      <dl className="stats"><div><dt>To confirm</dt><dd>{n((x) => x.status === "new")}</dd></div><div><dt>In progress</dt><dd>{n((x) => x.status === "confirmed" || x.status === "sent")}</dd></div><div><dt>Waiting for payment</dt><dd>{n((x) => !x.paid && x.status !== "new" && x.status !== "cancelled")}</dd></div></dl>
      {orders.error && <p className="alert" role="alert">{orders.error}</p>}
      {orders.fresh > 0 && <p className="alert good" role="status">{orders.fresh === 1 ? "A new order has arrived." : `${orders.fresh} new orders have arrived.`} <button className="text-btn" onClick={() => { orders.seen(); setQ(""); setTab("new"); setAt(null); }}>Show</button></p>}
      <div className="order-tools">
        <div className="find"><Search /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone or order number" aria-label="Search orders" /></div>
        <form className="add-order" onSubmit={(e) => { e.preventDefault(); void take(paste); }}>
          <label className="sr" htmlFor="paste">Paste a WhatsApp order</label>
          <div><input id="paste" value={paste} onChange={(e) => setPaste(e.target.value)} autoComplete="off" placeholder="Paste a WhatsApp order" /><button className="btn btn-line">Open order</button></div>
          <p role="status">{msg}</p>
        </form>
      </div>
      {!words && <div className="filters" role="group" aria-label="Order status">{tabs.map((t) => <button key={t.id} aria-pressed={tab === t.id} onClick={() => { setTab(t.id); setAt(null); }}>{t.label} ({n((x) => t.id === "all" || x.status === t.id)})</button>)}</div>}
      <div className="desk-two">
        <ul className="o-list">
          {shown.slice(0, 200).map((x) => <li key={x.id}><button aria-pressed={x.id === o?.id} onClick={() => setAt(x.id)}><strong>{x.id}</strong><span>{x.name}</span><span className="soft">{when(x)}</span><span className={`pill ${x.status}`}>{x.status === "new" ? "New" : statusName[x.status]}</span></button></li>)}
          {!shown.length && <li className="soft none">{orders.ready ? "No orders here." : "Loading orders"}</li>}
        </ul>
        {o && <Ticket key={o.id + o.status} o={o} settings={settings} orders={orders} />}
      </div>
      <p className="fine">{orders.online ? "Every order placed on the website appears here, on any phone or computer where you log in. The list checks for new orders every half minute." : "Orders are saved in this browser only. Use the same phone or computer each time, and do not clear its browsing data."}</p>
    </>
  );
}

const only = (s: string, max: number) => s.replace(/\D/g, "").slice(0, max);
function Ticket({ o, settings, orders }: { o: Order; settings: Settings; orders: Orders }) {
  const isNew = o.status === "new";
  const [prices, setPrices] = useState<string[]>(() => { const m = memo(); return o.lines.map(([k], i) => { const id = k.split("|")[0]; return String(o.prices?.[i] || settings.items[id]?.price || m[id] || ""); }); });
  const num = (s: string) => Math.max(0, Math.round(Number(s) || 0));
  const sum = itemsTotal({ ...o, prices: prices.map(num) });
  const [delivery, setDelivery] = useState(() => String(o.delivery ?? (o.how === "Delivery" ? deliveryFor(settings, sum) || "" : "")));
  const [off, setOff] = useState<string | null>(o.code || !o.off ? null : String(o.off));
  const [pay, setPay] = useState(o.pay ?? settings.pay), [reply, setReply] = useState(o.reply ?? ""), [track, setTrack] = useState(o.track ?? ""), [note, setNote] = useState(o.memo ?? "");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  // A code that ended after the order was placed still counts. The amount follows the prices until it is typed over.
  const auto = o.prices && String(o.prices) === String(prices.map(num)) && o.off ? o.off : codeOff(settings.codes, o.code, sum, false);
  const less = Math.min(sum, off === null ? auto : num(off));
  const draft: Order = { ...o, prices: prices.map(num), off: (isNew ? less : o.off) || undefined, delivery: num(delivery), pay: pay.trim(), reply: reply.trim(), track: track.trim() || undefined };
  const ready = prices.every((p) => num(p) > 0);
  const keep = async (next: Order) => { setBusy(true); setErr(""); const e = await orders.save(next); setBusy(false); if (e) setErr(`${e} The order still shows its earlier state.`); return !e; };
  // The link opens WhatsApp in a new tab; saving happens on the same tap.
  const save = (status: Status) => {
    void keep({ ...(status === "cancelled" ? { ...o, reply: draft.reply } : draft), status });
    if (status === "confirmed") try { localStorage.setItem(MEMO, JSON.stringify({ prices: { ...memo(), ...Object.fromEntries(o.lines.map(([k], i) => [k.split("|")[0], num(prices[i])])) } })); } catch { /* memory only */ }
  };
  const act = (to: Status, text: string, look = "btn-line") => (
    <a className={`btn ${look}`} href={waTo(o.phone, replyMessage({ ...draft, status: to }))} target="_blank" rel="noopener noreferrer" onClick={() => setTimeout(() => save(to), 0)}><WhatsApp />{text}</a>
  );
  return (
    <article className="ticket" aria-label={`Order ${o.id}`}>
      <p className="bill-head">{shop.name}, {shop.addressLines.join(", ")}. {shop.phoneDisplay}</p>
      <div className="ticket-h"><div><h2>{o.id}</h2><p className="soft">{when(o)}</p></div><span className="pills">{o.paid && <span className="pill">Paid</span>}<span className={`pill ${o.status}`}>{isNew ? "New" : statusName[o.status]}</span></span></div>
      <Who o={o} />
      {isNew ? (
        <>
          <ul className="o-lines">
            {o.lines.map(([k, q], i) => { const l = ordered(k); return (
              <li key={k}><img src={l.src || undefined} alt="" width={56} height={70} /><div><strong>{l.name}</strong>{l.choices && <span>{l.choices}</span>}<span>Quantity {q}</span></div>
                <label className="price-in">Price each, Rs<input inputMode="numeric" value={prices[i]} aria-label={`Price each for ${l.name}`} onChange={(e) => setPrices(prices.map((p, j) => (j === i ? only(e.target.value, 7) : p)))} /></label></li>
            ); })}
          </ul>
          <div className="bag-form">
            {o.how === "Delivery" && <label>Delivery charge, Rs<input id="o-delivery" inputMode="numeric" value={delivery} onChange={(e) => setDelivery(only(e.target.value, 6))} /></label>}
            <label>{o.code ? `Discount for code ${o.code}, Rs` : "Discount, Rs"}<input id="o-off" inputMode="numeric" value={off ?? (auto || "")} onChange={(e) => setOff(only(e.target.value, 7))} /></label>
            <label>How to pay<textarea id="o-pay" rows={2} maxLength={300} value={pay} placeholder="Bank, Easypaisa or JazzCash details, or cash on delivery" onChange={(e) => setPay(e.target.value)} /></label>
            <label>Message to the customer<textarea rows={2} maxLength={300} value={reply} onChange={(e) => setReply(e.target.value)} /></label>
          </div>
          <dl className="o-sum"><div><dt>Total</dt><dd>{rupees(total(draft))}</dd></div></dl>
          {err && <p className="err" role="alert">{err}</p>}
          <div className="acts">{ready ? act("confirmed", "Confirm order and tell customer", "btn-gold") : <button className="btn btn-gold" disabled>Enter every price to confirm</button>}{act("cancelled", "Cannot supply, cancel")}</div>
        </>
      ) : (
        <>
          <Lines o={o} />
          {o.pay && !o.paid && o.status !== "cancelled" && <p className="next"><strong>Payment</strong><br />{o.pay}</p>}
          {portable && <a className="text-btn acts-x" href={`./order.html#o=${pack(o)}`}>Preview: see this as the customer</a>}
          {o.status !== "cancelled" && <label className="check"><input type="checkbox" checked={!!o.paid} disabled={busy} onChange={(e) => void keep({ ...o, paid: e.target.checked || undefined })} />Payment received</label>}
          {o.status === "confirmed" && o.how === "Delivery" && <div className="bag-form"><label>Courier and tracking number (optional)<input id="o-track" value={track} maxLength={80} placeholder="TCS 1234567890" onChange={(e) => setTrack(e.target.value)} /></label></div>}
          {err && <p className="err" role="alert">{err}</p>}
          <div className="acts">
            {o.status === "confirmed" && act("sent", o.how === "Delivery" ? "Mark as sent and tell customer" : "Ready to collect, tell customer", "btn-gold")}
            {o.status === "sent" && act("done", "Mark completed and say thank you", "btn-gold")}
            {o.status === "confirmed" && act("confirmed", "Send confirmation again")}
            {o.status !== "cancelled" && <button className="btn btn-line" onClick={() => print()}>Print bill</button>}
            {(o.status === "confirmed" || o.status === "cancelled") && <button className="btn btn-line" disabled={busy} onClick={() => void keep({ ...o, status: "new" })}>Change this order</button>}
          </div>
        </>
      )}
      <form className="o-note" onSubmit={(e) => { e.preventDefault(); void keep({ ...o, memo: note.trim() || undefined }); }}>
        <label htmlFor="o-memo">Private note, only the shop sees it</label>
        <div><input id="o-memo" value={note} maxLength={400} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-line" disabled={busy || note.trim() === (o.memo ?? "")}>Save note</button></div>
      </form>
      <div className="o-foot"><a className="text-btn" href={waTo(o.phone, `Assalam o alaikum ${o.name}, about your order ${o.id}: `)} target="_blank" rel="noopener noreferrer">Message {showPhone(o.phone)}</a>
        {(o.status === "done" || o.status === "cancelled") && <button className="text-btn" disabled={busy} onClick={async () => { if (confirm(`Delete ${o.id}? It cannot be brought back.`)) { const e = await orders.remove(o.id); if (e) setErr(e); } }}>Delete this order</button>}</div>
    </article>
  );
}
