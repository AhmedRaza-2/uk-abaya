import { BufferAttribute, BufferGeometry } from "three";

export type Part = "cloth" | "trim" | "inner" | "hijab" | "form";
export type Cloth = { v: number; groups: [Part, number][]; b64: string };

/** Garments come from a cloth simulation: 16-bit positions, one shade byte per point, then triangles by part. */
export function cloth(d: Cloth, depth: number) {
  const bin = atob(d.b64), raw = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
  const q = new Int16Array(raw.buffer, 0, d.v * 3), pos = new Float32Array(d.v * 3), col = new Float32Array(d.v * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = q[i] / 17000;
  for (let i = 0; i < d.v; i++) { const a = raw[d.v * 6 + i] / 255; col.fill(0.08 + 0.92 * Math.pow(a, depth), i * 3, i * 3 + 3); }
  const total = d.groups.reduce((a, [, n]) => a + n, 0), g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.setIndex(new BufferAttribute(new Uint16Array(raw.buffer, d.v * 7 + (d.v % 2), total), 1));
  let at = 0;
  d.groups.forEach(([, n], i) => { g.addGroup(at, n, i); at += n; });
  g.computeVertexNormals();
  return g;
}
