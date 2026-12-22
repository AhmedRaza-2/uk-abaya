// The Umrah guide in 3D: the Kaaba and mataf, the walk between Safa and Marwah, and the end of ihram.
import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry,
  Group, HemisphereLight, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PMREMGenerator, PointLight,
  Quaternion, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { cloth, type Cloth } from "../studio/cloth";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type JourneyStep = "ihram" | "tawaf" | "sai" | "halq";
const GOLD = "#c8984a", MARBLE = "#efece7";
const std = (color: string, roughness = 0.6, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness });
const gold = () => std(GOLD, 0.3, 1);
const box = (w: number, h: number, d: number, m: MeshStandardMaterial, x = 0, y = 0, z = 0) => { const o = new Mesh(new BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const lathe = (p: [number, number][], m: MeshStandardMaterial, seg = 24) => { const o = new Mesh(new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), seg), m); o.castShadow = o.receiveShadow = true; return o; };
function paint(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Black cloth with a woven chevron and a gold band. The band is geometric ornament, not lettering. */
function kiswah(w: number, h: number) {
  const W = 1024, H = Math.round((W * h) / w);
  return paint(W, H, (x) => {
    x.fillStyle = "#121013"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#1f1b20"; x.lineWidth = 3;
    for (let y = -40; y < H + 40; y += 26) { x.beginPath(); for (let k = 0; k <= 16; k++) x.lineTo((k * W) / 16, y + (k % 2) * 22); x.stroke(); }
    const y0 = H * 0.2, b = H * 0.075;
    x.fillStyle = GOLD; x.fillRect(0, y0 - 9, W, 5); x.fillRect(0, y0 + b + 4, W, 5);
    x.fillStyle = "#1a1518"; x.fillRect(0, y0, W, b);
    const star = (cx: number, cy: number, r: number) => { x.beginPath(); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, q = i % 2 ? r * 0.62 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.stroke(); };
    x.strokeStyle = GOLD; x.lineWidth = 4;
    for (let i = 0; i < 12; i++) { const cx = ((i + 0.5) * W) / 12; star(cx, y0 + b / 2, b * 0.4); x.beginPath(); x.moveTo(cx + b * 0.44, y0 + b / 2); x.lineTo(cx + W / 12 - b * 0.44, y0 + b / 2); x.stroke(); }
    for (const f of [0.2, 0.5, 0.8]) { const cy = y0 + b + H * 0.05; x.strokeRect(f * W - 60, cy - 18, 120, 36); star(f * W, cy, 13); }
  });
}

/** East is +x and north is -z. One unit is one metre. */
function haram() {
  const g = new Group(), marble = std(MARBLE, 0.35), white = std("#f6f4f0", 0.5), brass = gold();
  const floor = paint(2048, 2048, (x) => {
    x.fillStyle = "#e9e5df"; x.fillRect(0, 0, 2048, 2048); x.translate(1024, 1024); x.strokeStyle = "#cfc8c1"; x.lineWidth = 2;
    for (let r = 120; r < 1440; r += 44) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    for (let i = 0; i < 96; i++) { const a = (i * Math.PI) / 48; x.beginPath(); x.moveTo(Math.cos(a) * (i % 2 ? 480 : 120), Math.sin(a) * (i % 2 ? 480 : 120)); x.lineTo(Math.cos(a) * 1440, Math.sin(a) * 1440); x.stroke(); }
  });
  const ground = new Mesh(new CylinderGeometry(62, 62, 0.4, 96), [std("#d5cec8"), new MeshStandardMaterial({ map: floor, roughness: 0.32 }), std("#ccc")]);
  ground.position.y = -0.2; ground.receiveShadow = true; g.add(ground);
  // The Kaaba stands with its corners toward the compass points: the Black Stone corner faces east.
  const k = new Group(); k.rotation.y = Math.PI / 4;
  const L = 11, D = 12.2, H = 13.1, side = (w: number) => new MeshStandardMaterial({ map: kiswah(w, H), roughness: 0.82 });
  const a = side(L), b = side(D), top = std("#e8e4dd", 0.7), body = new Mesh(new BoxGeometry(L, H, D), [b, b, top, top, a, a]);
  body.position.y = H / 2 + 0.3; body.castShadow = body.receiveShadow = true; k.add(body);
  k.add(box(L + 0.9, 0.55, D + 0.9, marble, 0, 0.27, 0), box(L + 0.12, 0.4, D + 0.12, white, 0, H + 0.35, 0));
  g.add(k);
  // Placed by compass so every feature is on its true side.
  const put = (o: Object3D, along: Vector3, face: number) => { o.position.copy(along); o.rotation.y = face; g.add(o); };
  const s = Math.SQRT1_2, ne = new Vector3(s, 0, -s), nw = new Vector3(-s, 0, -s), se = new Vector3(s, 0, s);
  const NE = Math.atan2(ne.x, ne.z), half = (dir: Vector3) => (Math.abs(dir.clone().applyAxisAngle(new Vector3(0, 1, 0), -Math.PI / 4).x) > 0.5 ? L / 2 : D / 2);
  const door = new Group(); door.add(box(2.1, 3.4, 0.16, brass), box(1.7, 3.0, 0.22, std("#b98536", 0.35, 1)), box(0.06, 3.0, 0.26, brass));
  put(door, ne.clone().multiplyScalar(half(ne) + 0.08).addScaledVector(se, 3).setY(2.5 + 1.7), NE);
  const corner = ne.clone().multiplyScalar(half(ne)).addScaledVector(se, half(se));
  const stone = new Group(), silver = new Mesh(new TorusGeometry(0.36, 0.15, 14, 32), std("#c9ccd0", 0.3, 1)), dark = new Mesh(new SphereGeometry(0.34, 20, 14), std("#0c0a0b", 0.3));
  dark.scale.z = 0.35; stone.add(silver, dark); stone.scale.y = 1.35; stone.rotation.y = Math.PI / 2; stone.position.copy(corner).multiplyScalar(1.012).setY(1.5); g.add(stone);
  // Hateem, the low half-circle wall on the north-west side.
  const arc: Vector3[] = []; const mid = nw.clone().multiplyScalar(half(nw) + 1.6);
  for (let i = 0; i <= 40; i++) { const t = -Math.PI / 2 + (i / 40) * Math.PI; arc.push(mid.clone().addScaledVector(nw, Math.cos(t) * 6).addScaledVector(ne, Math.sin(t) * 6)); }
  arc.forEach((p, i) => { if (i === 40) return; const q = arc[i + 1], o = box(p.distanceTo(q) + 0.1, 1.3, 1.1, marble); o.position.copy(p).lerp(q, 0.5).setY(0.65); o.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); g.add(o); });
  // Maqam Ibrahim, in front of the door side.
  const m = new Group(); m.add(lathe([[0.9, 0], [0.9, 0.5], [0.6, 0.55], [0.6, 2.1], [0.68, 2.15], [0.5, 2.7], [0.2, 3.1], [0.06, 3.3], [0, 3.7]], brass, 8)); put(m, ne.clone().multiplyScalar(half(ne) + 6).addScaledVector(se, 1.5), 0);
  // Arcades and minarets around the courtyard.
  const n = 88, R = 58, up = new Vector3(0, 1, 0), M = new Matrix4(), q = new Quaternion();
  const arch = new Shape(); arch.moveTo(-1.95, 0); arch.lineTo(-1.95, 9); arch.lineTo(1.95, 9); arch.lineTo(1.95, 0); arch.lineTo(1.4, 0); arch.lineTo(1.4, 4.6); arch.quadraticCurveTo(1.4, 6.6, 0, 7.4); arch.quadraticCurveTo(-1.4, 6.6, -1.4, 4.6); arch.lineTo(-1.4, 0);
  const arches = new ExtrudeGeometry(arch, { depth: 1, bevelEnabled: false, curveSegments: 8 });
  for (let f = 0; f < 2; f++) {
    const ring = new InstancedMesh(arches, std(f ? "#e4ddd5" : "#ece7e0", 0.6), n); ring.castShadow = true; ring.receiveShadow = true;
    for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; q.setFromAxisAngle(up, -t - Math.PI / 2); M.compose(new Vector3(Math.cos(t) * (R + f * 2.5), f * 9, Math.sin(t) * (R + f * 2.5)), q, new Vector3(1.07, 1, 1)); ring.setMatrixAt(i, M); }
    g.add(ring);
    const lip = new Mesh(new TorusGeometry(R + f * 2.5, 0.35, 8, 120), brass); lip.rotation.x = Math.PI / 2; lip.position.y = 9 + f * 9; g.add(lip);
  }
  const back = new Mesh(new CylinderGeometry(R + 5, R + 5, 18, 96, 1, true), std("#8d7a72", 0.9)); (back.material as MeshStandardMaterial).side = DoubleSide; back.position.y = 9; g.add(back);
  for (const t of [0.35, 0.8, 1.9, 2.35, 3.6, 4.1, 5.0, 5.45]) {
    const o = lathe([[2.6, 0], [2.6, 20], [3.3, 21], [3.3, 22.5], [2, 22.6], [1.9, 38], [2.7, 39], [2.7, 40.5], [1.5, 40.6], [1.4, 50], [1.9, 51], [1.2, 53], [0, 58]], white, 12); o.position.set(Math.cos(t) * (R + 7), 0, Math.sin(t) * (R + 7)); g.add(o);
    const c = lathe([[0.35, 0], [0.35, 1], [0.12, 1.4], [0.12, 4], [0, 4.2]], brass, 10); c.position.copy(o.position).setY(57); g.add(c);
  }
  return g;
}
/** Tube drawn at the same pace as the walker, not evenly by length. */
const track = (pts: Vector3[], segments: number, r: number) => {
  const c = new CatmullRomCurve3(pts); c.getPointAt = (u, o) => c.getPoint(u, o); c.getTangentAt = (u, o) => c.getTangent(u, o);
  return new TubeGeometry(c, segments, r, 6);
};
const pilgrim = () => {
  const g = new Group(), w = std("#faf8f3", 0.8); w.emissive = new Color(GOLD); w.emissiveIntensity = 0.25;
  const b = new Mesh(new CapsuleGeometry(0.55, 1.5, 6, 16), w); b.position.y = 1.3; b.castShadow = true;
  const h = new Mesh(new SphereGeometry(0.42, 20, 16), std("#c9a184", 0.7)); h.position.y = 3; const ring = new Mesh(new TorusGeometry(1.35, 0.13, 10, 48), new MeshBasicMaterial({ color: GOLD })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2;
  g.add(b, h, ring); return g;
};
/** Seven anticlockwise rounds, starting level with the Black Stone. */
const tawafAt = (t: number) => { const a = -t * 7 * Math.PI * 2, r = 17 + t * 7; return new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r); };

