// Turns the static export into a folder that runs from any path (relative URLs). Run after `npm run export`.
import { cp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
await rm("artifact", { recursive: true, force: true });
await cp("out/_next/static", "artifact/app/static", { recursive: true });
await cp("public/img", "artifact/img", { recursive: true });
const fix = (s) => s.replaceAll("/_next/", "./app/").replaceAll("/img/", "./img/");
let html = fix(await readFile("out/index.html", "utf8"));
html = html.replace(/<link rel="(?:manifest|icon|canonical)"[^>]*>/g, "")
  .replace(/(<title>[^<]*<\/title>)/, '$1<meta name="claude:search" content="Website for UK Abaya, a shop in G-9 Markaz, Islamabad. Turn an abaya, ihram, tasbih and janamaz in 3D, choose colours and lengths, follow a four-step Umrah guide, tick off a packing list, and send an order on WhatsApp. Marble white, aubergine and gold.">');
await writeFile("artifact/index.html", html);
for (const f of await readdir("artifact/app", { recursive: true })) {
  const p = path.join("artifact/app", f);
  if (p.endsWith(".js")) await writeFile(p, fix(await readFile(p, "utf8")));
}
console.log("artifact/ ready");
