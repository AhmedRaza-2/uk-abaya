import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { page, portable } from "@/lib/order";
import { shop, waLink } from "@/lib/shop";
export const metadata: Metadata = { title: "Privacy | UK Abaya", alternates: { canonical: "/privacy" } };
const parts = [
  ["What we keep", "When you place an order we keep your name, WhatsApp number, delivery address, date, note and the items you chose. We use them only to handle that order."],
  ["Who sees it", "The shop's staff, through a page with a password. If you send the order on WhatsApp, it is also in that chat. Our hosting and storage companies hold the data for us."],
  ["On your own device", "Your bag and your orders are saved in your browser so you can come back to them. Clearing your browsing data removes them. We use no advertising or tracking cookies."],
  ["Payment", "This website never asks for card or bank details. We send payment details on WhatsApp after we confirm your order."],
];
export default function Page() {
  return (
    <div className="desk">
      <header className="desk-top"><div className="wrap"><a href={portable ? "./index.html" : "/"} aria-label="UK Abaya home"><Logo /></a><a className="btn btn-line" href={page("order")}>Your orders</a></div></header>
      <main className="wrap desk-one plain">
        <h1>Privacy</h1>
        {parts.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}
        <section><h2>Ask us to delete an order</h2><p>Message {shop.phoneDisplay} with your order number and we will delete it from our list.</p>
          <a className="btn btn-solid" href={waLink("Assalam o alaikum UK Abaya, please delete the details of my order. My order number is: ")} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></section>
      </main>
    </div>
  );
}
