import "server-only";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Where the shop's data is kept: settings, orders, photos and the changed login.
 * redis: an Upstash Redis store, added in Vercel under Storage. Vercel sets the two variables.
 * file:  the data folder, for a computer or an ordinary server that runs one copy of the site.
 * none:  Vercel without a store. Its disk cannot be written to, so /admin says what to add.
 */
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
export const store: "redis" | "file" | "none" = url && token ? "redis" : process.env.VERCEL ? "none" : "file";
const P = "uk-abaya:", auth = { Authorization: `Bearer ${token}` };

async function send(where: string, init: RequestInit): Promise<{ result: unknown }> {
  let r = await fetch(url + where, { ...init, headers: auth }).catch(() => null);
  if (!r?.ok) { await new Promise((f) => setTimeout(f, 400)); r = await fetch(url + where, { ...init, headers: auth }); }
  if (!r.ok) throw new Error(`Store answered ${r.status}`);
  const j = await r.json();
  if (j.error) throw new Error(`Store: ${j.error}`);
  return j;
}
const cmd = async <T>(...c: (string | number)[]) => (await send("", { method: "POST", body: JSON.stringify(c), cache: "no-store" })).result as T;

const file = (name: string) => path.join(/* turbopackIgnore: true */ process.cwd(), "data", name);
async function readJson<T>(name: string, none: T): Promise<T> {
  try { return JSON.parse(await readFile(/* turbopackIgnore: true */ file(name), "utf8")) as T; }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return none; throw e; }
}
async function put(name: string, body: string | Buffer) {
  await mkdir(/* turbopackIgnore: true */ path.dirname(file(name)), { recursive: true });
  const tmp = `${file(name)}.${Math.random().toString(36).slice(2)}.tmp`;
  await writeFile(/* turbopackIgnore: true */ tmp, body);
  await rename(/* turbopackIgnore: true */ tmp, file(name));
}
/** File changes run one after another. */
let last: Promise<unknown> = Promise.resolve();
const turn = <T>(f: () => Promise<T>): Promise<T> => { const p = last.then(f, f); last = p.catch(() => {}); return p; };
const need = () => { if (store === "none") throw new Error("No store"); };

/** One JSON value. `cached` is for pages: a saved copy that revalidateTag clears. */
export async function getValue(name: string, cached?: string): Promise<unknown> {
  if (store === "none") return null;
  if (store === "file") return readJson<unknown>(`${name}.json`, null);
  const { result } = await send(`/get/${encodeURIComponent(P + name)}`, cached ? { next: { tags: [cached], revalidate: 300 } } : { cache: "no-store" });
  return typeof result === "string" ? JSON.parse(result) : null;
}
export async function setValue(name: string, v: unknown) {
  need();
  if (store === "file") return turn(() => put(`${name}.json`, JSON.stringify(v)));
  await cmd("SET", P + name, JSON.stringify(v));
}

/** A table of JSON rows, with a number that goes up on every change. */
type Table = { v: number; rows: Record<string, unknown> };
const empty = (): Table => ({ v: 0, rows: {} });
export const table = (name: string) => ({
  async version() { return store === "none" ? 0 : store === "file" ? (await readJson(`${name}.json`, empty())).v : Number(await cmd("GET", `${P}${name}:v`)) || 0; },
  async all(): Promise<unknown[]> {
    if (store === "none") return [];
    if (store === "file") return Object.values((await readJson(`${name}.json`, empty())).rows);
    return (await cmd<string[]>("HVALS", P + name)).map((x) => JSON.parse(x));
  },
  async get(id: string): Promise<unknown> {
    if (store === "none") return null;
    if (store === "file") { const { rows } = await readJson(`${name}.json`, empty()); return Object.hasOwn(rows, id) ? rows[id] : null; }
    const x = await cmd<string | null>("HGET", P + name, id);
    return x ? JSON.parse(x) : null;
  },
  /** With `isNew`, an existing row is left alone and the answer is false. */
  async set(id: string, row: unknown, isNew = false): Promise<boolean> {
    need();
    if (store === "file") return turn(async () => { const t = await readJson(`${name}.json`, empty()); if (isNew && Object.hasOwn(t.rows, id)) return false; t.rows[id] = row; t.v++; await put(`${name}.json`, JSON.stringify(t)); return true; });
    if (isNew) { if (!(await cmd<number>("HSETNX", P + name, id, JSON.stringify(row)))) return false; } else await cmd("HSET", P + name, id, JSON.stringify(row));
    await cmd("INCR", `${P}${name}:v`);
    return true;
  },
  async remove(id: string) {
    need();
    if (store === "file") return turn(async () => { const t = await readJson(`${name}.json`, empty()); delete t.rows[id]; t.v++; await put(`${name}.json`, JSON.stringify(t)); });
    await cmd("HDEL", P + name, id); await cmd("INCR", `${P}${name}:v`);
  },
});

/** Photos. The name is always checked by the caller, so it is safe as a file name. */
export async function getPhoto(id: string): Promise<Buffer | null> {
  if (store === "none") return null;
  if (store === "file") { try { return await readFile(/* turbopackIgnore: true */ file(`photos/${id}`)); } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return null; throw e; } }
  const x = await cmd<string | null>("GET", `${P}photo:${id}`);
  return x ? Buffer.from(x, "base64") : null;
}
export async function setPhoto(id: string, b: Buffer) { need(); if (store === "file") await put(`photos/${id}`, b); else await cmd("SET", `${P}photo:${id}`, b.toString("base64")); }
export async function dropPhotos(ids: string[]) {
  if (!ids.length || store === "none") return;
  if (store === "file") await Promise.all(ids.map((id) => unlink(/* turbopackIgnore: true */ file(`photos/${id}`)).catch(() => {})));
  else await cmd("DEL", ...ids.map((id) => `${P}photo:${id}`));
}

/** Counts tries in a time window. Shared by every copy of the site on Redis, otherwise kept in memory. */
const mem = new Map<string, { n: number; end: number }>();
export async function count(key: string, seconds: number, add = 1): Promise<number> {
  if (store === "redis") {
    const k = `${P}try:${key}`;
    if (!add) return Number(await cmd("GET", k)) || 0;
    const n = await cmd<number>("INCRBY", k, add);
    if (n === add) await cmd("EXPIRE", k, seconds);
    return n;
  }
  const now = Date.now(), m = mem.get(key);
  if (mem.size > 5000) for (const [k, x] of mem) if (x.end < now) mem.delete(k);
  const next = m && m.end > now ? { ...m, n: m.n + add } : { n: add, end: now + seconds * 1000 };
  if (add) mem.set(key, next);
  return next.n;
}
