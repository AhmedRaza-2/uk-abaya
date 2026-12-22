import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { shop, siteUrl } from "@/lib/shop";
import "./globals.css";

const display = localFont({ src: "../fonts/ReemKufi.woff2", variable: "--f-display", weight: "400 700", display: "swap" });
const body = localFont({ src: "../fonts/InstrumentSans.woff2", variable: "--f-body", weight: "400 700", display: "swap" });
const urdu = localFont({ src: "../fonts/Nastaliq.woff2", variable: "--f-urdu", weight: "400 700", display: "swap", adjustFontFallback: false });
const arabic = localFont({ src: "../fonts/Amiri.woff2", variable: "--f-arabic", display: "swap", preload: false, adjustFontFallback: false });

const title = "UK Abaya | Abayas and Umrah essentials in G-9 Markaz, Islamabad";
const description = "Abayas, burqas, hijabs, thobes, ihram and Umrah essentials from UK Abaya in G-9 Markaz (Karachi Company), Islamabad. See them in 3D and order on WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title, description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "en_PK", siteName: shop.name, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "UK Abaya, abayas and Umrah essentials" }] },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#f3f2f0", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org", "@type": "ClothingStore", name: shop.name, url: siteUrl, image: `${siteUrl}/og.jpg`,
  telephone: "+923335625519", hasMap: shop.mapsUrl,
  address: { "@type": "PostalAddress", streetAddress: "G-9 Markaz (Karachi Company)", addressLocality: "Islamabad", addressCountry: "PK" },
  geo: { "@type": "GeoCoordinates", latitude: shop.geo.lat, longitude: shop.geo.lng },
  openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "10:00", closes: "22:00" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${urdu.variable} ${arabic.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
