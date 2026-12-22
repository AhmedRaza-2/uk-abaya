"use client";
import { useState } from "react";
import { call } from "@/lib/call";
import { portable } from "@/lib/order";
import { pic, type Group } from "@/lib/products";
import { cleanCode, groupsOf, itemsOf, socialLink, socialOf, today, type App, type Code, type Item, type ItemSettings, type Settings } from "@/lib/settings";
import type { Save } from "./AdminGate";
import { AdminProduct } from "./AdminProduct";
import { Plus, Search } from "./Icons";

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
    reset: (s: Settings, m: string) => { setDraft(s); setOn(false); setMsg(m); setBad(false); },
    bar: { on, busy, msg, bad, undo: () => { setDraft(start); setOn(false); setMsg(""); setBad(false); dirty(false); } },
  };
}

export function AdminItems(p: Props) {
  const { draft, edit, submit, setMsg, bar, reset } = useDraft(p);
  const [q, setQ] = useState(""), [g, setG] = useState<Group | "all" | "none">("all");
  const [open, setOpen] = useState<{ from: Item | null; copy?: boolean } | null>(null), [n, setN] = useState(40);
  const every = itemsOf(draft).filter((x) => !x.gone), groups = groupsOf(draft).filter((x) => every.some((y) => y.group === x.id));
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  // Uses the saved prices, so a row does not vanish while its price is being typed.
  const list = every.filter((x) => (g === "all" || (g === "none" ? !p.start.items[x.id]?.price : x.group === g)) && words.every((w) => `${x.name} ${x.detail}`.toLowerCase().includes(w)));
  const put = (id: string, v: ItemSettings) => edit({ ...draft, items: { ...draft.items, [id]: { ...draft.items[id], ...v } } });
  const wrong = every.find((x) => { const i = draft.items[x.id]; return i?.was && (!i.price || i.was <= i.price); });
  if (open) return <AdminProduct from={open.from} copy={open.copy} settings={draft} dirty={() => p.dirty(true)} close={() => { p.dirty(bar.on); setOpen(null); scrollTo(0, 0); }} save={async (s) => { const e = await p.save(s); if (!e) reset(s, "Saved. The website now shows this."); return e; }} />;
  const go = (from: Item | null, copy?: boolean) => { if (wrong) { setMsg(`${wrong.name}: the old price must be higher than the price.`); return; } setOpen({ from, copy }); scrollTo(0, 0); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (wrong) setMsg(`${wrong.name}: the old price must be higher than the price.`); else void submit(); }}>
      <div className="a-head"><h1>Products</h1><button type="button" className="btn btn-solid" onClick={() => go(null)}><Plus />Add a product</button></div>
      <dl className="stats"><div><dt>With a price</dt><dd>{every.filter((x) => x.price).length} of {every.length}</dd></div><div><dt>Out of stock</dt><dd>{every.filter((x) => x.out).length}</dd></div><div><dt>Hidden</dt><dd>{every.filter((x) => x.hidden).length}</dd></div></dl>
      <div className="find"><Search /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} /></div>
      <div className="filters" role="group" aria-label="Filter products">{[{ id: "all", label: "Everything" }, ...groups, { id: "none", label: "No price yet" }].map((x) => <button type="button" key={x.id} aria-pressed={g === x.id} onClick={() => { setG(x.id); setN(40); }}>{x.label}</button>)}</div>
      <ul className="a-list">
        {list.slice(0, n).map((x) => {
          const i = draft.items[x.id] ?? {};
          return (
            <li key={x.id} className={i.hidden ? "off" : ""} data-id={x.id}>
              <img src={pic(x.image, true)} alt="" width={56} height={70} loading="lazy" />
              <div className="a-name"><strong>{x.name}</strong><span>{x.detail}</span><div><button type="button" className="text-btn" aria-label={`Edit ${x.name}`} onClick={() => go(x)}>Edit</button><button type="button" className="text-btn" aria-label={`Copy ${x.name}`} onClick={() => go(x, true)}>Copy</button></div></div>
              <label className="price-in">Price, Rs<input inputMode="numeric" value={i.price ?? ""} placeholder="Ask" aria-label={`Price for ${x.name}`} onChange={(e) => put(x.id, { price: digits(e.target.value) })} /></label>
              <label className="price-in">Old price, Rs<input inputMode="numeric" value={i.was ?? ""} aria-label={`Old price for ${x.name}`} onChange={(e) => put(x.id, { was: digits(e.target.value) })} /></label>
              <label className="check"><input type="checkbox" checked={!i.out} aria-label={`${x.name} in stock`} onChange={(e) => put(x.id, { out: !e.target.checked })} />In stock</label>
              <label className="check"><input type="checkbox" checked={!i.hidden} aria-label={`Show ${x.name} on website`} onChange={(e) => put(x.id, { hidden: !e.target.checked })} />Show</label>
            </li>
          );
        })}
        {!list.length && <li className="none soft">{g === "none" && !words.length ? "Every product has a price." : "No products match."}</li>}
      </ul>
      {list.length > n && <button type="button" className="btn btn-line" onClick={() => setN(n + 40)}>Show more ({list.length - n} left)</button>}
      <p className="fine">Leave a price empty and the website says it is confirmed on WhatsApp. An old price is shown crossed out beside the new one.</p>
      <SaveBar {...bar} />
    </form>
  );
}

