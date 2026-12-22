import { isShop, sameSite, signIn, signOut, tooMany } from "@/lib/admin-auth";

export async function GET() { return Response.json({ in: await isShop() }, { headers: { "Cache-Control": "no-store" } }); }

export async function POST(r: Request) {
  if (!sameSite(r)) return Response.json({ error: "Open this page on the shop's own website." }, { status: 403 });
  if (tooMany(r)) return Response.json({ error: "Too many wrong tries. Wait ten minutes, then try again." }, { status: 429 });
  const b = (await r.json().catch(() => null)) as { user?: unknown; password?: unknown } | null;
  const user = typeof b?.user === "string" ? b.user.slice(0, 100) : "", password = typeof b?.password === "string" ? b.password.slice(0, 200) : "";
  if (user && password && (await signIn(user, password))) return Response.json({ in: true });
  tooMany(r, true);
  return Response.json({ error: "That username or password is not right." }, { status: 401 });
}
export async function DELETE(r: Request) {
  if (!sameSite(r)) return new Response(null, { status: 403 });
  await signOut();
  return Response.json({ in: false });
}
