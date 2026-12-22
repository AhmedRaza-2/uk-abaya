"use client";
import { useCatalogue } from "./Catalogue";
import { Facebook, Instagram, TikTok } from "./Icons";

const icon = { Instagram: <Instagram />, Facebook: <Facebook />, TikTok: <TikTok /> };
const pics = ["abaya-emerald", "thobe-collar", "abaya-stripe", "gown-lilac", "cap", "kaftan-taupe"];

/** Footer links. */
export function SocialLinks() {
  return useCatalogue().social.map((s) => <a key={s.app} href={s.href} target="_blank" rel="noopener noreferrer">{s.app} {s.handle}</a>);
}

export function Follow() {
  const { social } = useCatalogue();
  return (
    <section className="follow" aria-labelledby="follow-h">
      <div className="follow-pics" aria-hidden="true">{pics.map((p) => <img key={p} src={`/img/${p}-s.webp`} alt="" width={480} height={600} loading="lazy" decoding="async" />)}</div>
      <div className="wrap follow-in">
        <h2 id="follow-h">Follow the shop</h2>
        <ul>{social.map((s) => <li key={s.app}><a href={s.href} target="_blank" rel="noopener noreferrer">{icon[s.app]}<span><strong>{s.app}</strong>{s.handle}</span></a></li>)}</ul>
      </div>
    </section>
  );
}
