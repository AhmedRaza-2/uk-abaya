"use client";
import { useState } from "react";
import { codeIn, pack, portable, replyMessage, rupees, statusName, total, unpack, waTo, type Order, type Status } from "@/lib/order";
import { shopOrders } from "@/lib/order-store";
import { find, lookup } from "@/lib/products";
import { WhatsApp } from "./Icons";
import { Logo } from "./Logo";
import { Lines, when, Who } from "./OrderCard";
import { useLinkOrder } from "./useLinkOrder";

const MEMO = "uk-abaya-shop-memo";
type Memo = { prices: Record<string, number>; pay: string; delivery: number };
/** Last prices, delivery charge and payment text, so the shop types them once. */
const memo = (): Memo => { try { const m = JSON.parse(localStorage.getItem(MEMO) ?? "{}"); return { prices: m.prices ?? {}, pay: String(m.pay ?? ""), delivery: Number(m.delivery) || 0 }; } catch { return { prices: {}, pay: "", delivery: 0 }; } };
const tabs: { id: Status | "all"; label: string }[] = [{ id: "new", label: "New" }, { id: "confirmed", label: "Confirmed" }, { id: "sent", label: "Sent or ready" }, { id: "done", label: "Completed" }, { id: "cancelled", label: "Cancelled" }, { id: "all", label: "All" }];

export function Admin() {
  const list = shopOrders.use();
  const [tab, setTab] = useState<Status | "all">("new");
  const [at, setAt] = useState<string | null>(null);
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState("");
  const take = (o: Order | null) => {
    if (!o) { setMsg("No order found. Copy the whole WhatsApp message, including the link at the end, and paste it here."); return; }
    const have = shopOrders.read().find((x) => x.id === o.id);
    // Opening the customer's link again must not undo a confirmation.
    if (!have) shopOrders.save({ ...o, status: "new", prices: undefined, delivery: undefined, pay: undefined, reply: undefined });
    setTab(have?.status ?? "new"); setAt(o.id); setPaste(""); setMsg(have ? `${o.id} was already in your list.` : `${o.id} added.`);
  };
  useLinkOrder(take);
  const shown = list.filter((o) => tab === "all" || o.status === tab);
  const o = list.find((x) => x.id === at) ?? shown[0];
  const earned = list.filter((x) => x.status !== "cancelled" && x.status !== "new").reduce((s, x) => s + total(x), 0);
  return (
    <div className="desk">
      <header className="desk-top"><div className="wrap"><a href={portable ? "./index.html" : "/"} aria-label="UK Abaya home"><Logo /></a><strong>Shop orders</strong></div></header>
      <main className="wrap">
        <h1>Orders</h1>
        <dl className="stats"><div><dt>To confirm</dt><dd>{list.filter((x) => x.status === "new").length}</dd></div><div><dt>In progress</dt><dd>{list.filter((x) => x.status === "confirmed" || x.status === "sent").length}</dd></div><div><dt>Confirmed value</dt><dd>{rupees(earned)}</dd></div></dl>
        <form className="add-order" onSubmit={(e) => { e.preventDefault(); const c = codeIn(paste); take(c ? unpack(c) : null); }}>
          <label htmlFor="paste">Tap the link in a customer&apos;s WhatsApp order, or paste the message here</label>
          <div><input id="paste" value={paste} onChange={(e) => setPaste(e.target.value)} autoComplete="off" /><button className="btn btn-solid">Add order</button></div>
          <p role="status">{msg}</p>
        </form>
        <div className="filters" role="group" aria-label="Order status">{tabs.map((t) => <button key={t.id} aria-pressed={tab === t.id} onClick={() => { setTab(t.id); setAt(null); }}>{t.label} ({t.id === "all" ? list.length : list.filter((x) => x.status === t.id).length})</button>)}</div>
        <div className="desk-two">
          <ul className="o-list">
            {shown.map((x) => <li key={x.id}><button aria-pressed={x.id === o?.id} onClick={() => setAt(x.id)}><strong>{x.id}</strong><span>{x.name}</span><span className="soft">{when(x)}</span><span className={`pill ${x.status}`}>{x.status === "new" ? "New" : statusName[x.status]}</span></button></li>)}
            {!shown.length && <li className="soft none">No orders here.</li>}
          </ul>
          {o && <Ticket key={o.id + o.status} o={o} />}
        </div>
        <p className="fine">Orders are saved in this browser only. Use the same phone or computer each time, and do not clear its browsing data.</p>
      </main>
    </div>
  );
}

