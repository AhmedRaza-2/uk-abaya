"use client";
import { useState } from "react";
import { orderMessage, portable, type Order } from "@/lib/order";
import { myOrders } from "@/lib/order-store";
import { shop, waLink } from "@/lib/shop";
import { WhatsApp } from "./Icons";
import { Logo } from "./Logo";
import { label, Lines, Progress, when, Who } from "./OrderCard";
import { useLinkOrder } from "./useLinkOrder";

const home = portable ? "./index.html" : "/";
export function MyOrders() {
  const list = myOrders.use();
  const [at, setAt] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  useLinkOrder((o) => { if (o) { myOrders.save(o); setAt(o.id); } else setBad(true); });
  const o: Order | undefined = list.find((x) => x.id === at) ?? list[0];
  return (
    <div className="desk">
      <header className="desk-top"><div className="wrap"><a href={home} aria-label="UK Abaya home"><Logo /></a><a className="btn btn-line" href={`${home}#shop`}>Back to the shop</a></div></header>
      <main className="wrap desk-one">
        <h1>Your orders</h1>
        {bad && <p className="alert">This order link is not complete. Open it again from the WhatsApp message.</p>}
        {!o ? <div className="empty"><p>No orders on this device yet. Orders you place on this phone or computer are listed here.</p><a className="btn btn-solid" href={`${home}#shop`}>See the shop</a></div> : (
          <>
            {list.length > 1 && <div className="chips" role="group" aria-label="Choose an order">{list.map((x) => <button key={x.id} aria-pressed={x.id === o.id} onClick={() => setAt(x.id)}>{x.id}<span>{label(x)}</span></button>)}</div>}
            <article className="ticket" aria-label={`Order ${o.id}`}>
              <div className="ticket-h"><div><h2>{o.id}</h2><p className="soft">Placed {when(o)}</p></div><span className={`pill ${o.status}`}>{label(o)}</span></div>
              <Progress o={o} />
              {o.status === "new" && <div className="next"><p>The shop confirms on WhatsApp with the price and how to pay. If you have not sent the order yet, send it now.</p><a className="btn btn-gold" href={waLink(orderMessage(o))} target="_blank" rel="noopener noreferrer"><WhatsApp />Send order on WhatsApp</a></div>}
              {o.pay && <p className="next"><strong>Payment</strong><br />{o.pay}</p>}
              {o.reply && <p className="next"><strong>Message from the shop</strong><br />{o.reply}</p>}
              <Lines o={o} /><Who o={o} />
              <p className="fine">Only trust a confirmation that reaches you from {shop.phoneDisplay}. <a href={waLink(`Assalam o alaikum UK Abaya, I have a question about order ${o.id}.`)} target="_blank" rel="noopener noreferrer">Ask about this order</a></p>
            </article>
          </>
        )}
      </main>
    </div>
  );
}
