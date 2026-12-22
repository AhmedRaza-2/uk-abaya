"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { defaults, find, type Model3D } from "@/lib/products";
import { useBag } from "./Bag";
import { useCatalogue } from "./Catalogue";
import { Minus, Plus, Turn } from "./Icons";
import type { Stage } from "./studio/scene";
import { SHOW, type ShowDetail } from "./studio/show";

type Item = { model: Model3D; id: string; tab: string; note: string; look?: string; alt?: string };
const sets: { name: string; items: Item[] }[] = [
  { name: "Women", items: [
    { model: "abaya", id: "abaya-plain", tab: "Abaya", look: "abaya-gold", alt: find("abaya-gold")!.alt, note: "Our plain abaya in every colour from the rail. Try it with gold cuffs, and see how it falls at the back." },
    { model: "open", id: "abaya-open-gold", tab: "Open front", note: "Worn open over a long dress, with a border down both sides." },
    { model: "batwing", id: "abaya-butterfly", tab: "Butterfly", note: "Wide through the arm and narrow at the wrist, so the shape stays loose." },
    { model: "burqa", id: "burqa-full", tab: "Burqa", note: "Khimar, skirt and niqab. Turn it to see how much it covers from the side." },
  ] },
  { name: "Men", items: [
    { model: "thobe", id: "thobe-collar", tab: "Thobe", note: "A straight cut jubba with a banded collar and a full length hem." },
    { model: "ihram", id: "ihram-set", tab: "Ihram", note: "Two white pieces: one wrapped at the waist, one over the shoulders. Neither is stitched." },
    { model: "cap", id: "cap", tab: "Prayer cap", note: "Close fitting, with a stitched gold band. Zoom in to see it." },
  ] },
  { name: "Umrah and prayer", items: [
    { model: "tasbih", id: "tasbih", tab: "Tasbih", note: "33 beads, with a divider after every 11 and a tassel at the end." },
    { model: "janamaz", id: "janamaz", tab: "Janamaz", look: "look-janamaz", alt: "Woman praying on a woven janamaz at home", note: "A patterned prayer mat, shown hanging so you can see the whole design." },
  ] },
];
const items = sets.flatMap((x) => x.items);
const LOOK = ["Colour", "Cuffs", "Border"];
const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const noop = () => () => {};

