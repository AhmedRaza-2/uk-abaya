import { randomBytes } from "node:crypto";
import { forShop, no, yes } from "@/lib/admin-auth";
import { photoType } from "@/lib/photo";
import { setPhoto } from "@/lib/store";

/** One picture in two sizes, already resized by the browser. */
export const POST = (r: Request) => forShop(r, async () => {
  if (Number(r.headers.get("content-length") ?? 0) > 1_500_000) return no(413, "That photo is too large.");
  const f = await r.formData().catch(() => null), files = [f?.get("big"), f?.get("small")];
  const [big, small] = await Promise.all(files.map(async (x) => (x instanceof Blob && x.size < 700_000 ? Buffer.from(await x.arrayBuffer()) : null)));
  if (!big || !small || !photoType(big) || !photoType(small)) return no(400, "That file is not a photo we can use. Try a JPG or PNG.");
  const image = `u-${randomBytes(8).toString("hex")}`;
  await Promise.all([setPhoto(image, big), setPhoto(`${image}-s`, small)]);
  return yes({ image });
});
