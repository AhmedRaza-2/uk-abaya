import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { count, getValue, setValue, store } from "./store";

/**
 * One login for the shop. This repository is public, so it holds a one-way hash and never the password.
 * The shop can change the password in /admin. The new hash is kept in the store.
 * Forgotten it? Set ADMIN_USER and ADMIN_PASSWORD where the site is hosted and redeploy. A new value there beats the stored one.
 */
const USER = process.env.ADMIN_USER || "ukabaya";
const SALT = "656de9727d7ca44452327bf82868f9b3";
const HASH = "f1487c337caf29d1530f88a0e77359edc8ccc081ed329f9ad9213e950c924f55";
const COOKIE = "uk-abaya-admin";

type Login = { salt: string; hash: string };
const derive = (password: string, salt: string) => new Promise<Buffer>((ok, no) => scrypt(password, salt, 32, (e, k) => (e ? no(e) : ok(k))));
const sha = (v: Buffer | string) => createHash("sha256").update(v).digest();
let first: Promise<Login> | undefined;
/** The login from the code or the host's settings. */
const starting = () => (first ??= process.env.ADMIN_PASSWORD ? derive(process.env.ADMIN_PASSWORD, SALT).then((k) => ({ salt: SALT, hash: sha(k).toString("hex") })) : Promise.resolve({ salt: SALT, hash: HASH }));
/** The login in force. If the store is down this throws, so nobody gets in with an old password. */
async function current(): Promise<Login> {
  const start = await starting(), kept = (await getValue("login")) as (Login & { from: string }) | null;
  return kept && kept.from === start.hash ? kept : start;
}
const same = (key: Buffer, l: Login) => timingSafeEqual(sha(key), Buffer.from(l.hash, "hex"));

/** The cookie holds the derived key. The server keeps only its hash, so the code or the store alone cannot make a cookie. */
const remember = async (key: Buffer) => (await cookies()).set(COOKIE, key.toString("hex"), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/admin", maxAge: 7 * 86400 });
export async function signIn(user: string, password: string): Promise<boolean> {
  const l = await current(), key = await derive(password, l.salt), good = same(key, l);
  if (!timingSafeEqual(sha(user.trim().toLowerCase()), sha(USER.toLowerCase())) || !good) return false;
  await remember(key);
  return true;
}
export async function signOut() { (await cookies()).set(COOKIE, "", { path: "/api/admin", maxAge: 0 }); }
export async function isShop(): Promise<boolean> {
  const c = (await cookies()).get(COOKIE)?.value ?? "";
  return /^[0-9a-f]{64}$/.test(c) && same(Buffer.from(c, "hex"), await current());
}
/** Other phones and computers are signed out, because their cookie no longer matches. */
export async function changePassword(old: string, next: string): Promise<boolean> {
  const l = await current();
  if (!same(await derive(old, l.salt), l)) return false;
  const salt = randomBytes(16).toString("hex"), key = await derive(next, salt);
  await setValue("login", { salt, hash: sha(key).toString("hex"), from: (await starting()).hash });
  await remember(key);
  return true;
}
/** Changes are accepted only from the site's own pages. */
export function sameSite(r: Request): boolean {
  const o = r.headers.get("origin");
  try { return !!o && new URL(o).host === r.headers.get("host"); } catch { return false; }
}

const who = (r: Request) => sha(r.headers.get("x-real-ip") ?? r.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local").toString("hex").slice(0, 16);
/** True when this address has tried too often. With add = 0 it only looks. */
export async function tooMany(r: Request, what: string, max: number, seconds: number, add = 1): Promise<boolean> {
  const n = await count(`${what}:${who(r)}`, seconds, add);
  return add ? n > max : n >= max;
}

export const no = (status: number, error: string) => Response.json({ error }, { status });
export const yes = (data: unknown) => Response.json(data, { headers: { "Cache-Control": "no-store" } });
/** Every admin request passes through here: own pages only, logged in, and storage present before a change. */
export async function forShop(r: Request, run: () => Promise<Response>): Promise<Response> {
  const change = r.method !== "GET";
  if (change && !sameSite(r)) return no(403, "Open this page on the shop's own website.");
  try {
    if (!(await isShop())) return no(401, change ? "You were logged out. Log in again to save." : "Log in again.");
    if (change && store === "none") return no(503, "Changes cannot be saved until storage is added in Vercel.");
    return await run();
  } catch (e) { console.error(e); return no(502, change ? "Nothing was saved. Try again in a minute." : "This could not be loaded. Try again in a minute."); }
}
/** Reads JSON, refusing anything oversized. */
export async function body(r: Request, max: number): Promise<Record<string, unknown> | null> {
  if (Number(r.headers.get("content-length") ?? 0) > max) return null;
  const t = await r.text();
  if (t.length > max) return null;
  try { const v = JSON.parse(t); return v && typeof v === "object" ? v : null; } catch { return null; }
}
