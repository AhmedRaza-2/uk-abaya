import { body, no, sameSite, tooMany, yes } from "@/lib/admin-auth";
import { rupees } from "@/lib/order";
import { cleanCode, live } from "@/lib/settings";
import { readSettings } from "@/lib/settings-store";

/** Checks a discount code. The list itself is never sent to visitors. */
export async function POST(r: Request) {
  if (!sameSite(r)) return no(403, "Open this page on the shop's own website.");
  try {
    if (await tooMany(r, "code", 20, 600)) return no(429, "Too many tries. Wait ten minutes.");
    const b = await body(r, 500), code = cleanCode(b?.code), sum = typeof b?.sum === "number" ? b.sum : 0;
    const c = (await readSettings(true)).codes.find((x) => x.code === code);
    if (!c || !live(c)) return no(404, "This code is not valid.");
    // Some items may have no price yet. The shop then applies the code when it confirms.
    if (b?.full !== false && sum < (c.min ?? 0)) return no(400, `This code needs an order of ${rupees(c.min!)} or more.`);
    return yes({ code: c });
  } catch (e) { console.error(e); return no(502, "The code could not be checked. Try again in a minute."); }
}