type View = { group: Group; from: Vector3; at: Vector3; orbit: boolean; spinY: number; walk?: (t: number) => { p: Vector3; round: number }; trail?: TubeGeometry; who?: Group; span?: number };

function tawaf(base: Group): View {
  const group = new Group(); group.add(base);
  const pts: Vector3[] = []; for (let i = 0; i <= 560; i++) pts.push(tawafAt(i / 560).setY(0.14));
  const trail = track(pts, 1120, 0.2), who = pilgrim();
  group.add(new Mesh(trail, new MeshBasicMaterial({ color: "#d9a548" })), who);
  const start = box(24, 0.05, 0.5, std("#4d7a57", 0.6), 21.5, 0.03, 0); start.castShadow = false; group.add(start);
  return { group, from: new Vector3(43, 27, 13), at: new Vector3(0, 3.5, 0), orbit: true, spinY: 0.05, trail, who, span: 42, walk: (t) => ({ p: tawafAt(t), round: Math.min(7, Math.floor(t * 7) + 1) }) };
}
/** A figure in ihram stands in the courtyard, with the Kaaba ahead. */
function ihram(base: Group, ready: () => void): View {
  const group = new Group(), spot = new Vector3(33, 0, 23), back = new Vector3(0.8, 0, 0.6), side = new Vector3(0.6, 0, -0.8); group.add(base);
  import("../studio/ihram.json").then((f) => {
    const d = f.default as unknown as Cloth, mats = d.groups.map(([n]) => new MeshStandardMaterial({ color: n === "form" ? "#d9c9b8" : "#ece7de", vertexColors: true, side: DoubleSide, roughness: 0.95 }));
    const o = new Mesh(cloth(d, 1.9), mats); const p = o.geometry.attributes.position, c = o.geometry.attributes.color;
    // Hair, so the figure does not read as a blank dummy.
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.6 - Math.max(-0.05, Math.min(0.09, -p.getZ(i))) + 0.06) c.setXYZ(i, 0.05, 0.035, 0.03);
    o.castShadow = true; o.scale.setScalar(1.05); o.position.copy(spot); o.rotation.y = Math.atan2(back.x, back.z) + 0.75; group.add(o); ready();
  }).catch(() => {});
  const at = spot.clone().addScaledVector(side, 1.15).setY(2.5);
  return { group, from: at.clone().addScaledVector(back, 6.4).setY(1.95), at, orbit: false, spinY: 0, span: 3.4 };
}
function hill(m: MeshStandardMaterial) {
  const g = new BufferGeometry(), n = 34, p: number[] = [], ix: number[] = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * 13, z = (j / n - 0.5) * 17, d = Math.max(0, 1 - (x * x) / 42 - (z * z) / 72);
    const bump = Math.sin(x * 1.7 + 1) * Math.cos(z * 1.3) * 0.6 + Math.sin(x * 3.1 + z * 2.3) * 0.35 + Math.sin(z * 4.7 - x * 2) * 0.2;
    p.push(x, Math.pow(d, 0.6) * (3.6 + bump) - 0.1, z);
    if (i < n && j < n) { const k = j * (n + 1) + i; ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
  }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); const f = g.toNonIndexed(); f.computeVertexNormals();
  const o = new Mesh(f, m); o.castShadow = o.receiveShadow = true; return o;
}
function sai(): View {
  const group = new Group(), white = std("#f3f0ea", 0.45), rock = std("#6b5a50", 0.95), brass = gold(), green = std("#4fb06d", 0.5); green.emissive = new Color("#3fae62"); green.emissiveIntensity = 1.1;
  const L = 46, tiles = paint(2048, 512, (x) => { x.fillStyle = "#ece8e2"; x.fillRect(0, 0, 2048, 512); x.strokeStyle = "#cdc5bd"; x.lineWidth = 2; for (let i = 0; i <= 64; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 512); x.stroke(); } for (let j = 0; j <= 16; j++) { x.beginPath(); x.moveTo(0, j * 32); x.lineTo(2048, j * 32); x.stroke(); } });
  const floor = new Mesh(new BoxGeometry(L + 14, 0.4, 20), [white, white, new MeshStandardMaterial({ map: tiles, roughness: 0.3 }), white, white, white]); floor.position.y = -0.2; floor.receiveShadow = true; group.add(floor);
  for (const s of [-1, 1]) { const h = hill(rock); h.position.x = s * (L / 2 + 1); h.rotation.y = s > 0 ? 0.6 : 0; group.add(h); }
  const n = 10, col = new InstancedMesh(new LatheGeometry([[0.75, 0], [0.75, 0.6], [0.45, 0.9], [0.45, 7], [0.85, 7.7], [0.85, 8.1]].map(([a, b]) => new Vector2(a, b)), 16), white, n), M = new Matrix4(); col.castShadow = true;
  for (let i = 0; i < n; i++) col.setMatrixAt(i, M.makeTranslation(-L / 2 + 5 + i * ((L - 10) / (n - 1)), 0, -8.6));
  group.add(col, box(L, 1.2, 1.7, white, 0, 8.7, -8.6), box(L + 14, 9.3, 0.6, std("#a08a86", 0.85), 0, 4.65, -10.2), box(L, 0.18, 1.8, brass, 0, 8.05, -8.6));
  // The green lights mark the stretch where men walk faster.
  for (const x of [-9, 4]) group.add(box(0.7, 0.35, 1.9, green, x, 7.6, -8.4), box(0.5, 0.06, 17, green, x, 0.03, 0));
  const at = (t: number) => { const w = Math.min(6.9999, t * 7), k = Math.floor(w), f = w - k, e = f * f * (3 - 2 * f), a = -L / 2 + 7, b = L / 2 - 7; return { p: new Vector3(k % 2 ? b + (a - b) * e : a + (b - a) * e, 0, -5.4 + k * 1.8), round: k + 1 }; };
  const pts: Vector3[] = []; for (let i = 0; i <= 700; i++) pts.push(at(i / 700).p.setY(0.12));
  const trail = track(pts, 1400, 0.17), who = pilgrim(); group.add(new Mesh(trail, new MeshBasicMaterial({ color: "#d9a548" })), who);
  return { group, from: new Vector3(24, 33, 50), at: new Vector3(0, 1.5, 0), orbit: false, spinY: 0, trail, who, span: 54, walk: at };
}
function halq(): View {
  const group = new Group(), steel = std("#d9dcdf", 0.22, 1), brass = gold(), top = std("#b79fa9", 0.4), cloth = std("#f4f1ea", 0.95);
  group.add(lathe([[0, -0.6], [9, -0.6], [9.2, -0.4], [9.2, -0.1], [9, 0], [0, 0]], top, 96));
  for (let i = 0; i < 4; i++) { const t = box(6.6 - i * 0.12, 0.42, 4.6 - i * 0.1, cloth, -1.6, 0.24 + i * 0.44, -1.7); t.rotation.y = 0.18 + i * 0.03; group.add(t); }
  const sc = new Group();
  for (const s of [-1, 1]) {
    const h = new Group(), blade = new Shape(); blade.moveTo(-0.28, 0); blade.lineTo(0.28, 0); blade.quadraticCurveTo(0.24, 3.4, 0.02, 5); blade.lineTo(-0.1, 5); blade.closePath();
    const b = new Mesh(new ExtrudeGeometry(blade, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), steel); b.position.z = s * 0.07;
    const r = new Mesh(new TorusGeometry(0.72, 0.15, 14, 48), brass); r.position.set(s * 0.32, -3.1, 0); const arm = box(0.3, 2.5, 0.2, brass, s * 0.08, -1.2, 0); arm.rotation.z = s * 0.12;
    h.add(b, r, arm); h.rotation.z = s * 0.2; h.traverse((o) => { o.castShadow = true; }); sc.add(h);
  }
  const pin = new Mesh(new CylinderGeometry(0.17, 0.17, 0.5, 20), brass); pin.rotation.x = Math.PI / 2; sc.add(pin);
  sc.rotation.set(-Math.PI / 2, 0, -0.85); sc.position.set(-0.6, 0.25, 4.6); group.add(sc);
  const cap = new Group(); cap.add(lathe([[2.05, 0], [2.1, 0.1], [2.05, 1.3], [1.9, 1.62], [1.4, 1.85], [0, 1.95]], std("#f6f3ec", 0.9), 72));
  for (const y of [0.16, 0.95, 1.12]) { const t = new Mesh(new TorusGeometry(2.09, 0.04, 8, 90), brass); t.rotation.x = Math.PI / 2; t.position.y = y; cap.add(t); }
  cap.position.set(-1.5, 1.8, -1.6); group.add(cap);
  const beads = new InstancedMesh(new SphereGeometry(0.27, 20, 14), std("#6a3418", 0.3), 33), M = new Matrix4(); beads.castShadow = true;
  for (let i = 0; i < 33; i++) { const a = (i / 33) * Math.PI * 2; beads.setMatrixAt(i, M.makeTranslation(5 + Math.cos(a) * 2.75, 0.27, -1.8 + Math.sin(a) * 2.1 + Math.sin(a * 3) * 0.12)); }
  group.add(beads);
  return { group, from: new Vector3(0, 13, 19), at: new Vector3(0, 0.9, 0), orbit: true, spinY: 0.12, span: 20 };
}

