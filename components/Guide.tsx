"use client";
import { LazyMotion, domAnimation, m, useInView, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { steps, talbiyah } from "@/lib/guide";
import { lookup } from "@/lib/products";
import type { JourneyStep } from "./journey/scene";
import { useBag } from "./Bag";
import { useCatalogue } from "./Catalogue";
import { Check, Plus } from "./Icons";
import { Journey } from "./Journey";

const gold = "var(--gold)";
const n2 = (v: number) => Number(v.toFixed(2));

/** Seven anticlockwise rounds as one inward spiral, starting at the Black Stone corner. */
const spiral = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 420; i++) {
    const t = i / 420, a = Math.PI / 4 - t * 7 * 2 * Math.PI, r = 172 - t * 96;
    pts.push(`${n2(200 + r * Math.cos(a))} ${n2(200 + r * Math.sin(a))}`);
  }
  return "M" + pts.join("L");
})();
const walks = Array.from({ length: 7 }, (_, i) => {
  const y = 98 + i * 34, a = i % 2 ? 318 : 82, b = i % 2 ? 82 : 318;
  return { d: `M${a} ${y}L${b} ${y}`, y, a };
});

function Kaaba({ s = 58 }: { s?: number }) {
  return (
    <g transform="rotate(45 200 200)">
      <rect x={200 - s / 2} y={200 - s / 2} width={s} height={s} fill="var(--marble)" />
      <rect x={200 - s / 2 + 6} y={200 - s / 2 + 6} width={s - 12} height={s - 12} fill="none" stroke={gold} strokeWidth={3} />
    </g>
  );
}

function Diagram({ id, play }: { id: string; play: boolean }) {
  const still = useReducedMotion();
  const draw = (duration: number, delay = 0) =>
    still
      ? { initial: false as const, animate: { pathLength: 1 } }
      : { initial: { pathLength: 0 }, animate: { pathLength: play ? 1 : 0 }, transition: { duration, delay, ease: "easeInOut" as const } };
  return (
    <svg viewBox="0 0 400 400" className="diagram" role="img" aria-label={steps.find((s) => s.id === id)!.caption}>
      {id === "ihram" && (
        <>
          <circle cx={200} cy={200} r={128} fill="none" stroke={gold} strokeWidth={2.5} strokeDasharray="3 9" strokeLinecap="round" />
          <Kaaba s={34} />
          <m.path d="M392 58C330 76 268 122 214 180" fill="none" stroke="var(--marble)" strokeWidth={3} strokeLinecap="round" {...draw(2.2)} />
          <circle cx={292} cy={111} r={9} fill={gold} />
          <text x={310} y={130}>Miqat</text>
          <text x={200} y={252} textAnchor="middle">Makkah</text>
        </>
      )}
      {id === "tawaf" && (
        <>
          <m.path d={spiral} fill="none" stroke={gold} strokeWidth={3.5} strokeLinecap="round" {...draw(5)} />
          <Kaaba />
          <circle cx={200} cy={241} r={5.500} fill={gold} />
          <circle cx={321.6} cy={321.6} r={8} fill="var(--marble)" />
          <text x={390} y={352} textAnchor="end">Start</text>
        </>
      )}
      {id === "sai" && (
        <>
          <rect x={22} y={70} width={38} height={260} rx={19} fill="var(--marble)" />
          <rect x={340} y={70} width={38} height={260} rx={19} fill="var(--marble)" />
          {walks.map((w, i) => (
            <g key={i}>
              <m.path d={w.d} stroke={gold} strokeWidth={3.500} strokeLinecap="round" {...draw(0.55, i * 0.5)} />
              <circle cx={w.a} cy={w.y} r={5.500} fill={gold} />
            </g>
          ))}
          <text x={41} y={362} textAnchor="middle">Safa</text>
          <text x={359} y={362} textAnchor="middle">Marwah</text>
        </>
      )}
      {id === "halq" && (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <m.circle key={i} cx={200} cy={200} r={74 + i * 16} fill="none" stroke={gold} strokeWidth={3} {...draw(0.9, i * 0.12)} />
          ))}
          <circle cx={200} cy={200} r={50} fill="var(--marble)" />
          <m.path d="M178 201L194 217L224 184" fill="none" stroke="var(--aub)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" {...draw(0.5, 0.9)} />
        </>
      )}
    </svg>
  );
}

export function Guide() {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const { items, add } = useBag(), { can } = useCatalogue();
  const s = steps[i];
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const k = (i + d + steps.length) % steps.length;
    setI(k);
    tabs.current[k]?.focus();
  };
  return (
    <section id="guide" className="guide" aria-labelledby="guide-h">
      <LazyMotion features={domAnimation} strict>
        <div className="wrap">
          <h2 id="guide-h">Umrah in four steps</h2>
          <div className="guide-tabs" role="tablist" aria-label="Steps of Umrah" onKeyDown={onKey}>
            {steps.map((x, k) => (
              <button key={x.id} ref={(el) => { tabs.current[k] = el; }} role="tab" id={`tab-${x.id}`} aria-controls="step" aria-selected={k === i} tabIndex={k === i ? 0 : -1} onClick={() => setI(k)}>
                <span className="num">{k + 1}</span><span>{x.name}</span>
              </button>
            ))}
          </div>
          <div className="guide-body" ref={ref} role="tabpanel" id="step" aria-labelledby={`tab-${s.id}`}>
            <figure><Journey step={s.id as JourneyStep} label={s.caption}><Diagram key={s.id} id={s.id} play={seen} /></Journey><figcaption>{s.caption}</figcaption></figure>
            <div className="guide-t">
              <h3>{s.name}</h3>
              <p className="place">{s.place}</p>
              {s.body.map((b) => <p key={b}>{b}</p>)}
              <div className="bring">
                <h4>Useful for this step</h4>
                {s.bring.filter(can).map((id) => (
                  <button key={id} onClick={() => add(id)} aria-label={`Add ${lookup(id)?.name} to bag`}>{items[id] ? <Check /> : <Plus />}{lookup(id)?.name}{items[id] ? ` (${items[id]})` : ""}</button>
                ))}
              </div>
              {i < steps.length - 1 && <button className="btn btn-gold" onClick={() => setI(i + 1)}>Next: {steps[i + 1].name}</button>}
            </div>
          </div>
          <blockquote className="talbiyah">
            <p lang="ar" dir="rtl">{talbiyah.arabic}</p>
            <footer>{talbiyah.meaning}</footer>
          </blockquote>
          <p className="fine">A short overview to help you prepare. Some details differ between schools of thought, so check with a scholar you trust.</p>
        </div>
      </LazyMotion>
    </section>
  );
}
