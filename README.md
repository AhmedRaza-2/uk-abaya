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

**Prices:** add `price: 4500` to a product and it shows on the card.

**Photos:** put a 4:5 WebP (800 x 1000) in `public/img` and use its file name as `image`. Products marked `photo: false` use studio renders and should be replaced with shop photos. Remove `wide` from a product if you have no landscape picture.

## Credits

Street map geometry from OpenStreetMap contributors (ODbL). Fonts: Reem Kufi, Instrument Sans, Amiri, Noto Nastaliq Urdu (SIL Open Font License).
