// Loaded only when the 3D section comes into view.
import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight,
  InstancedMesh, LatheGeometry, Material, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Quaternion, Scene, SphereGeometry, SRGBColorSpace, Texture, TextureLoader, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Model3D } from "@/lib/products";

export type Look = { model: Model3D; colour: string; hex: string; gold: boolean };
type Built = { group: Group; look: (l: Look) => void; height: number };
type Cloth = { v: number; cloth: number; trim: number; b64: string };
const GOLD = "#c8984a";

/** Garments come from a cloth simulation: 16-bit positions, one shade byte per point, then triangles. */
function cloth(d: Cloth, depth: number) {
  const bin = atob(d.b64), raw = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
  const q = new Int16Array(raw.buffer, 0, d.v * 3), pos = new Float32Array(d.v * 3), col = new Float32Array(d.v * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = q[i] / 20000;
  for (let i = 0; i < d.v; i++) { const a = raw[d.v * 6 + i] / 255; col.fill(0.1 + 0.9 * Math.pow(a, depth), i * 3, i * 3 + 3); }
  const at = d.v * 7 + (d.v % 2);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.setIndex(new BufferAttribute(new Uint16Array(raw.buffer, at, d.cloth + d.trim), 1));
  g.addGroup(0, d.cloth, 0);
  if (d.trim) g.addGroup(d.cloth, d.trim, 1);
  g.computeVertexNormals();
  return g;
}
const metal = () => new MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.28 });
const fabric = () => new MeshPhysicalMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.72, sheen: 0.5, sheenRoughness: 0.5 });

/** Neck cap and base of a dress form. */
function form() {
  const g = new Group();
  const neck = new Mesh(new LatheGeometry([[0.052, 1.46], [0.05, 1.55], [0.054, 1.575]].map(([x, y]) => new Vector2(x, y)), 48), new MeshStandardMaterial({ color: "#ece7e1", roughness: 0.6, side: DoubleSide }));
  const cap = new Mesh(new LatheGeometry([[0, 1.632], [0.012, 1.63], [0.016, 1.618], [0.009, 1.604], [0.03, 1.598], [0.057, 1.588], [0.058, 1.574], [0, 1.574]].map(([x, y]) => new Vector2(x, y)), 48), metal());
  g.add(neck, cap);
  return g;
}

