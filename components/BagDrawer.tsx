"use client";
import { useEffect, useRef, useState } from "react";
import { lookup } from "@/lib/products";
import { shop, waLink } from "@/lib/shop";
import { useBag } from "./Bag";
import { Close, WhatsApp } from "./Icons";

export function BagDrawer() {
  const { items, open, setOpen, set, clear, count } = useBag();
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [how, setHow] = useState<"Delivery" | "Shop pickup">("Delivery");
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const lines = Object.entries(items);
  const message = [
    "Assalam o alaikum UK Abaya, I would like to order:",
    "",
    ...lines.map(([id, n], i) => {
      const l = lookup(id);
      return `${i + 1}. ${l?.name}${l?.choices ? ` (${l.choices})` : ""} x ${n}`;
    }),
    "",
    name.trim() && `Name: ${name.trim()}`,
    `Collect by: ${how}`,
    how === "Delivery" && city.trim() && `Deliver to: ${city.trim()}`,
    note.trim() && `Note: ${note.trim()}`,
    "",
    "Please confirm the price, availability and how to pay.",
  ].filter((l) => l !== false && l !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");

  return (
    <dialog ref={ref} className="drawer" aria-labelledby="bag-title" onClose={() => { setOpen(false); setSent(false); }}
      onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="drawer-in">
        <div className="drawer-head">
          <h2 id="bag-title">Your bag</h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag"><Close /></button>
        </div>
        {!count ? (
          <div className="empty">
            <p>Your bag is empty. Add what you need, then send the list to the shop on WhatsApp.</p>
            <a className="btn btn-solid" href="#shop" onClick={() => setOpen(false)}>See the shop</a>
          </div>
        ) : (
          <>
            <ul className="bag-list">
              {lines.map(([id, n]) => {
                const p = lookup(id)!;
                return (
                  <li key={id}>
                    <img src={`/img/${p.image}.webp`} alt="" width={64} height={80} />
                    <div><span className="bag-name">{p.name}</span>{p.choices && <span className="bag-opts">{p.choices}</span>}</div>
                    <div className="stepper small" role="group" aria-label={`Quantity of ${p.name}`}>
                      <button onClick={() => set(id, n - 1)} aria-label={n === 1 ? "Remove" : "One less"}>−</button>
                      <span>{n}</span>
                      <button onClick={() => set(id, n + 1)} aria-label="One more">+</button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="bag-form">
              <label>Your name<input id="f-name" value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label>
              <fieldset>
                <legend>How would you like to get it?</legend>
                <div className="seg">
                  {(["Delivery", "Shop pickup"] as const).map((h) => (
                    <label key={h} className={how === h ? "on" : ""}><input type="radio" name="how" checked={how === h} onChange={() => setHow(h)} />{h}</label>
                  ))}
                </div>
              </fieldset>
              {how === "Delivery" && <label>City and address<input id="f-city" value={city} maxLength={160} autoComplete="street-address" onChange={(e) => setCity(e.target.value)} /></label>}
              <label>Travel date, height or questions<textarea id="f-note" rows={2} value={note} maxLength={400} onChange={(e) => setNote(e.target.value)} /></label>
            </div>
            <div className="bag-foot">
              <p>{sent ? `Press send in WhatsApp to place your order. If it did not open, message ${shop.phoneDisplay}.` : "The shop replies with prices and payment details. You pay nothing on this site."}</p>
              <a className="btn btn-gold" href={waLink(message)} target="_blank" rel="noopener noreferrer" onClick={() => setSent(true)}><WhatsApp />Send order on WhatsApp</a>
              <button className="text-btn" onClick={clear}>Empty bag</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
