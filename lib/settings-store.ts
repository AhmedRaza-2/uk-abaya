import "server-only";
import { setLive } from "./products";
import { checkSettings, itemsOf, noSettings, type Settings } from "./settings";
import { getValue, setValue } from "./store";

export const TAG = "settings";
/**
 * Pages use the cached copy, which every save clears. The API asks for a fresh one.
 * If the store is down this throws, so the last good page stays up instead of one without the shop's prices.
 */
export async function readSettings(fresh = false): Promise<Settings> {
  const v = await getValue("settings", fresh ? undefined : TAG), s = v ? checkSettings(v) : noSettings;
  setLive(itemsOf(s));
  return s;
}
export const writeSettings = (s: Settings) => setValue("settings", s);
/** Uploaded pictures a set of settings uses. */
export const uploads = (s: Settings) => new Set(Object.values(s.items).flatMap((i) => (i.photos ?? []).map((p) => p.image)).filter((x) => x.startsWith("u-")));
