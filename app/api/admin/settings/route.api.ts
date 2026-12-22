import { revalidatePath, revalidateTag } from "next/cache";
import { isShop, sameSite } from "@/lib/admin-auth";
import { checkSettings } from "@/lib/settings";
import { readSettings, store, TAG, writeSettings } from "@/lib/settings-store";

const no = (status: number, error: string) => Response.json({ error }, { status });
export async function GET() {
  if (!(await isShop())) return no(401, "Log in again.");
  try { return Response.json({ settings: await readSettings(true), store }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { console.error(e); return no(502, "The saved prices could not be loaded. Try again in a minute."); }
}
export async function PUT(r: Request) {
  if (!sameSite(r)) return no(403, "Open this page on the shop's own website.");
  if (!(await isShop())) return no(401, "You were logged out. Log in again to save.");
  if (store === "none") return no(503, "Changes cannot be saved until storage is added in Vercel.");
  const body = await r.text();
  if (body.length > 60_000) return no(413, "That is too much to save.");
  let raw: unknown;
  try { raw = JSON.parse(body); } catch { return no(400, "Nothing was saved. Reload the page and try again."); }
  const settings = checkSettings(raw);
  try { await writeSettings(settings); } catch (e) { console.error(e); return no(502, "Nothing was saved. Try again in a minute."); }
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/");
  return Response.json({ settings });
}
