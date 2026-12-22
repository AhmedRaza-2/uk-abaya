import { revalidatePath, revalidateTag } from "next/cache";
import { body, forShop, no, yes } from "@/lib/admin-auth";
import { checkSettings } from "@/lib/settings";
import { readSettings, TAG, uploads, writeSettings } from "@/lib/settings-store";
import { dropPhotos, store } from "@/lib/store";

export const GET = (r: Request) => forShop(r, async () => yes({ settings: await readSettings(true), store }));
export const PUT = (r: Request) => forShop(r, async () => {
  const raw = await body(r, 900_000);
  if (!raw) return no(400, "Nothing was saved. Reload the page and try again.");
  const was = await readSettings(true), settings = checkSettings(raw);
  if (settings.rev !== was.rev) return no(409, "These details were changed on another phone or computer. Reload the page, then make your change again.");
  settings.rev++;
  await writeSettings(settings);
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/"); revalidatePath("/order");
  const now = uploads(settings);
  // Clearing out unused pictures must not turn a good save into an error.
  await dropPhotos([...uploads(was)].filter((x) => !now.has(x)).flatMap((x) => [x, `${x}-s`])).catch(console.error);
  return yes({ settings });
});
