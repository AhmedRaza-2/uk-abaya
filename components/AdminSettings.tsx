"use client";
import { useState } from "react";
import { groups, products, type Group } from "@/lib/products";
import { socialLink, socialOf, type App, type ItemSettings, type Settings } from "@/lib/settings";
import type { Save } from "./AdminGate";
import { Search } from "./Icons";

type Props = { start: Settings; save: Save; dirty: (v: boolean) => void };
const digits = (s: string) => Number(s.replace(/\D/g, "").slice(0, 7)) || undefined;

function SaveBar({ on, busy, msg, bad, undo }: { on: boolean; busy: boolean; msg: string; bad: boolean; undo: () => void }) {
  return (
    <div className="save-bar">
      <p role="status" className={bad ? "err" : ""}>{msg || (on ? "Changes not saved yet" : "")}</p>
      <button type="button" className="text-btn" disabled={!on || busy} onClick={undo}>Undo changes</button>
      <button className="btn btn-gold" disabled={!on || busy}>{busy ? "Saving" : "Save changes"}</button>
    </div>
  );
}
function useDraft({ start, save, dirty }: Props) {
  const [draft, setDraft] = useState(start), [on, setOn] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [bad, setBad] = useState(false);
  return {
    draft, setMsg: (m: string) => { setMsg(m); setBad(true); },
    edit: (s: Settings) => { setDraft(s); setOn(true); setMsg(""); setBad(false); dirty(true); },
    submit: async (s = draft) => { setBusy(true); const e = await save(s); setBusy(false); setBad(!!e); setMsg(e ?? "Saved. The website now shows this."); if (!e) setOn(false); },
    bar: { on, busy, msg, bad, undo: () => { setDraft(start); setOn(false); setMsg(""); setBad(false); dirty(false); } },
  };
}

export function AdminItems(p: Props) {
  const { draft, edit, submit, setMsg, bar } = useDraft(p);
  const [q, setQ] = useState(""), [g, setG] = useState<Group | "all" | "none">("all");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  // Uses the saved prices, so a row does not vanish while its price is being typed.
  const list = products.filter((x) => (g === "all" || (g === "none" ? !p.start.items[x.id]?.price : x.group === g)) && words.every((w) => `${x.name} ${x.detail}`.toLowerCase().includes(w)));
  const put = (id: string, v: ItemSettings) => edit({ ...draft, items: { ...draft.items, [id]: { ...draft.items[id], ...v } } });
  const all = products.map((x) => draft.items[x.id] ?? {});
  const wrong = products.find((x) => { const i = draft.items[x.id]; return i?.was && (!i.price || i.was <= i.price); });
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (wrong) setMsg(`${wrong.name}: the old price must be higher than the price.`); else void submit(); }}>
      <h1>Products and prices</h1>
      <dl className="stats"><div><dt>With a price</dt><dd>{all.filter((i) => i.price).length} of {products.length}</dd></div><div><dt>Out of stock</dt><dd>{all.filter((i) => i.out).length}</dd></div><div><dt>Hidden</dt><dd>{all.filter((i) => i.hidden).length}</dd></div></dl>
      <div className="find"><Search /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} /></div>
      <div className="filters" role="group" aria-label="Filter products">{[...groups, { id: "none" as const, label: "No price yet" }].map((x) => <button type="button" key={x.id} aria-pressed={g === x.id} onClick={() => setG(x.id)}>{x.label}</button>)}</div>
      <ul className="a-list">
        {list.map((x) => {
          const i = draft.items[x.id] ?? {};
          return (
            <li key={x.id} className={i.hidden ? "off" : ""} data-id={x.id}>
              <img src={`/img/${x.image}-s.webp`} alt="" width={56} height={70} loading="lazy" />
              <div className="a-name"><strong>{x.name}</strong><span>{x.detail}</span></div>
              <label className="price-in">Price, Rs<input inputMode="numeric" value={i.price ?? ""} placeholder="Ask" aria-label={`Price for ${x.name}`} onChange={(e) => put(x.id, { price: digits(e.target.value) })} /></label>
              <label className="price-in">Old price, Rs<input inputMode="numeric" value={i.was ?? ""} aria-label={`Old price for ${x.name}`} onChange={(e) => put(x.id, { was: digits(e.target.value) })} /></label>
              <label className="check"><input type="checkbox" checked={!i.out} aria-label={`${x.name} in stock`} onChange={(e) => put(x.id, { out: !e.target.checked })} />In stock</label>
              <label className="check"><input type="checkbox" checked={!i.hidden} aria-label={`Show ${x.name} on website`} onChange={(e) => put(x.id, { hidden: !e.target.checked })} />Show</label>
            </li>
          );
        })}
        {!list.length && <li className="none soft">{g === "none" && !words.length ? "Every product has a price." : "No products match."}</li>}
      </ul>
      <p className="fine">Leave a price empty and the website says it is confirmed on WhatsApp. An old price is shown crossed out beside the new one.</p>
      <SaveBar {...bar} />
    </form>
  );
}

export function AdminShop(p: Props) {
  const { draft, edit, submit, setMsg, bar } = useDraft(p);
  const [links, setLinks] = useState(() => socialOf(p.start).map(({ app, handle, href }) => ({ app: app as App, handle: handle as string, href: href as string })));
  const undo = () => { setLinks(socialOf(p.start).map(({ app, handle, href }) => ({ app, handle, href }))); bar.undo(); };
  const set = (k: number, v: { handle?: string; href?: string }) => { setLinks(links.map((l, i) => (i === k ? { ...l, ...v } : l))); edit(draft); };
  const send = () => {
    const wrong = links.find((l) => !l.handle.trim() || !socialLink(l.app, l.href));
    if (wrong) { setMsg(`${wrong.app}: enter a name and the full link, starting with https.`); return; }
    void submit({ ...draft, social: Object.fromEntries(links.map((l) => [l.app, { handle: l.handle.trim(), href: l.href.trim() }])) });
  };
  return (
    <form className="a-shop" onSubmit={(e) => { e.preventDefault(); send(); }} noValidate>
      <h1>Shop details</h1>
      <div className="bag-form">
        <label>Message at the top of the website<input id="a-notice" value={draft.notice} maxLength={140} placeholder="Closed on Eid day. Open again at 10 AM on Monday." onChange={(e) => edit({ ...draft, notice: e.target.value })} /></label>
        <label>Usual delivery charge, Rs<input id="a-delivery" inputMode="numeric" value={draft.delivery || ""} onChange={(e) => edit({ ...draft, delivery: digits(e.target.value) ?? 0 })} /></label>
        {links.map((l, k) => (
          <fieldset key={l.app} className="a-social"><legend>{l.app}</legend>
            <label>Name shown<input value={l.handle} maxLength={40} aria-label={`${l.app} name`} onChange={(e) => set(k, { handle: e.target.value })} /></label>
            <label>Link<input type="url" value={l.href} maxLength={200} aria-label={`${l.app} link`} onChange={(e) => set(k, { href: e.target.value })} /></label>
          </fieldset>
        ))}
      </div>
      <p className="fine">Leave the message empty to hide it. The delivery charge is filled in for you when you confirm an order.</p>
      <SaveBar {...bar} undo={undo} />
    </form>
  );
}
