# Admin portal: backend handover

The admin portal is at `#/admin` (for example `http://localhost:5173/#/admin`). It is frontend only. Every read and write goes through **`src/lib/api.js`**, which saves to the browser's IndexedDB for now. To connect a backend, rewrite the functions in that file to call your server. Keep their names, arguments and return values, and no screen needs to change.

## What the admin can change

| Admin page | Data it edits |
|---|---|
| New Arrivals, Best Sellers, Festive Special, Essentials | Which products a collection shows, in order (`collections`) |
| About Us | `about`, `aboutImages` and `testimonials` |
| Products | Every field of every product (`products`), including whether it's shown on the website |
| Stock | Pieces left in each size of each product (`stock` on each product) |

Festive Special is the `zari` collection: the header's "Festive Special" link goes to `/shop/zari`.

## Calls to implement

All functions are `async`.

| Function | Does | Returns |
|---|---|---|
| `getSession()` | Who is signed in | `{ email }` or `null` |
| `signIn(email, password)` | Signs in. **Must check the password.** The local version accepts anything. Throw an `Error` with a readable message on failure; the login form shows it. | `{ email }` |
| `signOut()` | Signs out | nothing |
| `loadContent()` | All saved content (shape below), or `null` if nothing was ever saved | content or `null` |
| `saveProduct(product)` | Creates the product if its `slug` is new, otherwise replaces it | nothing |
| `deleteProduct(slug)` | Deletes it and removes it from every collection list | nothing |
| `saveCollection(slug, productSlugs)` | Sets a collection's products, in order | nothing |
| `resetCollection(slug)` | Forgets the saved list so the collection is built from product categories again | nothing |
| `saveAbout({ about, aboutImages, testimonials })` | Saves the About Us page | nothing |
| `uploadImage(file)` | Stores an image file | its public URL |
| `resetAll()` | Throws away every saved change (button on the Overview page) | nothing |

After each save, the admin calls `loadContent()` again and applies the result to the storefront. Any thrown `Error` shows as a red message.

`loadContent()` also runs once when the **storefront** opens (`src/main.jsx`), before the first render, so the public site shows saved content. That call must work without signing in. Only the write calls need an admin session.

## Content shape

```js
{
  products: Product[],                   // every product, including colour variants
  collections: { [slug]: string[] },     // only collections whose list was edited
  about: { ... },                        // same shape as `about` in src/data/site.js
  aboutImages: { hero, a, c, wide, ... },// image URLs, same shape as in site.js
  testimonials: [{ quote, name, place }]
}
```

A `Product` is one entry of `src/data/products.json`:

```js
{
  id, slug, name, sku,
  summary, description,           // plain text; "Fabric: …" lines become the specs table
  price, mrp,                     // rupees, whole numbers
  inStock,                        // boolean, worked out by the admin from `stock`
  sizes: ["M", "L", "XL"],
  stock?: { M: 3, L: 0 },         // pieces left per size; a size with no entry isn't counted yet
  hidden?: true,                  // switched off in the admin: not shown anywhere on the store
  categories: ["ikat", "shirts"], // decides which shop pages list it
  colour,                         // usually null
  images: [{ card, large, alt }], // card ≈ 600px wide, large = full size; first is the main photo
  rating, reviews,
  variantOf?, variants?,          // colour variants: child points to parent slug, parent lists children
  url?                            // old wovenwhale.com address, unused by the admin
}
```

`slug` is the product's ID in URLs, collection lists and customers' bags. The admin doesn't let it change after a product is created. New products get `id` = highest existing + 1. The server may assign its own.

## Notes

- **Stock.** The admin saves the counts it shows; it doesn't take stock away when an order is placed. That has to happen on the server when an order is confirmed: reduce `stock[size]`, and set `inStock` to false once every size is at 0. The store blocks sizes at 0 and caps the bag at the count, but the server must still check stock when an order comes in, because two customers can buy the last piece at the same time.
- **Hidden products** are left out by the store itself (`!p.hidden` in `src/lib/catalog.js`). The public `loadContent()` could also leave them out, but the admin needs them, so either return them only to signed-in admins or keep returning them to everyone.

- Uploaded images currently become data URLs (shrunk to 1600px) inside the content. With a backend, `uploadImage` should store the file and return a normal URL. Set `card` and `large` to the same URL, or to two sizes if your storage makes thumbnails.
- The bundled files in `src/data/` stay as the starting data. Seed the database from them once.
- The local storage code at the bottom of `api.js` (`update`, `db`, `idbGet`, `idbSet`) and the `products.json` and `site.js` imports at the top of that file can be deleted once the backend is in place.
