"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Journey as Scene, JourneyStep } from "./journey/scene";
import { Turn } from "./Icons";

const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 3D scene for one step of Umrah. The drawing passed as children stays if WebGL is missing. */
export function Journey({ step, label, children }: { step: JourneyStep; label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<"wait" | "ready" | "off">("wait");
  const [round, setRound] = useState({ n: 1, done: 0 });
  const [play, setPlay] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.15 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  const started = near || state !== "wait";
  useEffect(() => {
    if (!started) return;
    let gone = false, s: Scene | null = null;
    import("./journey/scene").then((m) => {
      if (gone) return;
      s = scene.current = m.createJourney(canvas.current!, quiet(), (n, done) => setRound({ n, done }));
      setState("ready");
    }).catch(() => { if (!gone) setState("off"); });
    return () => { gone = true; s?.dispose(); scene.current = null; };
  }, [started]);
  useEffect(() => {
    if (state !== "ready") return;
    scene.current?.show(step);
    box.current?.setAttribute("data-shown", step);
  }, [step, state]);
  useEffect(() => { scene.current?.run(near && state === "ready"); }, [near, state]);
  useEffect(() => { scene.current?.play(play); }, [play, state]);
  const walks = step === "tawaf" || step === "sai", word = step === "tawaf" ? "Round" : "Walk";
  return (
    <div className="journey" ref={box} data-state={state}>
      <div className="journey-flat">{children}</div>
      <canvas ref={canvas} role="img" aria-label={`3D view: ${label}`} />
      {state === "ready" && (
        <>
          {walks && (
            <div className="laps" role="group" aria-label={`Jump to a ${word.toLowerCase()}`}>
              <strong aria-hidden="true">{round.done === 7 ? "All 7 done" : `${word} ${round.n} of 7`}</strong>
              <div>{[1, 2, 3, 4, 5, 6, 7].map((n) => <button key={n} aria-label={`${word} ${n}`} className={n <= round.done ? "on" : n === round.n ? "now" : ""} onClick={() => { scene.current?.round(n); }}>{n}</button>)}</div>
            </div>
          )}
          <div className="stage-ctl" role="group" aria-label="Turn the view">
            <button onClick={() => scene.current?.turn(-1)} aria-label="Turn left"><Turn /></button>
            {step !== "ihram" && <button className="word" onClick={() => setPlay(!play)}>{play ? "Pause" : "Play"}</button>}
            <button className="flip" onClick={() => scene.current?.turn(1)} aria-label="Turn right"><Turn /></button>
          </div>
        </>
      )}
    </div>
  );
}
