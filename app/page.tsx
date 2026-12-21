import { BagProvider } from "@/components/Bag";
import { BagDrawer } from "@/components/BagDrawer";
import { Guide } from "@/components/Guide";
import { Header } from "@/components/Header";
import { WhatsApp } from "@/components/Icons";
import { Logo } from "@/components/Logo";
import { OpenNow } from "@/components/OpenNow";
import { Packing } from "@/components/Packing";
import { ProductView } from "@/components/ProductView";
import { Rail } from "@/components/Rail";
import { Shop } from "@/components/Shop";
import { Studio } from "@/components/Studio";
import { Visit } from "@/components/Visit";
import { helloMessage, shop, waLink } from "@/lib/shop";

const order = [
  ["Build your list", "Pick colours and lengths, look at pieces in 3D, and add them to your bag."],
  ["Send it on WhatsApp", "Your list arrives ready typed. We check stock and reply with prices and photos."],
  ["Pay and receive", "Agree payment with us in the chat, then collect from G-9 Markaz or arrange delivery."],
];
const faqs = [
  ["How do I pay?", "On WhatsApp, after we confirm your order. We send the payment details in the chat. This website never asks for card or bank details."],
  ["Can I see real photos before I buy?", "Yes. Ask on WhatsApp and we will send photos of the exact piece."],
  ["Which abaya length should I take?", "Send us your height, and your shoulder-to-floor measurement if you have it. We will suggest a length."],
  ["I leave for Umrah soon. What should I do?", "Tell us your travel date in your message, or come to the shop. It is the quickest way to get everything together."],
];

export default function Home() {
  return (
    <BagProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <section className="hero" id="top">
          <picture>
            <source media="(max-width: 860px)" srcSet="/img/hero-m.webp" width={960} height={1200} />
            <img src="/img/hero.webp" alt="White ihram cloths, a tasbih and a rolled prayer mat on marble, beside a fall of aubergine fabric" width={2000} height={1125} fetchPriority="high" />
          </picture>
          <span className="curtain" aria-hidden="true" />
          <div className="wrap hero-t">
            <p className="urdu" lang="ur" dir="rtl">عمرہ کا سارا سامان، ایک ہی دکان پر</p>
            <h1>Everything for your Umrah, from one shop</h1>
            <p className="lede">Abayas, hijabs, ihram, tasbih and janamaz, from our shop in G-9 Markaz, Islamabad.</p>
            <div className="row">
              <a className="btn btn-solid" href="#shop">Shop the collection</a>
              <a className="btn btn-line" href={waLink(helloMessage)} target="_blank" rel="noopener noreferrer"><WhatsApp />Ask on WhatsApp</a>
            </div>
            <p className="hero-open"><OpenNow /></p>
          </div>
        </section>
        <Studio />
        <Shop />
        <Rail />
        <Guide />
        <Packing />
        <section className="order" aria-labelledby="order-h">
          <div className="wrap">
            <h2 id="order-h">How ordering works</h2>
            <ol>{order.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
          </div>
        </section>
        <Visit />
        <section className="faq" aria-labelledby="faq-h">
          <div className="wrap faq-in">
            <h2 id="faq-h">Common questions</h2>
            <div>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </div>
        </section>
      </main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div><Logo tone="light" /><p>Abayas, hijabs and Umrah essentials in G-9 Markaz, Islamabad.</p></div>
          <nav aria-label="Footer"><a href="#studio">3D view</a><a href="#shop">Shop</a><a href="#guide">Umrah guide</a><a href="#packing">Packing list</a><a href="#visit">Visit us</a></nav>
          <div className="foot-c">
            <a href={waLink(helloMessage)} target="_blank" rel="noopener noreferrer">WhatsApp {shop.phoneDisplay}</a>
            <a href={shop.mapsUrl} target="_blank" rel="noopener noreferrer">Google Maps</a>
            {shop.social.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
          </div>
        </div>
      </footer>
      <ProductView />
      <BagDrawer />
    </BagProvider>
  );
}
