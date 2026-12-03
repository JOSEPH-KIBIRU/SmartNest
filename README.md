# SmartNest

Kenyan online store for fashion, electronics, phones, computers, beauty and
home essentials. English-only, product-first storefront built with Next.js App
Router and Convex, with server-rendered product and category pages so search
engines and social previews see the full content.

## Stack

- Next.js 16 (App Router, server components, metadata API)
- React 19 + Tailwind CSS 4
- GSAP + ScrollTrigger (scroll-driven clothing rail)
- Convex 1.5x (database, functions, components)
- Convex Auth 2.x (email + password)
- Resend (email validation and password recovery)
- Cloudinary (product images)
- Vitest (unit tests)

## Routes

Public, indexable and server-rendered:

- `/` home
- `/products`
- `/new-arrivals`
- `/deals`
- `/rack` interactive clothing rack
- `/category/[slug]`
- `/product/[slug]` (legacy product ids still resolve)

Private or client-only, marked `noindex` and blocked in `robots.txt`:

- `/cart`, `/checkout`, `/order-success`
- `/orders`, `/account`, `/favorites`
- `/login`, `/validate-email`, `/reset-password`
- `/admin/*`
- `/search`

## Getting started

```bash
npm install
npx convex login        # first time only
npx convex dev          # backend watch + codegen, keep running
npm run dev             # Next.js on http://localhost:3000
```

Environment variables in `.env.local`:

```bash
VITE_CONVEX_URL=...                 # legacy, still used by some scripts
NEXT_PUBLIC_CONVEX_URL=...          # required by Next/Convex
NEXT_PUBLIC_SITE_URL=https://smart-nest-mu.vercel.app
RESEND_API_KEY=...
ADMIN_EMAIL=...
```

Convex deployment environment (set with `npx convex env set`):

```bash
RESEND_API_KEY
SENDER_EMAIL
SENDER_NAME
SITE_URL            # http://localhost:3000 in dev
ADMIN_EMAIL
```

`SENDER_EMAIL` must be an address on a domain verified in Resend. The
`onboarding@resend.dev` sender only delivers to the Resend account owner.

## Seeding and admin

```bash
npx convex run categories:seedCatalog
npx convex run products:seed
npx convex run products:seedFashionDemo
npx convex run products:seedClothingRail
npx convex run products:syncRackPhotos
```

`categories:seedCatalog` creates or updates the full 60+ category tree
(fashion, electronics, phones, computers, home, beauty, baby, appliances,
supermarket, sports and automotive). `products:seedFashionDemo` adds the demo
fashion pieces used by the homepage clothing rail, and
`products:seedClothingRail` adds five colour variants for each garment type
(jackets, shirts, t-shirts, pants, dresses, hoodies), and
`products:syncRackPhotos` updates existing demo rows to the current photo set
and matching product names.

Sign up through `/login`, validate the email, then promote the account:

```bash
npx convex run users:bootstrapAdmin '{"userId":"<users id>"}'
```

Or set `role` to `"admin"` on the user document in the Convex dashboard.

## SEO implementation

- Server-rendered product/category HTML with `generateMetadata`.
- Unique product slugs with canonical URLs; old ids redirect canonically.
- Product JSON-LD: price, KES currency, availability, brand, condition.
- Organization, WebSite + SearchAction, BreadcrumbList and CollectionPage schema.
- Category `ItemList` structured data.
- Dynamic `sitemap.xml` and `robots.txt` generated from Convex data.
- Open Graph and Twitter cards with product images.
- Single H1 per page, breadcrumbs and related-product internal links.
- Private pages excluded from indexing.
- `next/image` for optimized product images.

Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to add the Search Console meta tag.

## Admin product fields

Products support `brand`, `condition` (`new`, `refurbished`, `used`), optional
`metaTitle` / `metaDescription`, and automatic slug generation. Use the admin
product form to set the brand and condition.

## Adding products and categories

The catalogue uses a two-level tree: top-level departments (Fashion,
Electronics, Phones & Tablets, Computers & Laptops, Home & Kitchen, Beauty &
Health, Baby & Kids, Appliances, Supermarket, Sports & Outdoors, Automotive)
and child categories such as Women's Clothing, Laptops, Smartphones, TVs &
Audio, Shoes and Cookware.

