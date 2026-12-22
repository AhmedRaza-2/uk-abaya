import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { checkSettings, noSettings, type Settings } from "./settings";

/**
 * Where /admin changes are kept.
 * redis: an Upstash Redis store, added in Vercel under Storage. Vercel sets the two variables.
 * file:  data/settings.json, for a computer or an ordinary server.
 * none:  Vercel without a store. Its disk cannot be written to, so /admin says what to add.
 */
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
export const store: "redis" | "file" | "none" = url && token ? "redis" : process.env.VERCEL ? "none" : "file";
const KEY = "uk-abaya:settings", FILE = path.join(process.cwd(), "data", "settings.json");
export const TAG = "settings";
const auth = { Authorization: `Bearer ${token}` };

/**
 * Pages use the cached copy, which every save clears. /admin asks for a fresh one.
 * If the store is down this throws, so the last good page stays up instead of one without the shop's prices.
 */
export async function readSettings(fresh = false): Promise<Settings> {
  if (store === "none") return noSettings;
  if (store === "file") {
    try { return checkSettings(JSON.parse(await readFile(/* turbopackIgnore: true */ FILE, "utf8"))); }
    catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return noSettings; throw e; }
  }
  const get = () => fetch(`${url}/get/${encodeURIComponent(KEY)}`, { headers: auth, ...(fresh ? { cache: "no-store" as const } : { next: { tags: [TAG], revalidate: 300 } }) });
  let r = await get().catch(() => null);
  if (!r?.ok) { await new Promise((f) => setTimeout(f, 400)); r = await get(); }
  if (!r.ok) throw new Error(`Settings store answered ${r.status}`);
  const { result } = (await r.json()) as { result: string | null };
  return result ? checkSettings(JSON.parse(result)) : noSettings;
}
export async function writeSettings(s: Settings) {
  const body = JSON.stringify(s);
  if (store === "none") throw new Error("No store");
  if (store === "file") {
    await mkdir(/* turbopackIgnore: true */ path.dirname(FILE), { recursive: true });
    await writeFile(/* turbopackIgnore: true */ `${FILE}.tmp`, body);
    await rename(/* turbopackIgnore: true */ `${FILE}.tmp`, FILE);
    return;
  }
  const r = await fetch(`${url}/set/${encodeURIComponent(KEY)}`, { method: "POST", headers: auth, body, cache: "no-store" });
  if (!r.ok) throw new Error(`Settings store answered ${r.status}`);
}
