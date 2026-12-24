import rawProducts from "../data/products.json";
import curated from "../data/curated.json";
import { collections } from "../data/site.js";
import { colourCollections } from "../data/colours.js";

// rawProducts is replaced in place by applyContent() (lib/content.js) when the
// admin has saved changes; refreshCatalog() then rebuilds the lookups below.
export const allProducts = rawProducts;
let bySlug;
// Colour variants (e.g. "Black Linen Trousers") are reached through their parent.
export let products;
// Product order set in the admin for a collection (slug -> product slugs).
let collectionLists = {};

export function refreshCatalog(lists = collectionLists) {
  collectionLists = lists;
  bySlug = new Map(rawProducts.map((p) => [p.slug, p]));
  products = rawProducts.filter((p) => !p.variantOf && !p.hidden && p.price > 0);
}
refreshCatalog();

// Stock is counted per size in `stock` ({ M: 3, L: 0 }). A size with no count
// yet follows the product's overall `inStock`. Admins set both in the portal.
export const sizeLeft = (p, size) => (p.stock && Number.isFinite(p.stock[size]) ? p.stock[size] : null);
// Sizes in wearing order: S, M, L, XL… then waist sizes.
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "28", "30", "32", "34", "36", "38", "40", "42"];
export const sortSizes = (list) =>
  [...list].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });

export function sizeAvailable(p, size) {
  const n = sizeLeft(p, size);
  return n === null ? p.inStock : n > 0;
}

// The product as customers may see it: undefined when it's missing or switched off.
export const shopProduct = (slug) => {
  const p = bySlug.get(slug);
  return p && !p.hidden ? p : undefined;
};

export function getProduct(slug) {
  return bySlug.get(slug);
}

export function colourFamily(product) {
  const parent = product.variantOf ? bySlug.get(product.variantOf) : product;
  if (!parent?.variants?.length) return [];
  return [parent, ...parent.variants.map((s) => bySlug.get(s))].filter((p) => p && !p.hidden);
}

export function getCollection(slug) {
  return collections.find((c) => c.slug === slug) || colourCollections.find((c) => c.slug === slug);
}

const listed = (slugs) => slugs.map((s) => bySlug.get(s)).filter((p) => p && !p.variantOf && !p.hidden && p.price > 0);

// `original: true` ignores the admin's list and gives the collection as first built.
export function inCollection(slug, { original = false } = {}) {
  const c = getCollection(slug);
  if (!c || c.everything) return products;
  if (!original && collectionLists[slug]) return listed(collectionLists[slug]);
  if (c.products) return listed(c.products);
  if (c.exclude) {
    const out = new Set(c.exclude.flatMap((x) => inCollection(x)));
    return products.filter((p) => !out.has(p));
  }
  if (c.curated) return listed(curated[c.curated] || []);
  const { cats = [], name } = c.match || {};
  return products.filter((p) => p.categories.some((x) => cats.includes(x)) || (name && name.test(p.name)));
}

// Short weave label shown under each product name.
export function weaveOf(p) {
  const n = p.name.toLowerCase();
  const has = (c) => p.categories.includes(c);
  if (n.includes("zari")) return "Zari";
  if (n.includes("ikat") || has("ikat")) return "Handloom Ikat";
  if (n.includes("jamdani") || has("jamdani")) return "Jamdani";
  if (n.includes("kalamkari") || has("kalamkari")) return "Kalamkari";
  if (n.includes("kantha")) return "Kantha Thread";
  if (n.includes("mirror")) return "Mirror Work";
  if (n.includes("kurta")) return "Kurta";
  if (n.includes("trousers")) return "Linen Trousers";
  if (n.includes("linen")) return "Linen";
  if (n.includes("jacquard")) return "Jacquard Cotton";
  if (has("printed-shirt") || n.includes("print")) return "Printed Cotton";
  if (n.includes("handwoven") || has("handloom")) return "Handwoven Cotton";
  return "Cotton";
}

export function badgeOf(p) {
  if (!p.inStock) return { text: "Sold Out", tone: "muted" };
  if (p.categories.includes("sale")) return { text: "Clearance", tone: "rust" };
  if ((curated["best-sellers"] || []).slice(0, 6).includes(p.slug)) return { text: "Bestseller", tone: "indigo" };
  if ((curated["new-arrivals"] || []).slice(0, 8).includes(p.slug)) return { text: "New In", tone: "sand" };
  return null;
}

export const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const discount = (p) => (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);

export function search(q) {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  return products.filter((p) => `${p.name} ${weaveOf(p)} ${p.description || p.summary || ""}`.toLowerCase().includes(t));
}

export function related(p, n = 8) {
  const w = weaveOf(p);
  const same = products.filter((x) => x.slug !== p.slug && weaveOf(x) === w);
  const rest = products.filter((x) => x.slug !== p.slug && weaveOf(x) !== w);
  return [...same, ...rest].slice(0, n);
}

// Photos for the home page Instagram strip when none have been chosen in the admin.
export const defaultGramPhotos = () => products.slice(0, 6).map((p) => (p.images[2] || p.images[0]).card);
