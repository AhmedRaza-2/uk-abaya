/** Everything about the business lives here. Change it once and the whole site follows. */
export const shop = {
  name: "UK Abaya",
  phoneDisplay: "+92 333 5625519",
  phoneHref: "tel:+923335625519",
  whatsapp: "923335625519",
  addressLines: ["G-9 Markaz (Karachi Company)", "Islamabad, Pakistan"],
  plusCode: "M2QJ+HH3 Islamabad",
  geo: { lat: 33.6888836, lng: 73.0314089 },
  /** 24-hour clock, Pakistan time. Source: Google Business Profile. */
  hours: { open: 10, close: 22, label: "10 AM to 10 PM" },
  rating: "5.0",
  mapsUrl:
    "https://www.google.com/maps/place/UK+Abaya/@33.6888836,73.0314089,17z/data=!4m6!3m5!1s0x38dfbf003a9f3b5b:0x381ca85184a6a0d!8m2!3d33.6888836!4d73.0314089!16s%2Fg%2F11z566vly0",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=33.6888836,73.0314089",
  /**
   * PLACEHOLDERS. The handles are made up and the links open each app's front page.
   * Put the shop's real handle and profile link here, for example https://www.instagram.com/yourshop/.
   */
  social: [
    { app: "Instagram", handle: "@ukabaya.demo", href: "https://www.instagram.com/" },
    { app: "Facebook", handle: "UK Abaya Demo", href: "https://www.facebook.com/" },
    { app: "TikTok", handle: "@ukabaya.demo", href: "https://www.tiktok.com/" },
  ],
} as const;

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const waLink = (message: string) =>
  `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`;

export const helloMessage =
  "Assalam o alaikum UK Abaya, I found you on your website and have a question.";
