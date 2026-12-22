import "server-only";
import { createHash, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * One login for the shop. This repository is public, so it holds a one-way hash and never the password.
 * To change it, set ADMIN_USER and ADMIN_PASSWORD where the site is hosted. That also signs everyone out.
 */
const USER = process.env.ADMIN_USER || "ukabaya";
const SALT = "656de9727d7ca44452327bf82868f9b3";
const HASH = "f1487c337caf29d1530f88a0e77359edc8ccc081ed329f9ad9213e950c924f55";
const COOKIE = "uk-abaya-admin";

const derive = (password: string) => new Promise<Buffer>((ok, no) => scrypt(password, SALT, 32, (e, k) => (e ? no(e) : ok(k))));
const sha = (v: Buffer | string) => createHash("sha256").update(v).digest();
let want: Promise<Buffer> | undefined;
const expected = () => (want ??= process.env.ADMIN_PASSWORD ? derive(process.env.ADMIN_PASSWORD).then(sha) : Promise.resolve(Buffer.from(HASH, "hex")));

/** The cookie holds the derived key. The server keeps only its hash, so the code alone cannot make a cookie. */
export async function signIn(user: string, password: string): Promise<boolean> {
  const key = await derive(password);
  const good = timingSafeEqual(sha(key), await expected());
  if (!timingSafeEqual(sha(user.trim().toLowerCase()), sha(USER.toLowerCase())) || !good) return false;
  (await cookies()).set(COOKIE, key.toString("hex"), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/admin", maxAge: 7 * 86400 });
  return true;
}
export async function signOut() { (await cookies()).set(COOKIE, "", { path: "/api/admin", maxAge: 0 }); }
export async function isShop(): Promise<boolean> {
  const c = (await cookies()).get(COOKIE)?.value ?? "";
  return /^[0-9a-f]{64}$/.test(c) && timingSafeEqual(sha(Buffer.from(c, "hex")), await expected());
}
/** Changes are accepted only from the site's own pages. */
export function sameSite(r: Request): boolean {
  const o = r.headers.get("origin");
  try { return !!o && new URL(o).host === r.headers.get("host"); } catch { return false; }
}

const tries = new Map<string, number[]>();
/** Eight wrong passwords in ten minutes, per address. Kept in memory, so it slows guessing rather than stopping it. */
export function tooMany(r: Request, failed = false): boolean {
  const ip = r.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local", now = Date.now();
  const list = (tries.get(ip) ?? []).filter((t) => now - t < 600_000);
  if (failed) list.push(now);
  if (tries.size > 5000) tries.clear();
  if (list.length) tries.set(ip, list); else tries.delete(ip);
  return list.length >= 8;
}
