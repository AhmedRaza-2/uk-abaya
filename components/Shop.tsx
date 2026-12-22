"use client";
import { useState } from "react";
import { pic, type Group, type Product } from "@/lib/products";
import { AddButton, useBag } from "./Bag";
import { Price, useCatalogue } from "./Catalogue";
import { Search } from "./Icons";

const FIRST = 11;

export function Shop() {
  const { setView } = useBag(), { list: all, groups } = useCatalogue();
  const [g, setG] = useState<Group | "all">("all");
  const [n, setN] = useState(FIRST);
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (p: Product) => { const t = `${p.name} ${p.detail} ${groups.find((x) => x.id === p.group)?.label} ${p.options?.flatMap((o) => o.values.map((v) => v.name)).join(" ") ?? ""}`.toLowerCase(); return words.every((w) => t.includes(w)); };
  const list = all.filter((p) => (g === "all" || p.group === g) && hit(p));
  const plain = g === "all" && !words.length;
  const shown = list.slice(0, n);
  const only = (x: Group | "all") => { setG(x); setN(x === "all" ? FIRST : 12); };
  return (
    <section id="shop" className="shop" aria-labelledby="shop-h">
      <div className="wrap">
        <div className="shop-head">
          <h2 id="shop-h">The shop</h2>
          <p>Abayas, burqas, menswear and Umrah essentials. Pick a colour and size, place your order, and we confirm it on WhatsApp.</p>
        </div>
        <div className="find"><Search /><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(12); }} placeholder="Search black abaya, thobe, socks" aria-label="Search the shop" /></div>
        <div className="filters" role="group" aria-label="Filter products">
          {[{ id: "all", label: "Everything" }, ...groups].map((x) => <button key={x.id} aria-pressed={g === x.id} onClick={() => only(x.id)}>{x.label}</button>)}
        </div>
        <p className="found" role="status">{!plain && (list.length ? `${list.length} ${list.length === 1 ? "item" : "items"}` : "Nothing matches. Try another word, or ask us on WhatsApp.")}</p>
        <ul className={`grid ${plain ? "all" : "some"}`} key={g}>
          {shown.map((p) => {
            const wide = plain && p.wide;
            const colours = p.options?.find((o) => o.label === "Colour")?.values;
            return (
              <li key={p.id} className={wide ? "item wide" : "item"}>
                <button className="pic" onClick={() => setView({ id: p.id })} aria-label={`${p.model ? "3D view and photo" : "Look closer"}: ${p.name}`}>
                  <picture>
                    {wide && <source srcSet={`/img/${p.wide}.webp`} />}
                    <img src={pic(p.image)} srcSet={`${pic(p.image, true)} 480w, ${pic(p.image)} 800w`} sizes="(max-width: 860px) 46vw, 300px" alt={p.alt} loading="lazy" decoding="async" width={800} height={1000} />
                  </picture>
                  {p.out ? <span className="tag">Out of stock</span> : p.model && <span className="tag">3D view</span>}
                </button>
                <div className="item-t">
                  <h3>{p.name}</h3>
                  {p.detail && <p>{p.detail}</p>}
                  {colours && <p className="mini"><span className="sr">{colours.length} colours: {colours.map((c) => c.name).join(", ")}</span>{colours.slice(0, 5).map((c) => <i key={c.name} style={{ background: c.hex }} />)}{colours.length > 5 && <span aria-hidden="true">+{colours.length - 5}</span>}</p>}
                  {p.price && <p className="price"><Price p={p} /></p>}
                </div>
                {p.out ? <button className="btn btn-line" onClick={() => setView({ id: p.id })} aria-label={`See details: ${p.name}`}>See details</button> : p.options ? <button className="btn btn-line" onClick={() => setView({ id: p.id })} aria-label={`Choose options: ${p.name}`}>Choose options</button> : <AddButton id={p.id} />}
              </li>
            );
          })}
        </ul>
        {shown.length < list.length && <button className="btn btn-solid more" onClick={() => setN(n + 12)}>Show more ({list.length - shown.length} left)</button>}
        <p className="fine">Plain abayas and printed scarves are photographed in our shop. The other photos show models wearing the style, so ask us for photos of today&apos;s stock.</p>
      </div>
    </section>
  );
}