async function abaya(): Promise<Built> {
  const d = (await import("./abaya.json")).default as Cloth;
  const group = form(), main = fabric(), trim = fabric();
  group.add(new Mesh(cloth(d, 1.5), [main, trim]));
  return {
    group, height: 1.64,
    look: (l) => {
      goal(main, l.hex);
      goal(trim, l.gold ? GOLD : l.hex);
      trim.metalness = l.gold ? 0.75 : 0; trim.roughness = l.gold ? 0.36 : 0.72;
    },
  };
}
async function ihram(): Promise<Built> {
  const d = (await import("./ihram.json")).default as Cloth;
  const group = form(), m = fabric();
  m.color.set("#e2ddd4"); m.envMapIntensity = 0.5; m.roughness = 1; m.sheen = 0;
  group.add(new Mesh(cloth(d, 2.2), [m]));
  return { group, height: 1.64, look: () => {} };
}
function tasbih(): Built {
  const group = new Group();
  const wood = new MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }), gold = metal();
  const tassel = new MeshPhysicalMaterial({ color: "#3e182e", roughness: 0.8, sheen: 0.6 });
  // A loop hanging from a hook, drawn as one half and mirrored.
  const half: [number, number][] = [[0, 1.56], [0.13, 1.47], [0.235, 1.28], [0.3, 1.04], [0.29, 0.82], [0.2, 0.64], [0.07, 0.55]];
  const pts = [...half, ...half.slice(1).reverse().map(([x, y]) => [-x, y] as [number, number])];
  const curve = new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y, Math.sin(y * 9) * 0.012)), true, "centripetal");
  const beads = new InstancedMesh(new SphereGeometry(0.0335, 28, 20), wood, 33);
  const disc = new InstancedMesh(new SphereGeometry(0.027, 28, 20), gold, 2);
  const m = new Matrix4(), up = new Vector3(0, 1, 0), q = new Quaternion(), one = new Vector3(1, 1.02, 1);
  let b = 0, k = 0;
  // The gap at the bottom (t about .5) belongs to the long bead and tassel.
  for (let i = 0; i < 35; i++) {
    const t = 0.527 + (i / 34) * 0.946, p = curve.getPointAt(t % 1);
    q.setFromUnitVectors(up, curve.getTangentAt(t % 1));
    m.compose(p, q, one);
    if (i === 11 || i === 23) disc.setMatrixAt(k++, m); else beads.setMatrixAt(b++, m);
  }
  group.add(beads, disc);
  group.add(new Mesh(new TubeGeometry(curve, 160, 0.005, 6, true), tassel));
  const lathe = (p: number[][], mat: Material) => new Mesh(new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), 40), mat);
  group.add(lathe([[0, 0.555], [0.014, 0.552], [0.026, 0.52], [0.024, 0.46], [0.012, 0.43], [0, 0.43]], wood));
  group.add(lathe([[0, 0.435], [0.024, 0.43], [0.03, 0.405], [0.03, 0.385], [0, 0.385]], gold));
  const threads = new InstancedMesh(new CylinderGeometry(0.0022, 0.0026, 0.3, 5), tassel, 190);
  for (let i = 0; i < 190; i++) {
    const r = 0.027 * Math.sqrt((i + 0.5) / 190), a = i * 2.39996, lean = r * 3.2;
    const top = new Vector3(Math.cos(a) * r, 0.39, Math.sin(a) * r), dir = new Vector3(Math.cos(a) * lean, -1, Math.sin(a) * lean).normalize();
    q.setFromUnitVectors(new Vector3(0, -1, 0), dir);
    m.compose(top.addScaledVector(dir, 0.15 - (i % 7) * 0.0012), q, new Vector3(1, 1, 1));
    threads.setMatrixAt(i, m);
  }
  group.add(threads);
  const hook = new Mesh(new TorusGeometry(0.045, 0.006, 12, 40), gold);
  hook.position.y = 1.6;
  group.add(hook);
  return { group, height: 1.64, look: (l) => goal(wood, l.hex) };
}
async function janamaz(): Promise<Built> {
  const src = (await import("./mats.json")).default as Record<string, string>;
  const group = new Group(), W = 0.84, front = 1.3, bar = 1.52, r = 0.02, back = 0.0;
  const total = front + Math.PI * r + back;
  // Hung over a brass bar: up the front, over the top, with soft waves toward the free end.
  const at = (u: number, s: number) => {
    const x = (u - 0.5) * W, loose = Math.max(0, 1 - s / front), wave = loose * loose * (0.03 * Math.sin(u * 9 + 0.6) + 0.012 * Math.sin(u * 21));
    if (s < front) return new Vector3(x, bar - front + s, r + wave + 0.05 * loose * loose);
    const a = Math.min(Math.PI, (s - front) / r);
    return new Vector3(x, bar + Math.sin(a) * r, Math.cos(a) * r);
  };
  const g = new PlaneGeometry(1, 1, 60, 90), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const v = at(uv.getX(i), uv.getY(i) * total); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const mat = new MeshPhysicalMaterial({ roughness: 0.95, sheen: 0.08, sheenRoughness: 0.6, side: DoubleSide });
  group.add(new Mesh(g, mat));
  const brass = metal(), rod = new Mesh(new CylinderGeometry(0.014, 0.014, W + 0.16, 20), brass);
  rod.rotation.z = Math.PI / 2; rod.position.y = bar;
  group.add(rod);
  for (const s of [-1, 1]) { const e = new Mesh(new SphereGeometry(0.026, 24, 16), brass); e.position.set(s * (W / 2 + 0.085), bar, 0); group.add(e); }
  const fringe = new InstancedMesh(new CylinderGeometry(0.0028, 0.002, 0.07, 5), new MeshStandardMaterial({ color: "#eee6dc", roughness: 0.9 }), 110), m = new Matrix4();
  for (let i = 0; i < 110; i++) { const v = at((i + 0.5) / 110, 0); m.makeTranslation(v.x, v.y - 0.034, v.z); fringe.setMatrixAt(i, m); }
  group.add(fringe);
  const maps = new Map<string, Texture>(), loader = new TextureLoader();
  return {
    group, height: 1.6,
    look: (l) => {
      const url = src[l.colour] ?? src.Aubergine;
      let t = maps.get(url);
      if (!t) { t = loader.load(url, () => { dirty = true; }); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; maps.set(url, t); }
      mat.map = t; mat.needsUpdate = true;
    },
  };
}
const make = { abaya, ihram, tasbih: async () => tasbih(), janamaz };

/** Colours glide to their new value instead of snapping. */
const goals = new Map<MeshStandardMaterial, Color>();
const goal = (m: MeshStandardMaterial, hex: string) => { goals.set(m, new Color(hex)); };
let dirty = true;