export function AdminCodes(p: Props) {
  const { draft, edit, submit, setMsg, bar } = useDraft(p);
  const set = (k: number, v: Partial<Code>) => edit({ ...draft, codes: draft.codes.map((c, i) => (i === k ? { ...c, ...v } : c)) });
  const send = () => {
    const c = draft.codes, bad = c.find((x) => x.code.length < 3 || !x.value || (x.kind === "percent" && x.value > 90));
    if (bad) { setMsg(bad.code.length < 3 ? "Each code needs at least 3 letters or numbers." : `${bad.code}: enter how much to take off${bad.kind === "percent" ? ", up to 90 percent" : ""}.`); return; }
    if (new Set(c.map((x) => x.code)).size < c.length) { setMsg("Two codes are the same. Change one of them."); return; }
    void submit();
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(); }} noValidate>
      <div className="a-head"><h1>Discount codes</h1><button type="button" className="btn btn-solid" onClick={() => edit({ ...draft, codes: [{ code: "", kind: "percent", value: 10, on: true }, ...draft.codes] })}><Plus />Add a code</button></div>
      {!draft.codes.length && <p className="soft">No codes yet. Add one such as EID10, share it with customers, and they type it in the bag.</p>}
      <ul className="codes">
        {draft.codes.map((c, k) => (
          <li key={k} className="bag-form">
            <label>Code<input value={c.code} aria-label={`Code ${k + 1}`} placeholder="EID10" autoCapitalize="characters" onChange={(e) => set(k, { code: cleanCode(e.target.value) })} /></label>
            <label>Takes off<span className="pair"><input inputMode="numeric" value={c.value || ""} aria-label={`Amount for code ${k + 1}`} onChange={(e) => set(k, { value: digits(e.target.value) ?? 0 })} /><select value={c.kind} aria-label={`Type for code ${k + 1}`} onChange={(e) => set(k, { kind: e.target.value as Code["kind"] })}><option value="percent">percent</option><option value="rupees">rupees</option></select></span></label>
            <label>Smallest order, Rs (optional)<input inputMode="numeric" value={c.min ?? ""} aria-label={`Smallest order for code ${k + 1}`} onChange={(e) => set(k, { min: digits(e.target.value) })} /></label>
            <label>Last day (optional)<input type="date" value={c.until ?? ""} aria-label={`Last day for code ${k + 1}`} onChange={(e) => set(k, { until: e.target.value || undefined })} /></label>
            <div className="code-end"><label className="check"><input type="checkbox" checked={c.on} aria-label={`Code ${k + 1} works`} onChange={(e) => set(k, { on: e.target.checked })} />{c.on && c.until && c.until < today() ? "Ended" : "Works"}</label><button type="button" className="text-btn" aria-label={`Remove code ${k + 1}`} onClick={() => edit({ ...draft, codes: draft.codes.filter((_, i) => i !== k) })}>Remove</button></div>
          </li>
        ))}
      </ul>
      <p className="fine">The discount is taken from the items, not from delivery. You see it on the order and can change it before you confirm.</p>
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
  return (<>
    <form className="a-shop" onSubmit={(e) => { e.preventDefault(); send(); }} noValidate>
      <h1>Shop details</h1>
      <div className="bag-form">
        <label>Message at the top of the website<input id="a-notice" value={draft.notice} maxLength={140} placeholder="Closed on Eid day. Open again at 10 AM on Monday." onChange={(e) => edit({ ...draft, notice: e.target.value })} /></label>
        <label>Main heading on the home page<input id="a-title" value={draft.title} maxLength={70} placeholder="Everything for your Umrah, from one shop" onChange={(e) => edit({ ...draft, title: e.target.value })} /></label>
        <label>Text under the heading<textarea id="a-intro" rows={2} value={draft.intro} maxLength={200} placeholder="Abayas, burqas, thobes, ihram and all the small things, from our shop in G-9 Markaz, Islamabad." onChange={(e) => edit({ ...draft, intro: e.target.value })} /></label>
        <div className="two"><label>Usual delivery charge, Rs<input id="a-delivery" inputMode="numeric" value={draft.delivery || ""} onChange={(e) => edit({ ...draft, delivery: digits(e.target.value) ?? 0 })} /></label>
          <label>Free delivery from, Rs<input id="a-free" inputMode="numeric" value={draft.freeOver || ""} onChange={(e) => edit({ ...draft, freeOver: digits(e.target.value) ?? 0 })} /></label></div>
        <label>How customers pay<textarea id="a-pay" rows={3} value={draft.pay} maxLength={300} placeholder="Easypaisa or bank account details, or cash on delivery" onChange={(e) => edit({ ...draft, pay: e.target.value })} /></label>
        {links.map((l, k) => (
          <fieldset key={l.app} className="a-social"><legend>{l.app}</legend>
            <label>Name shown<input value={l.handle} maxLength={40} aria-label={`${l.app} name`} onChange={(e) => set(k, { handle: e.target.value })} /></label>
            <label>Link<input type="url" value={l.href} maxLength={200} aria-label={`${l.app} link`} onChange={(e) => set(k, { href: e.target.value })} /></label>
          </fieldset>
        ))}
      </div>
      <p className="fine">Leave a box empty to use the text shown in grey, or no message at the top. Payment details are filled in for you when you confirm an order. Visitors do not see them before that.</p>
      <SaveBar {...bar} undo={undo} />
    </form>
    {!portable && <Password />}
  </>);
}
function Password() {
  const [old, setOld] = useState(""), [next, setNext] = useState(""), [msg, setMsg] = useState(""), [bad, setBad] = useState(false), [busy, setBusy] = useState(false);
  const go = async () => {
    if (next.length < 10) { setBad(true); setMsg("Use at least 10 characters for the new password."); return; }
    setBusy(true);
    const r = await call("admin/session", "PUT", { old, next });
    setBusy(false); setBad(!r.ok); setMsg(r.ok ? "Password changed. Other phones and computers have been logged out." : r.data.error ?? "Not changed. Try again in a minute.");
    if (r.ok) { setOld(""); setNext(""); }
  };
  return (
    <form className="a-shop a-pass" onSubmit={(e) => { e.preventDefault(); void go(); }} noValidate>
      <h2>Change the password</h2>
      <div className="bag-form">
        <input className="sr" type="text" autoComplete="username" defaultValue="ukabaya" tabIndex={-1} aria-hidden="true" readOnly />
        <label>Current password<input id="w-old" type="password" value={old} autoComplete="current-password" onChange={(e) => setOld(e.target.value)} /></label>
        <label>New password<input id="w-new" type="password" value={next} autoComplete="new-password" onChange={(e) => setNext(e.target.value)} /></label>
      </div>
      <p role="status" className={bad ? "err" : ""}>{msg}</p>
      <button className="btn btn-line" disabled={busy || !old || !next}>{busy ? "Changing" : "Change password"}</button>
    </form>
  );
}