export function createJourney(canvas: HTMLCanvasElement, still: boolean, onRound: (n: number, done: number) => void) {
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(36, 1, 0.5, 400), pm = new PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose();
  const sun = new DirectionalLight("#ffe9c9", 2.6); sun.position.set(-34, 60, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06;
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 170 });
  const lamp = new PointLight("#ffd8a0", 220, 60); lamp.position.set(14, 16, -14);
  scene.add(sun, lamp, new HemisphereLight("#fff6ea", "#5a3a4c", 0.55), new AmbientLight("#ffffff", 0.12));
  let base: Group | null = null, view: View | null = null, step: JourneyStep | null = null;
  const made = new Map<JourneyStep, View>();
  let t = 0, play = !still, yaw = 0, tilt = 0, live = false, raf = 0, last = 0, held = false, dirty = true, round = -1, px = 0, py = 0;

  function draw() {
    if (!view) return;
    const off = view.from.clone().sub(view.at), wide = Math.max(1, (view.span ?? 46) / (2 * off.length() * Math.tan((18 * Math.PI) / 180) * cam.aspect));
    off.multiplyScalar(wide).applyAxisAngle(new Vector3(0, 1, 0), yaw);
    const side = new Vector3(0, 1, 0).cross(off).normalize(); off.applyAxisAngle(side, -tilt);
    cam.position.copy(view.at).add(off); if (cam.position.y < 1) cam.position.y = 1.5; cam.lookAt(view.at);
    if (view.walk && view.trail && view.who) {
      const w = view.walk(t), next = view.walk(Math.min(1, t + 0.002)).p; view.who.position.copy(w.p); if (next.distanceTo(w.p) > 0.001) view.who.lookAt(next);
      view.trail.setDrawRange(0, Math.floor((view.trail.index!.count / 36) * t) * 36);
      const r = t >= 1 ? 8 : w.round; if (r !== round) { round = r; onRound(Math.min(7, r), t >= 1 ? 7 : r - 1); }
    }
    gl.render(scene, cam); dirty = false;
  }
  function frame(now: number) {
    if (!live) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    let moving = dirty;
    if (view?.walk && play && t < 1) { t = Math.min(1, t + dt / 32); moving = true; }
    if (view && !still && !held && view.spinY && play) { yaw += view.spinY * dt; moving = true; }
    if (moving) draw();
  }
  const resize = () => { const { clientWidth: w, clientHeight: h } = canvas.parentElement!; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio, 1.75)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; if (live) draw(); };
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement!);
  const down = (e: PointerEvent) => { held = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (!held) return; yaw -= (e.clientX - px) * 0.007; tilt = Math.max(-0.35, Math.min(0.5, tilt + (e.clientY - py) * 0.004)); if (view && !view.orbit) yaw = Math.max(-0.9, Math.min(0.9, yaw)); px = e.clientX; py = e.clientY; dirty = true; };
  const up = () => { held = false; };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);

  return {
    show(id: JourneyStep) {
      if (id === step) return;
      if (view) scene.remove(view.group);
      let v = made.get(id);
      if (!v) { if (id === "ihram" || id === "tawaf") base ??= haram(); v = id === "ihram" ? ihram(base!, () => { dirty = true; }) : id === "tawaf" ? tawaf(base!) : id === "sai" ? sai() : halq(); made.set(id, v); }
      // The courtyard is shared by two steps, so hand it to the one on screen.
      if (base && (id === "ihram" || id === "tawaf")) v.group.add(base);
      view = v; step = id; scene.add(v.group); t = still && v.walk ? 1 : 0; yaw = 0; tilt = 0; round = -1; lamp.visible = id !== "sai"; dirty = true;
    },
    play(on: boolean) { play = on; if (on && t >= 1) t = 0; dirty = true; },
    /** Jump to the start of a round, 1 to 7. */
    round(n: number) { t = Math.min(1, (n - 1) / 7 + 0.0001); if (still) t = n / 7; dirty = true; },
    turn(d: number) { yaw += d * 0.45; if (view && !view.orbit) yaw = Math.max(-0.9, Math.min(0.9, yaw)); dirty = true; },
    run(on: boolean) { if (on === live) return; live = on; if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); },
    dispose() {
      live = false; cancelAnimationFrame(raf); ro.disconnect();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
      for (const v of made.values()) v.group.traverse((o) => { const m = o as Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => { (x as MeshStandardMaterial).map?.dispose(); x.dispose(); }); });
      scene.environment?.dispose(); gl.dispose();
    },
  };
}
export type Journey = ReturnType<typeof createJourney>;
