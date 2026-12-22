import { body, changePassword, forShop, isShop, no, sameSite, signIn, signOut, tooMany, yes } from "@/lib/admin-auth";

export async function GET() { try { return yes({ in: await isShop() }); } catch (e) { console.error(e); return no(502, "Try again in a minute."); } }

export async function POST(r: Request) {
  if (!sameSite(r)) return no(403, "Open this page on the shop's own website.");
  try {
    if (await tooMany(r, "login", 8, 600, 0)) return no(429, "Too many wrong tries. Wait ten minutes, then try again.");
    const b = await body(r, 2000), user = typeof b?.user === "string" ? b.user.slice(0, 100) : "", password = typeof b?.password === "string" ? b.password.slice(0, 200) : "";
    if (user && password && (await signIn(user, password))) return yes({ in: true });
    await tooMany(r, "login", 8, 600);
    return no(401, "That username or password is not right.");
  } catch (e) { console.error(e); return no(502, "Login did not work. Try again in a minute."); }
}
/** Change the password. */
export const PUT = (r: Request) => forShop(r, async () => {
  if (await tooMany(r, "login", 8, 600, 0)) return no(429, "Too many wrong tries. Wait ten minutes, then try again.");
  const b = await body(r, 2000), old = typeof b?.old === "string" ? b.old.slice(0, 200) : "", next = typeof b?.next === "string" ? b.next : "";
  if (next.length < 10 || next.length > 200) return no(400, "Use at least 10 characters for the new password.");
  if (await changePassword(old, next)) return yes({ in: true });
  await tooMany(r, "login", 8, 600);
  return no(400, "The current password is not right.");
});
export async function DELETE(r: Request) {
  if (!sameSite(r)) return new Response(null, { status: 403 });
  await signOut();
  return yes({ in: false });
}
