"use client";
import { useState } from "react";
import { railColours } from "@/lib/products";
import { useBag } from "./Bag";
import { useCatalogue } from "./Catalogue";

export function Rail() {
  const { setView } = useBag(), ok = useCatalogue().can("abaya-plain");
  const [i, setI] = useState(0);
  const c = railColours[i];
  return (
    <section className="rail" aria-labelledby="rail-h">
      <div className="rail-photo">
        <img src="/img/rail.webp" srcSet="/img/rail-sm.webp 760w, /img/rail.webp 1400w" sizes="(max-width: 860px) 100vw, 55vw" alt="Abayas in many colours hanging in the UK Abaya shop, with printed scarves behind" loading="lazy" decoding="async" width={1400} height={1704} />
        {railColours.map((r, k) => (
          <button key={r.id} className="dot" style={{ left: `${r.x}%`, top: `${r.y}%` }} aria-label={`${r.name} abaya`} aria-pressed={k === i} onClick={() => setI(k)} />
        ))}
      </div>
      <div className="rail-t">
        <h2 id="rail-h">Pick a colour straight off our rail</h2>
        <p>This is our own rail in G-9 Markaz. Tap an abaya in the photo to choose its colour.</p>
        <div className="picked" aria-live="polite">
          <span className="swatch" style={{ background: c.hex }} />
          <div><strong>{c.name}</strong><span>Plain abaya with gathered cuffs</span></div>
        </div>
        <div className="swatches" role="group" aria-label="Abaya colours">
          {railColours.map((r, k) => <button key={r.id} style={{ background: r.hex }} aria-label={r.name} title={r.name} aria-pressed={k === i} onClick={() => setI(k)} />)}
        </div>
        <button className="btn btn-solid" disabled={!ok} onClick={() => setView({ id: "abaya-plain", picks: [c.name] })}>{ok ? "Choose this colour" : "Out of stock"}</button>
        <p className="fine">Next you pick a length, or ask us to suggest one from your height.</p>
      </div>
    </section>
  );
}
