"use client";
import { useEffect, useState } from "react";
import { helloMessage, waLink } from "@/lib/shop";
import { page } from "@/lib/order";
import { myOrders } from "@/lib/order-store";
import { useBag } from "./Bag";
import { Bag, Close, Menu, WhatsApp } from "./Icons";
import { Logo } from "./Logo";

const links = [["#studio", "3D view"], ["#shop", "Shop"], ["#guide", "Umrah guide"], ["#packing", "Packing list"], ["#visit", "Visit us"]];

export function Header() {
  const { count, setOpen } = useBag();
  const mine = myOrders.use();
  const [menu, setMenu] = useState(false);
  const [past, setPast] = useState(false);
  // The hero has its own buttons, so the floating one waits until they scroll away.
  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting));
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);
  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <a href="#top" aria-label="UK Abaya, back to top"><Logo /></a>
          <nav aria-label="Main" className={menu ? "nav open" : "nav"} id="nav">
            {links.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)}>{l}</a>)}
            {!!mine.length && <a href={page("order")}>Your orders</a>}
          </nav>
          <div className="top-act">
            <button className="icon-btn bag-btn" onClick={() => setOpen(true)} aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}><Bag />{count > 0 && <span key={count} className="badge">{count}</span>}</button>
            <button className="icon-btn menu-btn" aria-expanded={menu} aria-controls="nav" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu(!menu)}>{menu ? <Close /> : <Menu />}</button>
          </div>
        </div>
      </header>
      <div className={past ? "dock show" : "dock"}>
        {count > 0
          ? <button className="btn btn-gold" onClick={() => setOpen(true)}><Bag />Review bag ({count})</button>
          : <a className="btn btn-gold" href={waLink(helloMessage)} target="_blank" rel="noopener noreferrer"><WhatsApp />WhatsApp</a>}
      </div>
    </>
  );
}
