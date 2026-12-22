import { BagProvider } from "@/components/Bag";
import { CatalogueProvider, Notice } from "@/components/Catalogue";
import { BagDrawer } from "@/components/BagDrawer";
import { Follow, SocialLinks } from "@/components/Follow";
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
import { page } from "@/lib/order";
import { readSettings } from "@/lib/settings-store";
import { helloMessage, shop, waLink } from "@/lib/shop";

const order = [
  ["Place your order", "Choose colours and sizes, add your name and WhatsApp number, and place the order. You get an order number."],
  ["Send it on WhatsApp", "The whole order is already written. Press send and it reaches the shop."],
  ["We confirm", "We check stock and reply with the total and how to pay. Your order page then shows it as confirmed."],
  ["Collect or get it delivered", "Pick it up in G-9 Markaz or have it sent to you. We message you when it is ready."],
];
const faqs = [
  ["Is my order confirmed when I place it?", "Not yet. It is confirmed when the shop replies on WhatsApp with the total. You can follow it on your order page."],
  ["How do I pay?", "On WhatsApp, after we confirm your order. We send the payment details in the chat. This website never asks for card or bank details."],
  ["Can I see real photos before I buy?", "Yes. Ask on WhatsApp and we will send photos of the exact piece."],
  ["Which abaya length should I take?", "Send us your height, and your shoulder-to-floor measurement if you have it. We will suggest a length."],
  ["I leave for Umrah soon. What should I do?", "Tell us your travel date in your message, or come to the shop. It is the quickest way to get everything together."],
];

/** Saving in /admin rebuilds this page at once. This is only a safety net, in seconds. */
export const revalidate = 300;

export default async function Home() {
  const settings = await readSettings();
  return (
    <CatalogueProvider settings={settings}><BagProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Notice />
      <Header />
      <main id="main">
        <section className="hero" id="top">
          <div className="hero-pics">
            <img src="/img/hero-women.webp" srcSet="/img/hero-women-s.webp 648w, /img/hero-women.webp 1080w" sizes="(max-width: 860px) 60vw, 34vw" alt="Three women in embroidered abayas and hijabs" width={1080} height={1506} fetchPriority="high" />
            <img src="/img/hero-man.webp" srcSet="/img/hero-man-s.webp 504w, /img/hero-man.webp 840w" sizes="(max-width: 860px) 40vw, 24vw" alt="Man in a white thobe and embroidered cap" width={840} height={1235} />
            <span className="curtain" aria-hidden="true" />
          </div>
          <div className="wrap hero-t">
            <p className="urdu" lang="ur" dir="rtl">عمرہ کا سارا سامان، ایک ہی دکان پر</p>
            <h1>Everything for your Umrah, from one shop</h1>
            <p className="lede">Abayas, burqas, thobes, ihram and all the small things, from our shop in G-9 Markaz, Islamabad.</p>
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
      <Follow />
      <footer className="foot">
        <div className="wrap foot-in">
          <div><Logo tone="light" /><p>Abayas, burqas, menswear and Umrah essentials in G-9 Markaz, Islamabad.</p></div>
          <nav aria-label="Footer"><a href="#studio">3D view</a><a href="#shop">Shop</a><a href="#guide">Umrah guide</a><a href="#packing">Packing list</a><a href="#visit">Visit us</a><a href={page("order")}>Your orders</a></nav>
          <div className="foot-c">
            <a href={waLink(helloMessage)} target="_blank" rel="noopener noreferrer">WhatsApp {shop.phoneDisplay}</a>
            <a href={shop.mapsUrl} target="_blank" rel="noopener noreferrer">Google Maps</a>
            <SocialLinks />
          </div>
        </div>
      </footer>
      <ProductView />
      <BagDrawer />
    </BagProvider></CatalogueProvider>
  );
}
