"use client";
import { useEffect, useRef, useState } from "react";
import { portable } from "@/lib/order";
import { carry, heights, lineKey, pic, shotFor } from "@/lib/products";
import { waLink } from "@/lib/shop";
import { useBag } from "./Bag";
import { Price, useCatalogue, type Item } from "./Catalogue";
import { Close, WhatsApp } from "./Icons";
import { showIn3D } from "./studio/show";

export function ProductView() {
  const { view, setView } = useBag(), { item } = useCatalogue();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (view && !d.open) d.showModal();
    if (!view && d.open) d.close();
  }, [view]);
  // A shared link such as /?p=abaya-royal opens that product.
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("p");
    if (!id) return;
    history.replaceState(null, "", location.pathname + location.hash);
    if (item(id)) setView({ id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const p = view && item(view.id);
  return (
    <dialog ref={ref} className="pv" aria-labelledby="pv-h" onClose={() => setView(null)} onClick={(e) => { if (e.target === e.currentTarget) setView(null); }}>
      {p && <Detail key={lineKey(p.id, view.picks)} p={p} start={view.picks ?? []} close={() => setView(null)} />}
    </dialog>
  );
}

function Detail({ p, start, close }: { p: Item; start: string[]; close: () => void }) {
  const { add, setOpen } = useBag();
  const [picks, setPicks] = useState(() => carry(p, start));
  const [n, setN] = useState(1);
  const [shown, setShown] = useState<string | null>(null), [copied, setCopied] = useState(false);
  const [added, setAdded] = useState(false);
  const pick = (i: number, v: string) => { setPicks((x) => x.map((o, k) => (k === i ? v : o))); setAdded(false); setShown(null); };
  const colourAt = p.options?.findIndex((o) => o.label === "Colour") ?? -1;
  const colour = picks[colourAt];
  const first = Object.entries(p.shots ?? {}).find(([, x]) => x === p.image)?.[0] ?? (colourAt >= 0 ? p.options![colourAt].values[0].name : "");
  const image = shown ?? shotFor(p, picks);
  const share = async () => {
    const url = `${location.origin}/?p=${p.id}`;
    if (navigator.share) { await navigator.share({ title: `${p.name}, UK Abaya`, url }).catch(() => {}); return; }
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { prompt("Copy this link", url); }
  };
  const other = !shown && colour && colour !== first && image === p.image;
  const said = (p.options ?? []).map((o, i) => `${o.label}: ${picks[i]}`).join(", ");
  return (
    <div className="pv-in">
      <button className="icon-btn pv-x" onClick={close} aria-label="Close"><Close /></button>
      <div className="pv-pic">
        <img key={image} src={pic(image)} alt={image === p.image ? p.alt : shown ? `${p.name}, another photo` : `${p.name} in ${colour.toLowerCase()}`} width={800} height={1000} />
        {other && <span className="tag">Shown in {first.toLowerCase()}</span>}
        {p.more && <div className="thumbs" role="group" aria-label="Photos">{p.more.map((m, k) => <button key={m} aria-label={`Photo ${k + 1}`} aria-pressed={m === image} onClick={() => setShown(m)}><img src={pic(m, true)} alt="" width={56} height={70} /></button>)}</div>}
      </div>
      <div className="pv-t">
        <div>
          <h2 id="pv-h">{p.name}</h2>
          <p className="soft">{p.detail && `${p.detail}. `}{p.photo === "model" ? "This is a drawing. Ask us for a photo of the piece in stock." : p.photo === "style" ? "This photo shows the style. Ask us for a picture of the piece in stock." : "Photographed in our shop."}</p>
          {p.about && <p className="about">{p.about}</p>}
          <p className="price">{p.price ? <Price p={p} /> : "Price confirmed on WhatsApp"}</p>
        </div>
        {p.options?.map((o, i) => (
          <fieldset key={o.label} className={o.values[0].hex ? "opts tint" : "opts"}>
            <legend>{o.label}{o.values[0].hex && <span>{picks[i]}</span>}</legend>
            <div>
              {o.values.map((v) => (
                <label key={v.name} title={v.name} className={picks[i] === v.name ? "on" : ""}>
                  <input type="radio" name={`o-${o.label}`} checked={picks[i] === v.name} onChange={() => pick(i, v.name)} />
                  {v.hex ? <><i style={{ background: v.hex }} /><span className="sr">{v.name}</span></> : v.name}
                </label>
              ))}
            </div>
            {o.label === "Length" && (
              <label className="height">Not sure? Choose your height
                <select id="f-height" value="" onChange={(e) => e.target.value && pick(i, e.target.value)}>
                  <option value="">Your height</option>
                  {heights.map(([h, l]) => <option key={h} value={l}>{h}: try {l}</option>)}
                </select>
              </label>
            )}
          </fieldset>
        ))}
        <div className="pv-buy">
          {!p.out && <div className="stepper small" role="group" aria-label="Quantity">
            <button onClick={() => setN(Math.max(1, n - 1))} disabled={n === 1} aria-label="One less">−</button><span>{n}</span><button onClick={() => setN(Math.min(99, n + 1))} aria-label="One more">+</button>
          </div>}
          {p.out ? <button className="btn btn-solid" disabled>Out of stock</button> : added
            ? <button className="btn btn-gold" onClick={() => { close(); setOpen(true); }}>Added. Review bag</button>
            : <button className="btn btn-solid" onClick={() => { add(lineKey(p.id, picks), n); setAdded(true); }}>Add to bag</button>}
        </div>
        <div className="pv-more">
          {p.model && <button className="text-btn" onClick={() => { close(); showIn3D(p.model!, picks); }}>See it in 3D</button>}
          <a className="text-btn" href={waLink(`Assalam o alaikum UK Abaya, I would like to ask about: ${p.name}${said ? ` (${said})` : ""}. Can you send a photo and the price?`)} target="_blank" rel="noopener noreferrer"><WhatsApp />Ask for photo and price</a>
          {!portable && <button className="text-btn" onClick={share}>{copied ? "Link copied" : "Share"}</button>}
        </div>
      </div>
    </div>
  );
}
