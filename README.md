# UK Abaya

Website for UK Abaya, G-9 Markaz, Islamabad. Next.js, React, TypeScript and Motion. Orders go to the shop's WhatsApp, so there is no backend and no payment data.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

## Deploy to Vercel

Import the repository at vercel.com/new. No settings are needed. With a custom domain, set `NEXT_PUBLIC_SITE_URL` to it, for example `https://ukabaya.pk`.

## Change things

| What | Where |
| --- | --- |
| Phone, WhatsApp, hours, address, social links | `lib/shop.ts` |
| Products, prices, abaya colours | `lib/products.ts` |
| Umrah guide and packing list | `lib/guide.ts` |
| Colours and type | top of `app/globals.css` |

**Prices:** add `price: 4500` to a product and it shows on the card and in its window.

**Options:** each product lists its own `options` (colour, length, size, beads). They are starting values, so check them against real stock. The first value is preselected. Every choice goes into the WhatsApp message.

**Photos:** put a 4:5 WebP (800 x 1000) in `public/img` as `name.webp` and a small copy (480 x 600) as `name-s.webp`, then use `name` as `image`. Products marked `photo: "style"` use stock photos and should be replaced with shop photos, then marked `photo: "shop"`. `shots` gives a colour its own picture. Remove `wide` from a product if you have no landscape picture.

**3D view:** `components/Studio.tsx` is the section, `components/studio/scene.ts` the three.js scene. It loads only when the section is on screen. `abaya.json` and `ihram.json` are cloth simulations made in Blender; the tasbih and mat are built in code. A phone or browser without 3D shows a picture instead.

## Credits

Street map geometry from OpenStreetMap contributors (ODbL). Fonts: Reem Kufi, Instrument Sans, Amiri, Noto Nastaliq Urdu (SIL Open Font License).

Stock photos from Pexels (free for commercial use), pexels.com/photo/ID: 8526255, 35344027, 35263645, 35324626, 7249214, 8911826, 32279506, 8422398, 13791251, 31655420, 18494661, 9218394, 20434767, 31841238, 13311029, 8164529, 16150312, 7957074. The people pictured do not endorse the shop.
