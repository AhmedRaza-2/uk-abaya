# UK Abaya

Website for UK Abaya, G-9 Markaz, Islamabad. Next.js, React, TypeScript and Motion. Orders go to the shop's WhatsApp, so the site holds no customer or payment data.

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

## Admin panel

`/admin` asks for a username and password. It has three pages:

- **Orders:** confirm orders that arrive on WhatsApp.
- **Products and prices:** price, crossed-out old price, in stock, and show or hide, for every product.
- **Shop details:** a message at the top of the website, the usual delivery charge, and the social links.

A save shows on the website at once.

**Password:** this repository is public, so `lib/admin-auth.ts` holds only a one-way hash. To choose your own login, set `ADMIN_USER` and `ADMIN_PASSWORD` in Vercel under Settings, Environment Variables, then redeploy. Use a long password that is not used anywhere else.

**Storage:** Vercel cannot write to its own disk. In the Vercel project open Storage, add Upstash for Redis, connect it to this project and redeploy. Vercel fills in `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Without it the website works, but `/admin` cannot save prices. On your own computer or server, changes are kept in `data/settings.json`.


**Options:** each product lists its own `options` (colour, length, size, beads). They are starting values, so check them against real stock. The first value is preselected. Every choice goes into the WhatsApp message.

**Photos:** put a 4:5 WebP (800 x 1000) in `public/img` as `name.webp` and a small copy (480 x 600) as `name-s.webp`, then use `name` as `image`. Products marked `photo: "style"` use stock photos and should be replaced with shop photos, then marked `photo: "shop"`. `shots` gives a colour its own picture. Remove `wide` from a product if you have no landscape picture.

**Social links:** `shop.social` in `lib/shop.ts` holds placeholder handles that open each app's front page. Replace them with the real profiles.

**3D view:** `components/Studio.tsx` is the section, `components/studio/scene.ts` the three.js scene. It loads only when the section is on screen, and each garment only when it is chosen. The JSON files are cloth simulations made in Blender, read by `cloth.ts`. The Umrah scenes are in `components/journey/scene.ts`. Without WebGL, a photo and flat drawings are shown instead.

## How orders work

1. The customer places an order in the bag. It gets a number such as `UK-7F3K2`, is saved on their device, and is sent to the shop on WhatsApp. The message ends with a link to `/admin`.
2. The shop taps that link. `/admin` lists the order. Enter the prices, delivery charge and payment details, then press "Confirm order and tell customer". WhatsApp opens with the reply already written.
3. The customer's link opens `/order`, which shows the order as confirmed. "Sent" and "Completed" work the same way.

Orders are not kept on a server. An order travels inside the link after `#`, which browsers do not send to the server, and is stored in the browser that opened it. This means:

- `/admin` shows only orders opened in that browser. Use one phone or computer for the shop, and do not clear its browsing data.
- Links are not signed, so a customer could make a page that says "confirmed". The shop's own list and WhatsApp chat are the record.
- For several staff, shared order lists or online payment, keep orders in a database. `lib/order-store.ts` is the only file that reads and writes orders.

## Credits

Street map geometry from OpenStreetMap contributors (ODbL). Fonts: Reem Kufi, Instrument Sans, Amiri, Noto Nastaliq Urdu (SIL Open Font License).

Stock photos from Pexels (free for commercial use), pexels.com/photo/ID: 7249286, 36584500, 20404749, 8422445, 15751052, 8911858, 19691953, 13791248, 16303976, 8748711, 36765972, 34201019, 7249735, 15751104, 15752066, 7249704, 7249371, 13776526, 13791331, 35324630, 36058467, 8764257, 6368464, 19298248, 19298228, 36211965, 7129747, 35187732, 12285429, 5416864, 16001638, 33952751, 35562718, 35491615, 8692288, 5746063, 9594142, 112285, 17155333, 7249294, 8526255, 35344027, 35263645, 35324626, 7249214, 8911826, 32279506, 8422398, 13791251, 31655420, 18494661, 9218394, 20434767, 31841238, 13311029, 8164529, 16150312, 7957074. The people pictured do not endorse the shop.
