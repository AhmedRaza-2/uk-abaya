"use client";
import { useState, type FormEvent } from "react";
import { base, hex, pic, type Choice, type Option } from "@/lib/products";
import { groupsOf, isAdded, MAX_PHOTOS, type Item, type ItemSettings, type Photo, type Settings } from "@/lib/settings";
import { PhotoAdd } from "./PhotoAdd";

const code = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
const digits = (s: string) => s.replace(/\D/g, "").slice(0, 7);
const quick: [string, string, string][] = [["Abaya lengths", "Length", 'Help me choose, 52", 54", 56", 58", 60"'], ["Clothing sizes", "Size", "S, M, L, XL, XXL"], ["Shoe sizes", "Size", "36, 37, 38, 39, 40, 41, 42, 43, 44"]];
const photosOf = (p: Item, e?: ItemSettings): Photo[] => {
  if (e?.photos) return e.photos;
  const shots = Object.entries(p.shots ?? {}).map(([colour, image]) => ({ image, colour }));
  return p.image ? [{ image: p.image }, ...shots.filter((s) => s.image !== p.image)] : [];
};
type Row = { label: string; values: string };

/** One form for every product. `from` is the product being changed or copied. */
export function AdminProduct({ from, copy, settings, save, close, dirty }: { from: Item | null; copy?: boolean; settings: Settings; save: (s: Settings) => Promise<string | null>; close: () => void; dirty: () => void }) {
  const old = from && !copy ? from : null, e = from ? settings.items[from.id] : undefined;
  const [f, setF] = useState({ name: from ? (copy ? `${from.name} copy`.slice(0, 60) : from.name) : "", detail: from?.detail ?? "", about: from?.about ?? "", group: from?.group ?? "abayas", fresh: "", price: String(from?.price ?? ""), was: String(from?.was ?? "") });
  const [on, setOn] = useState({ stock: !e?.out, show: !e?.hidden, top: copy ? false : !!e?.top });
  const [photos, setPhotos] = useState<Photo[]>(() => (from ? photosOf(from, e) : []));
  const [colours, setColours] = useState<Choice[]>(() => from?.options?.find((o) => o.label === "Colour")?.values ?? []);
  const [rows, setRows] = useState<Row[]>(() => (from?.options ?? []).filter((o) => o.label !== "Colour").map((o) => ({ label: o.label, values: o.values.map((v) => v.name).join(", ") })));
  const [own, setOwn] = useState({ name: "", hex: "#7c6a72" });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [touched, setTouched] = useState(false);
  const touch = () => { setTouched(true); setErr(""); dirty(); };
  const put = (k: keyof typeof f) => (x: { target: { value: string } }) => { setF({ ...f, [k]: k === "price" || k === "was" ? digits(x.target.value) : x.target.value }); touch(); };
  const has = (n: string) => colours.some((c) => c.name === n);
  const flip = (c: Choice) => { setColours(has(c.name) ? colours.filter((x) => x.name !== c.name) : [...colours, c]); touch(); };
  const palette = [...Object.entries(hex).map(([name, h]) => ({ name, hex: h })), ...colours.filter((c) => !hex[c.name])];
  const movePhoto = (i: number, d: number) => { const n = [...photos]; [n[i], n[i + d]] = [n[i + d], n[i]]; setPhotos(n); touch(); };
  const row = (i: number, v: Partial<Row>) => { setRows(rows.map((r, k) => (k === i ? { ...r, ...v } : r))); touch(); };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const price = Number(f.price) || undefined, was = Number(f.was) || undefined, name = f.name.trim();
    const options: Option[] = [...(colours.length ? [{ label: "Colour", values: colours }] : []), ...rows.map((r) => ({ label: r.label.trim(), values: r.values.split(",").map((v) => ({ name: v.trim() })).filter((v) => v.name) })).filter((r) => r.label || r.values.length)];
    const wrong = !name ? ["p-name", "Enter a name for the product."] : !photos.length ? ["p-file", "Add at least one photo."] : f.group === "+" && !f.fresh.trim() ? ["p-fresh", "Enter a name for the new category."]
      : was && (!price || was <= price) ? ["p-was", "The old price must be higher than the price."] : options.some((o) => !o.label || !o.values.length) ? ["p-opts", "Each choice needs a name and at least one value, for example Size and S, M, L."]
      : new Set(options.map((o) => o.label)).size < options.length ? ["p-opts", "Two choices have the same name. Give each its own name."] : null;
    if (wrong) { setErr(wrong[1]); document.getElementById(wrong[0])?.focus(); return; }
    let group = f.group, groups = settings.groups;
    if (group === "+") {
      const label = f.fresh.trim(), have = groupsOf(settings).find((g) => g.label.toLowerCase() === label.toLowerCase());
      group = have?.id ?? `g-${code(6)}`;
      if (!have) groups = [...groups, { id: group, label }];
    }
    const pics = photos.map((p) => ({ image: p.image, ...(p.colour && has(p.colour) ? { colour: p.colour } : {}) }));
    const id = old?.id ?? `n-${code(8)}`, b = isAdded(id) ? undefined : base(id);
    // For a product from the code, keep only what differs from it.
    const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
    const item: ItemSettings = {
      price, was, out: !on.stock || undefined, hidden: !on.show || undefined, top: on.top || undefined, about: f.about.trim() || undefined,
      name: name === b?.name ? undefined : name, detail: f.detail.trim() === b?.detail ? undefined : f.detail.trim() || undefined, group: group === b?.group ? undefined : group,
      photos: b && same(pics, photosOf(b)) ? undefined : pics, options: b && same(options, b.options ?? []) ? undefined : options,
    };
    setBusy(true);
    const bad = await save({ ...settings, groups, items: { ...settings.items, [id]: item } });
    setBusy(false);
    if (bad) setErr(bad); else close();
  };
  const leave = () => { if (!touched || confirm("Leave without saving this product?")) close(); };
  const erase = async () => {
    if (!old || !confirm(`Delete ${old.name}? It leaves the website. Old orders still show it.`)) return;
    setBusy(true);
    const bad = await save({ ...settings, items: { ...settings.items, [old.id]: { ...settings.items[old.id], gone: true, top: undefined } } });
    setBusy(false);
    if (bad) setErr(bad); else close();
  };
  return (
    <form className="a-product" onSubmit={submit} noValidate>
      <button type="button" className="text-btn" onClick={leave}>Back to all products</button>
      <h1>{old ? "Change product" : "Add a product"}</h1>
      <div className="a-cols">
        <section aria-labelledby="ph-h">
          <h2 id="ph-h">Photos</h2>
          <p className="soft">The first photo is the main one. Up to {MAX_PHOTOS}.</p>
          <ul className="a-photos">
            {photos.map((p, i) => (
              <li key={p.image}><img src={pic(p.image, true)} alt={`Photo ${i + 1}`} width={120} height={150} />
                {!!colours.length && <label>Colour shown<select value={p.colour && has(p.colour) ? p.colour : ""} aria-label={`Colour in photo ${i + 1}`} onChange={(x) => { setPhotos(photos.map((y, k) => (k === i ? { image: y.image, ...(x.target.value ? { colour: x.target.value } : {}) } : y))); touch(); }}><option value="">Any</option>{colours.map((c) => <option key={c.name}>{c.name}</option>)}</select></label>}
                <div>{i > 0 && <button type="button" className="text-btn" aria-label={`Move photo ${i + 1} earlier`} onClick={() => movePhoto(i, -1)}>Move up</button>}<button type="button" className="text-btn" aria-label={`Remove photo ${i + 1}`} onClick={() => { setPhotos(photos.filter((_, k) => k !== i)); touch(); }}>Remove</button></div></li>
            ))}
          </ul>
          <PhotoAdd full={photos.length >= MAX_PHOTOS} done={(image) => { setPhotos((x) => [...x, { image }]); touch(); }} />
        </section>
        <div className="a-fields">
          <section className="bag-form" aria-label="Details">
            <label>Name<input id="p-name" value={f.name} maxLength={60} onChange={put("name")} /></label>
            <label>Short line under the name<input id="p-detail" value={f.detail} maxLength={90} placeholder="Soft nida with pearl cuffs" onChange={put("detail")} /></label>
            <label>Description (optional)<textarea id="p-about" rows={4} value={f.about} maxLength={900} placeholder="Fabric, fit, what is included and how to wash it" onChange={put("about")} /></label>
            <label>Category<select id="p-group" value={f.group} onChange={put("group")}>{groupsOf(settings).map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}<option value="+">New category</option></select></label>
            {f.group === "+" && <label>Name of the new category<input id="p-fresh" value={f.fresh} maxLength={30} placeholder="Eid collection" onChange={put("fresh")} /></label>}
            <div className="two"><label>Price, Rs<input id="p-price" inputMode="numeric" value={f.price} placeholder="Ask" onChange={put("price")} /></label><label>Old price, Rs (optional)<input id="p-was" inputMode="numeric" value={f.was} onChange={put("was")} /></label></div>
            <div className="ticks">{([["stock", "In stock"], ["show", "Show on website"], ["top", "Show first in the shop"]] as const).map(([k, l]) => <label key={k} className="check"><input id={`p-${k}`} type="checkbox" checked={on[k]} onChange={(x) => { setOn({ ...on, [k]: x.target.checked }); touch(); }} />{l}</label>)}</div>
          </section>
          <section aria-labelledby="co-h">
            <h2 id="co-h">Colours</h2>
            <p className="soft">{colours.length ? `Chosen: ${colours.map((c) => c.name).join(", ")}` : "Tap each colour you have. Leave empty if there is no choice."}</p>
            <div className="palette">{palette.map((c) => <button type="button" key={c.name} aria-pressed={has(c.name)} onClick={() => flip(c)}><i style={{ background: c.hex }} />{c.name}</button>)}</div>
            <div className="own"><label>Another colour<input id="p-cname" value={own.name} maxLength={40} placeholder="Peach" onChange={(x) => setOwn({ ...own, name: x.target.value })} /></label><label>Shade<input type="color" value={own.hex} onChange={(x) => setOwn({ ...own, hex: x.target.value })} /></label>
              <button type="button" className="btn btn-line" disabled={!own.name.trim() || has(own.name.trim())} onClick={() => { flip({ name: own.name.trim().replace(/\|/g, "/"), hex: own.hex }); setOwn({ ...own, name: "" }); }}>Add colour</button></div>
          </section>
          <section aria-labelledby="op-h" id="p-opts" tabIndex={-1}>
            <h2 id="op-h">Sizes and other choices</h2>
            <p className="soft">Put a comma between values.</p>
            {rows.map((r, i) => <div className="opt-row" key={i}><label>Name<input value={r.label} maxLength={24} aria-label={`Choice ${i + 1} name`} placeholder="Size" onChange={(x) => row(i, { label: x.target.value })} /></label><label>Values<input value={r.values} maxLength={600} aria-label={`Choice ${i + 1} values`} placeholder="S, M, L" onChange={(x) => row(i, { values: x.target.value })} /></label><button type="button" className="text-btn" aria-label={`Remove choice ${i + 1}`} onClick={() => { setRows(rows.filter((_, k) => k !== i)); touch(); }}>Remove</button></div>)}
            {rows.length < 4 && <div className="row">{quick.filter(([, l]) => !rows.some((r) => r.label === l)).map(([t, l, v]) => <button type="button" key={t} className="btn btn-line" onClick={() => { setRows([...rows, { label: l, values: v }]); touch(); }}>{t}</button>)}<button type="button" className="btn btn-line" onClick={() => { setRows([...rows, { label: "", values: "" }]); touch(); }}>Something else</button></div>}
          </section>
        </div>
      </div>
      <div className="save-bar">
        <p role="status" className={err ? "err" : ""}>{err}</p>
        {old && isAdded(old.id) && <button type="button" className="text-btn" disabled={busy} onClick={erase}>Delete product</button>}
        <button type="button" className="text-btn" disabled={busy} onClick={leave}>Cancel</button>
        <button className="btn btn-gold" disabled={busy}>{busy ? "Saving" : "Save product"}</button>
      </div>
    </form>
  );
}
