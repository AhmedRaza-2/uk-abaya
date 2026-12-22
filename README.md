# UK Abaya

Website for UK Abaya, G-9 Markaz, Islamabad. Next.js, React, TypeScript and Motion. The shop runs it from `/admin`: products, photos, orders, discounts and reports. Customers order on the site and confirm on WhatsApp. No card or bank details are ever asked for.

## Run on your laptop

Install [Node.js](https://nodejs.org) 22 or newer and [Git](https://git-scm.com), then in a terminal:

```bash
git clone https://github.com/AhmedRaza-2/uk-abaya.git
cd uk-abaya
npm install
npm run dev        # http://localhost:3000 and http://localhost:3000/admin
```

- **Get the latest version:** `git pull`
- **Send your changes to GitHub:** `git add -A`, `git commit -m "what changed"`, `git push`. Once Vercel is connected to the repository, every push goes live by itself.
- **Test data:** products, photos and orders you add on the laptop are saved in the `data` folder there. Git ignores that folder, so customer details never reach the public repository, and test orders never mix with the live shop.
- **Photos that belong to the code** are in `public/img`.

Checks: `npm run lint`, `npm run typecheck`, `npm run build`.

## Deploy to Vercel

1. Import the repository at vercel.com/new.
2. In the project open Storage, add Upstash for Redis, connect it to the project and redeploy. Vercel fills in `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Products, photos, orders and the changed password are all kept there.

Without step 2 the website still works and orders still arrive on WhatsApp, but `/admin` cannot save. With a custom domain, set `NEXT_PUBLIC_SITE_URL` to it, for example `https://ukabaya.pk`.

## Change things

| What | Where |
| --- | --- |
| Phone, WhatsApp, hours, address, social links | `lib/shop.ts` |
| Products, prices, abaya colours | `lib/products.ts` |
| Umrah guide and packing list | `lib/guide.ts` |
| Colours and type | top of `app/globals.css` |

## Admin panel

`/admin` asks for a username and password.

- **Orders:** every order placed on the website, on any phone. Confirm, mark as paid, sent or completed, add a courier number or a private note, print a bill, search. Checks for new orders every 30 seconds.
- **Products:** add, edit, copy, hide or delete. Up to 8 photos each, cropped and made smaller in the browser. Colours, sizes, categories, price and old price, stock. Products that came with the site can be edited and hidden.
- **Discounts:** codes for a percentage or an amount, with a smallest order and a last day.
- **Reports:** sales, best sellers, months, and a CSV file for Excel.
- **Shop details:** heading, message at the top, delivery charge, free delivery, payment text, social links, password.

A save shows on the website at once. If two people edit at the same time, the second is asked to reload, so nothing is overwritten.

**Password:** this repository is public, so `lib/admin-auth.ts` holds only a one-way hash. Change the password in Shop details. If it is forgotten, set `ADMIN_USER` and a new `ADMIN_PASSWORD` in Vercel under Settings, Environment Variables, then redeploy.

**Storage:** `lib/store.ts` is the only file that reads and writes data. On Vercel it uses Upstash Redis. On your own computer or a single server it uses the `data` folder. Keep that folder private and back it up.

## Products in the code

**Options:** each product lists its own `options` (colour, length, size, beads). They are starting values, so check them against real stock. The first value is preselected. Every choice goes into the WhatsApp message.

**Photos:** put a 4:5 WebP (800 x 1000) in `public/img` as `name.webp` and a small copy (480 x 600) as `name-s.webp`, then use `name` as `image`. Products marked `photo: "style"` use stock photos and should be replaced with shop photos, then marked `photo: "shop"`. `shots` gives a colour its own picture. Remove `wide` from a product if you have no landscape picture.

**Social links:** `shop.social` in `lib/shop.ts` holds placeholder handles that open each app's front page. Replace them with the real profiles.

**3D view:** `components/Studio.tsx` is the section, `components/studio/scene.ts` the three.js scene. It loads only when the section is on screen, and each garment only when it is chosen. The JSON files are cloth simulations made in Blender, read by `cloth.ts`. The Umrah scenes are in `components/journey/scene.ts`. Without WebGL, a photo and flat drawings are shown instead.

## How orders work

1. The customer places an order. The server checks that each item is on sale, takes prices and discount from the shop's settings, and saves it. The customer gets a number such as `UK-7F3K2` and a ready WhatsApp message.
2. The shop opens the order in `/admin`, checks prices and delivery, and presses "Confirm order and tell customer". WhatsApp opens with the reply written.
3. The customer follows the order at `/order`. The link holds a secret key. On another phone they can find it with the order number and their phone number.

If the storage cannot be reached, the whole order travels inside the WhatsApp link instead, so it is not lost.

Orders hold names, phone numbers and addresses. `/privacy` tells customers this. Delete an order in `/admin` when someone asks.

## Credits

Street map geometry from OpenStreetMap contributors (ODbL). Fonts: Reem Kufi, Instrument Sans, Amiri, Noto Nastaliq Urdu (SIL Open Font License).

Stock photos from Pexels (free for commercial use), pexels.com/photo/ID: 41370817, 32097420, 9108863, 35491620, 13271410, 9108786, 40424712, 39165306, 9816886, 8692315, 5281463, 8894700, 7179971, 18295413, 41370496, 41370652, 41370822, 29188546, 34721670, 34721677, 17879732, 27203218, 29264299, 36584500, 8422445, 15751052, 8911858, 19691953, 13791248, 8748711, 15751104, 15752066, 7249704, 13776526, 13791331, 35324630, 8764257, 6368464, 19298248, 19298228, 36211965, 7129747, 33952751, 35562718, 5746063, 9594142, 112285, 17155333, 7249294, 8526255, 35344027, 35263645, 35324626, 7249214, 8911826, 8422398, 13791251, 18494661, 9218394, 13311029, 8164529, 16150312, 7957074. The people pictured do not endorse the shop.
