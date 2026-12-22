"use client";
import { useEffect, useState, type FormEvent } from "react";
import { call } from "@/lib/call";
import { checkOrder, codeIn, orderMessage, portable, ticketIn, unpack, type Order } from "@/lib/order";
import { myOrders } from "@/lib/order-store";
import { shop, waLink } from "@/lib/shop";
import { WhatsApp } from "./Icons";
import { Logo } from "./Logo";
import { label, Lines, Progress, when, Who } from "./OrderCard";
import { useLinkOrder } from "./useLinkOrder";

const home = portable ? "./index.html" : "/";
/** Asks the shop's list for the latest state and keeps it on this device. */
async function latest(q: { id: string; key?: string; phone?: string }) {
  const r = await call("track", "POST", q), o = r.ok ? checkOrder(r.data.order) : null;
  if (o) myOrders.save(o);
  return { o, status: r.status, error: r.data.error as string | undefined };
}
export function MyOrders() {
  const list = myOrders.use();
  const [at, setAt] = useState<string | null>(null);
  const [bad, setBad] = useState("");
  useLinkOrder(async (hash) => {
    const t = ticketIn(hash), c = codeIn(hash), packed = c ? unpack(c) : null;
    setBad("");
    if (packed) { myOrders.save(packed); setAt(packed.id); return; }
    if (!t) { setBad("This order link is not complete. Open it again from the WhatsApp message."); return; }
    const { o, error } = await latest(t);
    if (o) setAt(o.id); else setBad(error ?? "This order could not be opened. Try again in a minute.");
  });
  const o: Order | undefined = list.find((x) => x.id === at) ?? list[0];
  const id = o?.id, key = o?.key;
  // Follows the open order while the page is in view.
  useEffect(() => {
    if (!id || !key || portable) return;
    const look = () => { if (!document.hidden) void latest({ id, key }); };
    look();
    const t = setInterval(look, 45_000);
    document.addEventListener("visibilitychange", look);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", look); };
  }, [id, key]);
  return (
    <div className="desk">
      <header className="desk-top"><div className="wrap"><a href={home} aria-label="UK Abaya home"><Logo /></a><a className="btn btn-line" href={`${home}#shop`}>Back to the shop</a></div></header>
      <main className="wrap desk-one">
        <h1>Your orders</h1>
        {bad && <p className="alert" role="alert">{bad}</p>}
        {!o ? <div className="empty"><p>No orders on this device yet. Orders you place on this phone or computer are listed here.</p><a className="btn btn-solid" href={`${home}#shop`}>See the shop</a></div> : (
          <>
            {list.length > 1 && <div className="chips" role="group" aria-label="Choose an order">{list.map((x) => <button key={x.id} aria-pressed={x.id === o.id} onClick={() => setAt(x.id)}>{x.id}<span>{label(x)}</span></button>)}</div>}
            <article className="ticket" aria-label={`Order ${o.id}`}>
              <div className="ticket-h"><div><h2>{o.id}</h2><p className="soft">Placed {when(o)}</p></div><span className="pills">{o.paid && <span className="pill">Paid</span>}<span className={`pill ${o.status}`}>{label(o)}</span></span></div>
              <Progress o={o} />
              {o.status === "new" && <div className="next"><p>The shop confirms on WhatsApp with the total and how to pay. If you have not sent the order on WhatsApp yet, send it now.</p><a className="btn btn-gold" href={waLink(orderMessage(o))} target="_blank" rel="noopener noreferrer"><WhatsApp />Send order on WhatsApp</a></div>}
              {o.status !== "new" && !o.paid && o.pay && <p className="next"><strong>Payment</strong><br />{o.pay}</p>}
              {o.reply && <p className="next"><strong>Message from the shop</strong><br />{o.reply}</p>}
              <Lines o={o} />{o.status === "new" && !!o.prices?.some(Boolean) && <p className="fine">This is before delivery. The shop confirms the final total.</p>}<Who o={o} />
              <p className="fine">Only trust a confirmation that reaches you from {shop.phoneDisplay}. <a href={waLink(`Assalam o alaikum UK Abaya, I have a question about order ${o.id}.`)} target="_blank" rel="noopener noreferrer">Ask about this order</a></p>
            </article>
          </>
        )}
        {!portable && <Find done={setAt} />}
      </main>
    </div>
  );
}
function Find({ done }: { done: (id: string) => void }) {
  const [id, setId] = useState(""), [phone, setPhone] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e: FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !phone.trim()) { setMsg("Enter both the order number and the phone number."); return; }
    setBusy(true); setMsg("");
    const n = id.trim().toUpperCase(), r = await latest({ id: n.startsWith("UK-") ? n : `UK-${n}`, phone });
    setBusy(false);
    if (r.o) { done(r.o.id); setId(""); setPhone(""); scrollTo(0, 0); } else setMsg(r.error ?? "Try again in a minute.");
  };
  return (
    <form className="find-order" onSubmit={go} noValidate>
      <h2>Ordered on another phone?</h2>
      <div className="bag-form">
        <label>Order number<input id="t-id" value={id} maxLength={10} placeholder="UK-7F3K2" autoCapitalize="characters" autoComplete="off" onChange={(e) => setId(e.target.value)} /></label>
        <label>WhatsApp number used for the order<input id="t-phone" type="tel" value={phone} maxLength={20} placeholder="0300 1234567" autoComplete="tel" onChange={(e) => setPhone(e.target.value)} /></label>
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}
      <button className="btn btn-line" disabled={busy}>{busy ? "Looking" : "Find my order"}</button>
    </form>
  );
}