export function Studio() {
  const { setView } = useBag(), { can } = useCatalogue();
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null);
  const [at, setAt] = useState<Model3D>("abaya");
  const [picks, setPicks] = useState<Record<string, string[]>>(() => ({ ...Object.fromEntries(items.map((i) => [i.model, defaults(find(i.id)!)])), abaya: ["Aubergine", "Gold trim", defaults(find("abaya-plain")!)[2]], janamaz: ["Aubergine"] }));
  const [state, setState] = useState<"wait" | "ready" | "off">("wait");
  const [near, setNear] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const reduced = useSyncExternalStore(noop, quiet, () => false);

  const item = items.find((i) => i.model === at)!, p = find(item.id)!, mine = picks[at];
  const visual = (p.options ?? []).map((o, i) => ({ o, i })).filter(({ o }) => LOOK.includes(o.label));
  const colour = p.options?.find((o) => o.label === "Colour")?.values.find((v) => v.name === mine[0]);
  const gold = mine.includes("Gold trim");
  const name = colour?.name ?? "", hex = colour?.hex ?? "#ffffff";

  // Start loading when the section is on screen, and stop drawing when it leaves.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.12 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  const started = near || state !== "wait";
  useEffect(() => {
    if (!started) return;
    let gone = false, s: Stage | null = null;
    import("./studio/scene").then((m) => {
      if (gone) return;
      s = stage.current = m.createStage(canvas.current!, quiet());
      setState("ready");
    }).catch(() => { if (!gone) setState("off"); });
    return () => { gone = true; s?.dispose(); stage.current = null; };
  }, [started]);
  useEffect(() => { stage.current?.run(near && state === "ready"); }, [near, state]);
  useEffect(() => {
    if (state !== "ready") return;
    let gone = false;
    stage.current?.show({ model: at, colour: name, hex, gold }).then(() => { if (!gone) box.current?.setAttribute("data-shown", at); }).catch(() => { if (!gone) setState("off"); });
    return () => { gone = true; };
  }, [state, at, name, hex, gold]);
  useEffect(() => { stage.current?.zoom(zoomed); }, [zoomed, state]);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<ShowDetail>).detail; const own = find(items.find((i) => i.model === d.model)!.id)!;
      // Several products share a model, so carry over only the choices this one also offers.
      setAt(d.model); setPicks((x) => ({ ...x, [d.model]: defaults(own).map((v, k) => own.options![k].values.find((o) => d.picks.includes(o.name))?.name ?? v) })); };
    window.addEventListener(SHOW, on);
    return () => window.removeEventListener(SHOW, on);
  }, []);

  return (
    <section className="studio" id="studio" aria-labelledby="studio-h">
      <div className="wrap studio-in">
        <div className="stage" ref={box} data-state={state}>
          <img className="look" key={at} src={`/img/${item.look ?? p.image}.webp`} alt={item.alt ?? p.alt} width={800} height={1000} loading="lazy" decoding="async" />
          <div className="spin">
          <canvas ref={canvas} aria-hidden="true" />
          {state === "wait" && near && <p className="stage-msg" role="status">Loading 3D view</p>}
          {state === "off" && <p className="stage-msg">This browser cannot show the 3D view. The shop below has photos of every item.</p>}
          {state === "ready" && (
            <div className="stage-ctl" role="group" aria-label="Turn and zoom">
              <button onClick={() => stage.current?.turn(-1)} aria-label="Turn left"><Turn /></button>
              <span>Drag to turn</span>
              <button className="flip" onClick={() => stage.current?.turn(1)} aria-label="Turn right"><Turn /></button>
              <button onClick={() => setZoomed(!zoomed)} aria-label={zoomed ? "Zoom out" : "Zoom in"}>{zoomed ? <Minus /> : <Plus />}</button>
            </div>
          )}
          </div>
        </div>
        <div className="studio-t">
          <h2 id="studio-h">Turn it around before you choose</h2>
          <div className="who" role="group" aria-label="Collection">
            {sets.map((x) => { const on = x.items.includes(item); return <button key={x.name} aria-pressed={on} onClick={() => { if (!on) setAt(x.items[0].model); }}>{x.name}</button>; })}
          </div>
          <div className="seg" role="group" aria-label="Item to view in 3D">
            {sets.find((x) => x.items.includes(item))!.items.map((i) => <button key={i.model} aria-pressed={i.model === at} className={i.model === at ? "on" : ""} onClick={() => setAt(i.model)}>{i.tab}</button>)}
          </div>
          <p>{item.note}</p>
          {visual.map(({ o, i }) => (
            <fieldset key={at + o.label} className={o.values[0].hex ? "opts tint" : "opts"}>
              <legend>{o.label}{o.values[0].hex && <span>{mine[i]}</span>}</legend>
              <div>
                {o.values.map((v) => (
                  <label key={v.name} title={v.name} className={mine[i] === v.name ? "on" : ""}>
                    <input type="radio" name={`s-${at}-${o.label}`} checked={mine[i] === v.name} onChange={() => setPicks((x) => ({ ...x, [at]: mine.map((m, k) => (k === i ? v.name : m)) }))} />
                    {v.hex ? <><i style={{ background: v.hex }} /><span className="sr">{v.name}</span></> : v.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button className="btn btn-gold" disabled={!can(p.id)} onClick={() => setView({ id: p.id, picks: mine })}>{!can(p.id) ? "Out of stock" : p.options?.some((o) => o.label === "Length") ? "Choose length and add" : "Choose this one"}</button>
          <p className="fine">{reduced ? "Use the buttons under the picture to turn it. " : ""}The photo shows how the style is worn, and the 3D view shows cut and colour. We send photos of the real piece before you pay.</p>
        </div>
      </div>
    </section>
  );
}
