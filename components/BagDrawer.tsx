"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { call } from "@/lib/call";
import { checkOrder, cleanPhone, newId, newKey, nowMinutes, orderMessage, pack, page, portable, rupees, type Order } from "@/lib/order";
import { myOrders } from "@/lib/order-store";
import { lookup } from "@/lib/products";
import { cleanCode, codeOff, deliveryFor, live, type Code } from "@/lib/settings";
import { shop, waLink } from "@/lib/shop";
import { useBag } from "./Bag";
import { useCatalogue } from "./Catalogue";
import { Check, Close, WhatsApp } from "./Icons";

type Errors = Partial<Record<"name" | "phone" | "address", string>>;

export function BagDrawer() {
  const { items, open, setOpen, set, clear, count } = useBag();
  const ref = useRef<HTMLDialogElement>(null), title = useRef<HTMLHeadingElement>(null);
  const [f, setF] = useState({ name: "", phone: "", address: "", date: "", note: "" });
  const [how, setHow] = useState<Order["how"]>("Delivery");
  const [bad, setBad] = useState<Errors>({});
  const [placed, setPlaced] = useState<Order | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false), [stop, setStop] = useState("");
  const [typed, setTyped] = useState(""), [code, setCode] = useState<Code | null>(null), [codeMsg, setCodeMsg] = useState("");
  const mine = myOrders.use();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => { if (placed) { ref.current?.scrollTo(0, 0); title.current?.focus(); } }, [placed]);

  const { item, settings } = useCatalogue();
  const lines = Object.entries(items);
  const priceOf = (k: string) => item(lookup(k)!.id)?.price ?? 0;
  const sum = lines.reduce((s, [k, n]) => s + n * priceOf(k), 0), full = lines.every(([k]) => priceOf(k));
  const put = (k: keyof typeof f) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setBad({ ...bad, [k]: undefined }); };
  const off = code ? codeOff([code], code.code, sum) : 0, charge = deliveryFor(settings, sum - off);
  const offers = settings.offers || settings.codes.some((c) => live(c));
  const apply = async () => {
    const c = cleanCode(typed);
    if (!c) { setCodeMsg("Enter a code."); return; }
    if (portable) { const x = settings.codes.find((y) => y.code === c && live(y)); setCode(x ?? null); setCodeMsg(x ? "" : "This code is not valid."); return; }
    setBusy(true);
    const r = await call("code", "POST", { code: c, sum, full });
    setBusy(false); setCode(r.ok ? r.data.code : null); setCodeMsg(r.ok ? "" : r.data.error ?? "Try again in a minute.");
  };
  const place = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const phone = cleanPhone(f.phone), no: Errors = {};
    if (!f.name.trim()) no.name = "Enter your name.";
    if (!phone) no.phone = "Enter a full number, for example 0300 1234567.";
    if (how === "Delivery" && f.address.trim().length < 5) no.address = "Enter your city and address.";
    setBad(no);
    const first = Object.keys(no)[0];
    if (first) { document.getElementById(`f-${first}`)?.focus(); return; }
    const o: Order = { id: newId(), at: nowMinutes(), name: f.name.trim(), phone: phone!, how, address: how === "Delivery" ? f.address.trim() : "", date: f.date, note: f.note.trim(), lines, status: "new", ...(code ? { code: code.code } : {}) };
    setStop("");
    let done = o;
    if (!portable) {
      setBusy(true);
      const r = await call("orders", "POST", { ...o, key: newKey() }, 9000);
      setBusy(false);
      if (r.status === 409) { setStop(r.data.error); return; }
      // Without an online copy the order still works: the WhatsApp link then carries all of it.
      done = (r.ok && checkOrder(r.data.order)) || o;
    } else if (sum) done = { ...o, prices: lines.map(([k]) => priceOf(k)), ...(off ? { off } : {}) };
    myOrders.save(done); setPlaced(done); setSent(false); clear(); setCode(null); setTyped(""); setF({ ...f, date: "", note: "" });
  };
  const err = (k: keyof Errors) => ({ "aria-invalid": !!bad[k], "aria-describedby": bad[k] ? `e-${k}` : undefined });
  const say = (k: keyof Errors) => bad[k] && <span className="err" id={`e-${k}`}>{bad[k]}</span>;

  return (
    <dialog ref={ref} className="drawer" aria-labelledby="bag-title" onClose={() => { setOpen(false); setPlaced(null); }}
      onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="drawer-in">
        <div className="drawer-head">
          <h2 id="bag-title" ref={title} tabIndex={-1}>{placed ? "Order placed" : "Your bag"}</h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag"><Close /></button>
        </div>
        {placed ? (
          <div className="placed">
            <span className="tick" aria-hidden="true"><Check /></span>
            <p>Your order number is</p>
            <strong className="o-id">{placed.id}</strong>
            <p>{placed.key ? "The shop has your order. Send it on WhatsApp too, so we see it straight away and can reply to you there." : "Send it to the shop on WhatsApp so we can confirm it. The message is already written."}</p>
            <a className="btn btn-gold" href={waLink(orderMessage(placed))} target="_blank" rel="noopener noreferrer" onClick={() => setSent(true)}><WhatsApp />Send order on WhatsApp</a>
            {sent && <p role="status">Press send in WhatsApp. If it did not open, message {shop.phoneDisplay} with your order number.</p>}
            <ol className="progress"><li className="on">Order placed</li><li className={sent ? "on" : ""}>Sent on WhatsApp</li><li>Confirmed by the shop, with the price and how to pay</li><li>{placed.how === "Delivery" ? "Delivered to you" : "Ready to collect"}</li></ol>
            <a className="btn btn-line" href={page("order")}>See your order</a>
            {portable && <a className="text-btn" href={`${page("admin")}#o=${pack(placed)}`}>Preview: open this order as the shop</a>}
          </div>
        ) : !count ? (
          <div className="empty">
            <p>Your bag is empty. Add what you need, place the order, then send it to the shop on WhatsApp.</p>
            <a className="btn btn-solid" href="#shop" onClick={() => setOpen(false)}>See the shop</a>
            {!!mine.length && <a className="btn btn-line" href={page("order")}>Your orders ({mine.length})</a>}
          </div>
        ) : (
          <>
            <ul className="bag-list">
              {lines.map(([id, n]) => {
                const p = lookup(id)!;
                return (
                  <li key={id}>
                    <img src={p.src} alt="" width={64} height={80} />
                    <div><span className="bag-name">{p.name}</span>{p.choices && <span className="bag-opts">{p.choices}</span>}{!!priceOf(id) && <span className="bag-price">{rupees(priceOf(id) * n)}</span>}</div>
                    <div className="stepper small" role="group" aria-label={`Quantity of ${p.name}`}>
                      <button onClick={() => set(id, n - 1)} aria-label={n === 1 ? "Remove" : "One less"}>−</button>
                      <span>{n}</span>
                      <button onClick={() => set(id, n + 1)} aria-label="One more">+</button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <form onSubmit={place} noValidate className="bag-send">
              <div className="bag-form">
                <label>Your name<input id="f-name" value={f.name} maxLength={60} autoComplete="name" onChange={put("name")} {...err("name")} />{say("name")}</label>
                <label>WhatsApp number<input id="f-phone" type="tel" value={f.phone} maxLength={20} autoComplete="tel" placeholder="0300 1234567" onChange={put("phone")} {...err("phone")} />{say("phone")}</label>
                <fieldset>
                  <legend>How would you like to get it?</legend>
                  <div className="seg">
                    {(["Delivery", "Shop pickup"] as const).map((h) => (
                      <label key={h} className={how === h ? "on" : ""}><input type="radio" name="how" checked={how === h} onChange={() => setHow(h)} />{h}</label>
                    ))}
                  </div>
                </fieldset>
                {how === "Delivery" && <label>City and address<input id="f-address" value={f.address} maxLength={200} autoComplete="street-address" onChange={put("address")} {...err("address")} />{say("address")}</label>}
                <label>Needed by (optional)<input id="f-date" type="date" value={f.date} onChange={put("date")} /></label>
                <label>Height, colours or questions (optional)<textarea id="f-note" rows={2} value={f.note} maxLength={400} onChange={put("note")} /></label>
              </div>
              <div className="bag-foot">
                {offers && <div className="code-in">
                  {code ? <p><strong>{code.code}</strong> {off ? "applied" : code.min && full ? `needs an order of ${rupees(code.min)}` : "will be applied by the shop"} <button type="button" className="text-btn" onClick={() => { setCode(null); setTyped(""); }}>Remove</button></p>
                    : <><label htmlFor="f-code">Discount code</label><div><input id="f-code" value={typed} maxLength={16} autoComplete="off" autoCapitalize="characters" onChange={(e) => { setTyped(e.target.value); setCodeMsg(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void apply(); } }} /><button type="button" className="btn btn-line" disabled={busy} onClick={apply}>Apply</button></div></>}
                  {codeMsg && <p className="err" role="alert">{codeMsg}</p>}
                </div>}
                {sum > 0 && <dl className="o-sum"><div><dt>{full ? "Items" : "Priced items"}</dt><dd>{rupees(sum)}</dd></div>{off > 0 && <><div><dt>Discount</dt><dd>-{rupees(off)}</dd></div><div><dt>After discount</dt><dd>{rupees(sum - off)}</dd></div></>}</dl>}
                <p>{sum > 0 && how === "Delivery" ? (charge ? `Delivery is usually ${rupees(charge)}${settings.freeOver ? `, and free from ${rupees(settings.freeOver)}` : ""}. ` : settings.freeOver && settings.delivery ? "Delivery is free for this order. " : "Delivery is extra. ") : ""}The shop confirms the {sum > 0 ? "total" : "price"} on WhatsApp before you pay anything. We keep your details only to handle your order. <a href={page("privacy")}>Privacy</a></p>
                {stop && <p className="err" role="alert">{stop}</p>}
                <button className="btn btn-gold" type="submit" disabled={busy}>{busy ? "One moment" : "Place order"}</button>
                <button className="text-btn" type="button" onClick={clear}>Empty bag</button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
