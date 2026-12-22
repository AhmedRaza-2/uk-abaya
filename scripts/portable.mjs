// Turns the static export into a folder that runs from any path (relative URLs). Run after `npm run export`.
import { cp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
await rm("artifact", { recursive: true, force: true });
await cp("out/_next/static", "artifact/app/static", { recursive: true });
await cp("public/img", "artifact/img", { recursive: true });
const fix = (s) => s.replaceAll("/_next/", "./app/").replaceAll("/img/", "./img/");
const tidy = (h) => h.replace(/<link rel="(?:manifest|icon|canonical)"[^>]*>/g, "");
const html = tidy(fix(await readFile("out/index.html", "utf8")))
  .replace(/(<title>[^<]*<\/title>)/, '$1<meta name="claude:search" content="Website for UK Abaya, a shop in G-9 Markaz, Islamabad. See abayas, a burqa, a thobe and ihram in 3D, walk through Umrah around a 3D Kaaba, search the shop, place an order, send it on WhatsApp, and confirm it as the shop. Marble white, aubergine and gold.">');
await writeFile("artifact/index.html", html);
for (const p of ["order", "admin", "privacy"]) await writeFile(`artifact/${p}.html`, tidy(fix(await readFile(`out/${p}.html`, "utf8"))));
for (const f of await readdir("artifact/app", { recursive: true })) {
  const p = path.join("artifact/app", f);
  if (p.endsWith(".js")) await writeFile(p, fix(await readFile(p, "utf8")));
}
console.log("artifact/ ready");
