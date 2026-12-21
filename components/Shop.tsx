"use client";
import { useState } from "react";
import { groups, products, type Group } from "@/lib/products";
import { AddButton, useBag } from "./Bag";

const FIRST = 10;

export function Shop() {
  const { setView } = useBag();
  const [g, setG] = useState<Group | "all">("all");
  const [more, setMore] = useState(false);
  const list = products.filter((p) => g === "all" || p.group === g);
  const shown = g === "all" && !more ? list.slice(0, FIRST) : list;
  return (
    <section id="shop" className="shop" aria-labelledby="shop-h">
      <div className="wrap">
        <div className="shop-head">
          <h2 id="shop-h">The shop</h2>
          <p>Pick a colour and length, then send your list on WhatsApp. We reply with prices and what is in stock today.</p>
        </div>
        <div className="filters" role="group" aria-label="Filter products">
          {groups.map((x) => <button key={x.id} aria-pressed={g === x.id} onClick={() => setG(x.id)}>{x.label}</button>)}
        </div>
        <ul className={`grid ${g === "all" ? "all" : "some"}`} key={g}>
          {shown.map((p) => {
            const wide = g === "all" && p.wide;
            const colours = p.options?.find((o) => o.label === "Colour")?.values;
            return (
              <li key={p.id} className={wide ? "item wide" : "item"}>
                <button className="pic" onClick={() => setView({ id: p.id })} aria-label={`${p.model ? "3D view and photo" : "Look closer"}: ${p.name}`}>
                  <picture>
                    {wide && <source media="(min-width: 1000px)" srcSet={`/img/${p.wide}.webp`} />}
                    <img src={`/img/${p.image}.webp`} srcSet={`/img/${p.image}-s.webp 480w, /img/${p.image}.webp 800w`} sizes="(max-width: 860px) 46vw, 300px" alt={p.alt} loading="lazy" decoding="async" width={800} height={1000} />
                  </picture>
                  {p.model && <span className="tag">3D view</span>}
                </button>
                <div className="item-t">
                  <h3>{p.name}</h3>
                  <p>{p.detail}</p>
                  {colours && <p className="mini"><span className="sr">{colours.length} colours: {colours.map((c) => c.name).join(", ")}</span>{colours.slice(0, 5).map((c) => <i key={c.name} style={{ background: c.hex }} />)}{colours.length > 5 && <span aria-hidden="true">+{colours.length - 5}</span>}</p>}
                  {p.price && <p className="price">Rs {p.price.toLocaleString("en-PK")}</p>}
                </div>
                {p.options ? <button className="btn btn-line" onClick={() => setView({ id: p.id })} aria-label={`Choose options: ${p.name}`}>Choose options</button> : <AddButton id={p.id} />}
              </li>
            );
          })}
        </ul>
        {shown.length < list.length && <button className="btn btn-solid more" onClick={() => setMore(true)}>Show all {list.length} items</button>}
        <p className="fine">Plain abayas and printed scarves are photographed in our shop. The other pictures show the style, so ask us for photos of today&apos;s stock.</p>
      </div>
    </section>
  );
}