function Ticket({ o }: { o: Order }) {
  const [m] = useState(memo);
  const [prices, setPrices] = useState<string[]>(() => o.lines.map(([k], i) => String(o.prices?.[i] || m.prices[k.split("|")[0]] || lookupPrice(k) || "")));
  const [delivery, setDelivery] = useState(String(o.delivery ?? (o.how === "Delivery" ? m.delivery || "" : "")));
  const [pay, setPay] = useState(o.pay ?? m.pay);
  const [reply, setReply] = useState(o.reply ?? "");
  const num = (s: string) => Math.max(0, Math.round(Number(s) || 0));
  const draft: Order = { ...o, prices: prices.map(num), delivery: num(delivery), pay: pay.trim(), reply: reply.trim() };
  const ready = prices.every((p) => num(p) > 0);
  // The link opens WhatsApp in a new tab; saving happens on the same tap.
  const save = (status: Status) => {
    shopOrders.save({ ...(status === "cancelled" ? { ...o, reply: draft.reply } : draft), status });
    if (status === "confirmed") try { localStorage.setItem(MEMO, JSON.stringify({ prices: { ...m.prices, ...Object.fromEntries(o.lines.map(([k], i) => [k.split("|")[0], num(prices[i])])) }, pay: draft.pay, delivery: o.how === "Delivery" ? draft.delivery : m.delivery })); } catch { /* memory only */ }
  };
  const act = (to: Status, text: string, look = "btn-line") => (
    <a className={`btn ${look}`} href={waTo(o.phone, replyMessage({ ...draft, status: to }))} target="_blank" rel="noopener noreferrer" onClick={() => setTimeout(() => save(to), 0)}><WhatsApp />{text}</a>
  );
  return (
    <article className="ticket" aria-label={`Order ${o.id}`}>
      <div className="ticket-h"><div><h2>{o.id}</h2><p className="soft">{when(o)}</p></div><span className={`pill ${o.status}`}>{o.status === "new" ? "New" : statusName[o.status]}</span></div>
      <Who o={o} />
      {o.status === "new" ? (
        <>
          <ul className="o-lines">
            {o.lines.map(([k, q], i) => { const l = lookup(k)!; return (
              <li key={k}><img src={`/img/${l.image}.webp`} alt="" width={56} height={70} /><div><strong>{l.name}</strong>{l.choices && <span>{l.choices}</span>}<span>Quantity {q}</span></div>
                <label className="price-in">Price each, Rs<input inputMode="numeric" value={prices[i]} aria-label={`Price each for ${l.name}`} onChange={(e) => setPrices(prices.map((p, j) => (j === i ? e.target.value.replace(/\D/g, "").slice(0, 7) : p)))} /></label></li>
            ); })}
          </ul>
          <div className="bag-form">
            {o.how === "Delivery" && <label>Delivery charge, Rs<input inputMode="numeric" value={delivery} onChange={(e) => setDelivery(e.target.value.replace(/\D/g, "").slice(0, 6))} /></label>}
            <label>How to pay<textarea rows={2} maxLength={300} value={pay} placeholder="Bank, Easypaisa or JazzCash details, or cash on delivery" onChange={(e) => setPay(e.target.value)} /></label>
            <label>Message to the customer<textarea rows={2} maxLength={300} value={reply} onChange={(e) => setReply(e.target.value)} /></label>
          </div>
          <dl className="o-sum"><div><dt>Total</dt><dd>{rupees(total(draft))}</dd></div></dl>
          <div className="acts">{ready ? act("confirmed", "Confirm order and tell customer", "btn-gold") : <button className="btn btn-gold" disabled>Enter every price to confirm</button>}{act("cancelled", "Cannot supply, cancel")}</div>
        </>
      ) : (
        <>
          <Lines o={o} />
          {o.pay && <p className="next"><strong>Payment</strong><br />{o.pay}</p>}
          {portable && <a className="text-btn" href={`./order.html#o=${pack(o)}`}>Preview: see this as the customer</a>}
          <div className="acts">
            {o.status === "confirmed" && act("sent", o.how === "Delivery" ? "Mark as sent and tell customer" : "Ready to collect, tell customer", "btn-gold")}
            {o.status === "sent" && act("done", "Mark completed and say thank you", "btn-gold")}
            {o.status === "confirmed" && act("confirmed", "Send confirmation again")}
            {(o.status === "confirmed" || o.status === "cancelled") && <button className="btn btn-line" onClick={() => shopOrders.save({ ...o, status: "new" })}>Change this order</button>}
          </div>
        </>
      )}
    </article>
  );
}
const lookupPrice = (k: string) => find(k.split("|")[0])?.price;
