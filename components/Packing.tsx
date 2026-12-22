"use client";
import { useState } from "react";
import { packing } from "@/lib/guide";
import { useBag } from "./Bag";
import { useCatalogue } from "./Catalogue";

export function Packing() {
  const [who, setWho] = useState<"women" | "men">("women");
  const [done, setDone] = useState<string[]>([]);
  const { items, add } = useBag(), { can } = useCatalogue();
  const list = packing.filter((p) => p.who === "both" || p.who === who);
  const missing = list.filter((p) => p.product && can(p.product) && !done.includes(p.id) && !items[p.product]);
  const ticked = list.filter((p) => done.includes(p.id)).length;
  return (
    <section id="packing" className="packing" aria-labelledby="pack-h">
      <div className="wrap pack-in">
        <div className="pack-side">
          <h2 id="pack-h">What to pack</h2>
          <p>Tick what you already have. We can supply the rest.</p>
          <div className="seg" role="group" aria-label="Packing list for">
            {(["women", "men"] as const).map((w) => <button key={w} className={who === w ? "on" : ""} aria-pressed={who === w} onClick={() => setWho(w)}>{w === "women" ? "For women" : "For men"}</button>)}
          </div>
          <p className="count" aria-live="polite">{ticked} of {list.length} packed</p>
          <div className="beads" aria-hidden="true">{list.map((p, k) => <i key={p.id} className={k < ticked ? "on" : ""} />)}</div>
          <button className="btn btn-solid" disabled={!missing.length} onClick={() => missing.forEach((p) => add(p.product!))}>
            {missing.length ? `Add ${missing.length} missing ${missing.length === 1 ? "item" : "items"} to bag` : "Nothing left to add"}
          </button>
        </div>
        <ul className="pack-list">
          {list.map((p) => (
            <li key={p.id}>
              <label><input type="checkbox" checked={done.includes(p.id)} onChange={(e) => setDone(e.target.checked ? [...done, p.id] : done.filter((x) => x !== p.id))} /><span>{p.label}</span></label>
              {p.product && <em>{items[p.product] ? "In your bag" : "In our shop"}</em>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
