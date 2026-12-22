import { photoType } from "@/lib/photo";
import { getPhoto } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^u-[0-9a-f]{16}(-s)?$/.test(id)) return new Response(null, { status: 404 });
  try {
    const b = await getPhoto(id), type = b && photoType(b);
    if (!b || !type) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    // A picture never changes under the same name, so browsers and the host may keep it.
    return new Response(new Uint8Array(b), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" } });
  } catch (e) { console.error(e); return new Response(null, { status: 502, headers: { "Cache-Control": "no-store" } }); }
}
