"use client";
import { useEffect, useRef, useState } from "react";
import { call } from "@/lib/call";
import { portable } from "@/lib/order";

const encode = (c: HTMLCanvasElement, w: number, h: number, q: number) => new Promise<Blob>((ok, no) => {
  const s = document.createElement("canvas");
  s.width = w; s.height = h;
  const x = s.getContext("2d")!;
  x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h);
  // Safari cannot write WebP and gives a PNG instead, so it gets a JPEG.
  s.toBlob((b) => (b?.type === "image/webp" ? ok(b) : s.toBlob((j) => (j ? ok(j) : no(new Error("encode"))), "image/jpeg", q)), "image/webp", q);
});
const dataUrl = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(b); });

/** Choose a photo, fit it to the shop's 4 by 5 shape, then upload it in two sizes. */
export function PhotoAdd({ done, full }: { done: (image: string) => void; full: boolean }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const [z, setZ] = useState(1), [x, setX] = useState(50), [y, setY] = useState(30);
  const view = useRef<HTMLCanvasElement>(null), pick = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const c = view.current;
    if (!c || !img) return;
    const w = 800, h = 1000, k = Math.max(w / img.naturalWidth, h / img.naturalHeight) * z, iw = img.naturalWidth * k, ih = img.naturalHeight * k, t = c.getContext("2d")!;
    t.fillStyle = "#f3f2f0"; t.fillRect(0, 0, w, h); t.imageSmoothingQuality = "high";
    t.drawImage(img, ((w - iw) * x) / 100, ((h - ih) * y) / 100, iw, ih);
  }, [img, z, x, y]);
  const open = async (f?: File) => {
    setMsg("");
    if (!f) return;
    const url = URL.createObjectURL(f), i = new Image();
    i.src = url;
    try { await i.decode(); setZ(1); setX(50); setY(30); setImg(i); }
    catch { setMsg("This photo cannot be opened. Save it as a JPG or PNG, then choose it again."); }
    finally { URL.revokeObjectURL(url); if (pick.current) pick.current.value = ""; }
  };
  const use = async () => {
    const c = view.current;
    if (!c) return;
    setBusy(true); setMsg("");
    try {
      const [big, small] = await Promise.all([encode(c, 800, 1000, 0.84), encode(c, 480, 600, 0.8)]);
      let image = "";
      if (portable) {
        image = `u-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("")}`;
        localStorage.setItem(`uk-abaya-pic:${image}`, await dataUrl(small));
      } else {
        const f = new FormData();
        f.append("big", big); f.append("small", small);
        const r = await call("admin/photo", "POST", f, 60_000);
        if (!r.ok) { setMsg(r.data.error ?? "The photo was not uploaded. Try again."); return; }
        image = r.data.image;
      }
      setImg(null); done(image);
    } catch { setMsg(portable ? "This browser has no room for more preview photos." : "The photo was not uploaded. Try again."); }
    finally { setBusy(false); }
  };
  const slide = (id: string, label: string, v: number, set: (n: number) => void, min: number, max: number, step: number) => <label key={id}>{label}<input id={id} type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} /></label>;
  return (
    <div className="photo-add">
      <input ref={pick} id="p-file" className="sr" type="file" accept="image/*" disabled={full || busy} onChange={(e) => void open(e.target.files?.[0])} />
      {!img && <label className={`btn btn-line${full ? " no" : ""}`} htmlFor="p-file">{full ? "No room for more photos" : "Choose a photo"}</label>}
      {img && <div className="crop">
        <canvas ref={view} width={800} height={1000} role="img" aria-label="How the photo will look in the shop" />
        <div>{slide("c-z", "Zoom", z, setZ, 1, 3, 0.02)}{slide("c-x", "Left and right", x, setX, 0, 100, 1)}{slide("c-y", "Up and down", y, setY, 0, 100, 1)}
          <div className="row"><button type="button" className="btn btn-solid" disabled={busy} onClick={use}>{busy ? "Uploading" : "Use this photo"}</button><button type="button" className="text-btn" disabled={busy} onClick={() => setImg(null)}>Cancel</button></div></div>
      </div>}
      {msg && <p className="err" role="alert">{msg}</p>}
    </div>
  );
}