Add products from `/admin/products`. Slugs are generated from the product name;
category pages, sitemap and metadata update automatically.

For larger catalogues, use the bulk importer. Copy
`data/products.example.json` to `data/products.json`, edit the entries (set
`isActive` to `true` and replace the images), then run:

```bash
npm run import:products data/products.json
```

Each item names its category by `categorySlug`; slugs are generated on import.
Two sample laptops are active in the demo catalogue and can be replaced or
deleted from the admin.

## Clothing rail (GSAP)

The homepage includes an interactive clothing rail inspired by premium fashion
storefronts. Garment cut-outs hang from hangers on a metal rail. Tabs switch
between **Shirts, T-Shirts, Pants, Jeans, Jackets, Hoodies and Dresses**, and
each tab shows the live products in that category.

GSAP ScrollTrigger moves the rail horizontally and tilts the cards as the
section scrolls; changing tabs animates the new garments in, and the “NEW IN
FASHION” letters reveal on scroll. On mobile the rail becomes a native
horizontal scroller, and `prefers-reduced-motion` disables the motion.

The rail reads products with a `garmentType`, so real clothing products with
that field automatically appear. The 30 demo garments use real flat-lay product
photos prepared as transparent PNG cut-outs in `public/rail/`. White garments
are tinted to the named colour while keeping their fabric folds; the varsity
jackets are real two-tone colourways.

Demo photo source: Printful's public product catalogue. These are placeholders
for the demo catalogue, not SmartNest stock; replace them with your own product
photography before launch. Regenerate the cut-outs with
`scripts/prepare-rack-photos.ps1` (download + background removal + tint); the
background-removal step uses
`npm install --no-save @imgly/background-removal-node`.

## Interactive clothing rack (`/rack`)

`/rack` is the full-size rack experience. It reads `racks:getRack`, which groups
active products by their garment type or clothing category, so there are no
hardcoded product records in the UI. Shoppers can:

- switch racks (shirts, t-shirts, pants, jeans, jackets, hoodies, dresses);
- select a garment and watch it lift forward from the rail with GSAP;
- turn the piece front to back, using a second product image when one exists;
- move to the previous or next garment with buttons, arrow keys or Esc;
- choose size and colour, then add to the existing cart and checkout.

Components live in `src/components/rack/`: `ClothingRack`, `ClothingRackItem`,
`RackRail`, `SelectedGarment`, `GarmentDetails`, `RackNavigation` and
`GarmentViewToggle`. Add real stock to the matching category (or set the
product's `garmentType` in admin) and it joins the rack automatically.

## SEO status

Lighthouse against the production build of a product page:

- Performance: not audited here
- Accessibility: 100
- Best Practices: 100
- SEO: 100

The remaining competitive gap is catalogue depth and backlinks, not technical
SEO.

## Deployment

1. Deploy Convex production: `npx convex deploy`.
2. Set the production Convex env vars (`SENDER_EMAIL` on a verified domain,
   `SITE_URL=https://smart-nest-mu.vercel.app`). Swap in
   `https://smartnest.co.ke` once that domain is connected.
3. Deploy the Next app to Vercel (or any Next-compatible host).
4. Set `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_SITE_URL` in the host.
   `next.config.mjs` provides public fallback URLs so preview builds still
   succeed before the Vercel environment variables are configured; production
   env vars always take precedence.
5. Verify the domain in Resend.
6. Submit `https://smart-nest-mu.vercel.app/sitemap.xml` in Google Search
   Console. Update this to the custom domain after it is connected.

## Scripts

```bash
npm run dev      # Next dev
npm run build    # production build
npm run start    # production server
npm test         # Vitest
npx convex dev   # backend watch + codegen
```

## Current limitations

- Checkout is cash on delivery; no payment provider yet.
- Cloudinary uploads use an unsigned preset; restrict it in the dashboard.
- No product reviews, coupons or delivery zones yet.
- Catalogue depth still needs real computer inventory and buying-guide content
  to compete for broad keywords.
- Only pricing has automated tests.
