"use client";
import { useState } from "react";
import { groups, products, type Group } from "@/lib/products";
import { AddButton } from "./Bag";

export function Shop() {
  const [g, setG] = useState<Group | "all">("all");
  const list = products.filter((p) => g === "all" || p.group === g);
  return (
    <section id="shop" className="shop" aria-labelledby="shop-h">
      <div className="wrap">
        <div className="shop-head">
          <h2 id="shop-h">The shop</h2>
          <p>Add what you need and send the list on WhatsApp. We reply with prices and what is in stock today.</p>
        </div>
        <div className="filters" role="group" aria-label="Filter products">
          {groups.map((x) => <button key={x.id} aria-pressed={g === x.id} onClick={() => setG(x.id)}>{x.label}</button>)}
        </div>
        <ul className={`grid ${g === "all" ? "all" : "some"}`} key={g}>
          {list.map((p) => (
            <li key={p.id} className={g === "all" && p.wide ? "item wide" : "item"}>
              <div className="pic">
                <picture>
                  {g === "all" && p.wide && <source media="(min-width: 1000px)" srcSet={`/img/${p.wide}.webp`} />}
                  <img src={`/img/${p.image}.webp`} alt={p.alt} loading="lazy" decoding="async" width={800} height={1000} />
                </picture>
              </div>
              <div className="item-t">
                <h3>{p.name}</h3>
                <p>{p.detail}</p>
                {p.price && <p className="price">Rs {p.price.toLocaleString("en-PK")}</p>}
              </div>
              <AddButton id={p.id} />
            </li>
          ))}
        </ul>
        <p className="fine">Abayas and printed scarves are photographed in our shop. Other pictures show the type of item, and designs vary, so ask us for photos of today&apos;s stock.</p>
      </div>
    </section>
  );
}