function shadow() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(38,26,32,.5)"); g.addColorStop(0.55, "rgba(38,26,32,.16)"); g.addColorStop(1, "rgba(38,26,32,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = new Mesh(new PlaneGeometry(1.5, 1.3), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002;
  return m;
}

export function createStage(canvas: HTMLCanvasElement, still: boolean) {
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, 0.1, 30), spin = new Group();
  const pm = new PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45; pm.dispose();
  const key = new DirectionalLight("#fff4e6", 2.5), rim = new DirectionalLight("#e9e4ff", 1.1);
  key.position.set(-2.4, 3, 3); rim.position.set(3, 2.4, -2.5);
  scene.add(new HemisphereLight("#ffffff", "#8d7a80", 0.5), key, rim, spin, shadow());

  const built = new Map<Model3D, Promise<Built>>();
  let now: Built | null = null, want: Look | null = null;
  let yaw = -0.45, vel = 0, tilt = 0.06, zoom = 1, zoomTo = 1, enter = 1, idle = 0, held = false, live = false, raf = 0, last = 0, dead = false;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
    if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true;
  };
  const ro = new ResizeObserver(() => { resize(); if (live) draw(); });
  ro.observe(canvas.parentElement!);

  function draw() {
    const e = 1 - Math.pow(1 - enter, 3);
    spin.rotation.y = yaw - (1 - e) * 1.4;
    spin.position.y = (1 - e) * -0.06;
    // Fit the item with a little air, also in narrow frames.
    const fit = Math.max(2.12, 1.24 / cam.aspect), dist = fit / 2 / Math.tan((13 * Math.PI) / 180) / zoom;
    const look = 0.7 + (zoom - 1) * 0.42;
    cam.position.set(0, look + Math.sin(tilt) * dist, Math.cos(tilt) * dist); cam.lookAt(0, look, 0);
    gl.render(scene, cam);
    dirty = false;
  }
  function frame(t: number) {
    if (!live) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    let moving = dirty;
    if (enter < 1) { enter = Math.min(1, enter + dt / 0.9); moving = true; }
    if (Math.abs(vel) > 0.001 && !held) { yaw += vel * dt; vel *= Math.pow(0.04, dt); moving = true; }
    if (!held && !still && (idle += dt) > 2.5) { yaw += 0.26 * dt * Math.min(1, idle - 2.5); moving = true; }
    if (Math.abs(zoomTo - zoom) > 0.002) { zoom += (zoomTo - zoom) * Math.min(1, dt * 7); moving = true; }
    for (const [m, c] of goals) { m.color.lerp(c, Math.min(1, dt * 7)); moving = true; if (Math.abs(m.color.r - c.r) + Math.abs(m.color.g - c.g) + Math.abs(m.color.b - c.b) < 0.002) { m.color.copy(c); goals.delete(m); } }
    if (moving) draw();
  }

  let px = 0, py = 0, pt = 0;
  const down = (e: PointerEvent) => { held = true; vel = 0; px = e.clientX; py = e.clientY; pt = e.timeStamp; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!held) return;
    const dx = (e.clientX - px) * 0.0085, dt = Math.max(8, e.timeStamp - pt);
    yaw += dx; vel = vel * 0.6 + (dx / dt) * 1000 * 0.4; tilt = Math.max(-0.03, Math.min(0.5, tilt + (e.clientY - py) * 0.003));
    px = e.clientX; py = e.clientY; pt = e.timeStamp; dirty = true;
  };
  const up = (e: PointerEvent) => { if (held && e.timeStamp - pt > 80) vel = 0; held = false; idle = 0; };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);

  return {
    async show(l: Look) {
      want = l;
      let b = built.get(l.model);
      if (!b) { b = make[l.model](); built.set(l.model, b); }
      const got = await b;
      if (dead || want !== l) return;
      got.look(l);
      if (now !== got) {
        // First paint of a model starts in its own colour.
        for (const [m, c] of goals) { m.color.copy(c); goals.delete(m); }
        if (now) spin.remove(now.group);
        spin.add(got.group); now = got; enter = still ? 1 : 0; yaw = -0.45; vel = 0; idle = 0;
      }
      dirty = true;
    },
    run(on: boolean) { if (on === live) return; live = on; if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); },
    turn(d: number) { if (still) { yaw += d * 0.6; dirty = true; } else vel = d * 2.6; idle = 0; },
    zoom(on: boolean) { zoomTo = on ? 1.9 : 1; if (still) zoom = zoomTo; dirty = true; },
    dispose() {
      dead = true; live = false; cancelAnimationFrame(raf); ro.disconnect();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
      goals.clear();
      scene.traverse((o: Object3D) => { const m = o as Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => x.dispose()); });
      scene.environment?.dispose(); gl.dispose();
    },
  };
}
export type Stage = ReturnType<typeof createStage>;
