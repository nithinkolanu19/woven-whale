// Puts content saved in the admin into the storefront's data.
import rawProducts from "../data/products.json";
import { about, aboutImages, announcement, gram, heroSlides, homeColours, homeSections, testimonials, checkout } from "../data/site.js";
import { loadContent } from "./api.js";
import { colourFamilies } from "../data/colours.js";
import { refreshCatalog } from "./catalog.js";

// Reviews that ship with the site, kept before saved content replaces the
// product list, so a copy saved before they were added still shows them.
const bundledReviews = new Map(rawProducts.filter((p) => p.reviewList?.length).map((p) => [p.slug, structuredClone(p.reviewList)]));

// The storefront sections the admin can curate.
export const editableCollections = [
  { slug: "new-arrivals", label: "New Arrivals", where: "The “New In” row on the home page (first 12) and the New Arrivals page." },
  { slug: "best-sellers", label: "Best Sellers", where: "The “Most Loved” row on the home page, the Best Sellers page." },
  { slug: "zari", label: "Festive Special", where: "The Festive Special page. It is the same page as Zari in the Shop All menu." },
  { slug: "essentials", label: "Essentials", where: "The Essentials page." },
  { slug: "work", group: "occasion", label: "Work", where: "The Work tile on the home page and the Work page." },
  { slug: "weekend", group: "occasion", label: "Weekend", where: "The Weekend tile on the home page and the Weekend page." },
  { slug: "festive", group: "occasion", label: "Festive", where: "The Festive tile on the home page and the Festive page. Not the same page as Festive Special in the header." },
];

// The colour lists in Shop by colour. Kept out of editableCollections so they
// don't crowd the section lists on the Products pages.
export const colourSections = colourFamilies.map((f) => ({
  slug: `colour-${f.slug}`,
  group: "colour",
  label: f.name,
  swatch: f.swatch,
  where: `The ${f.name} tab in Shop by colour on the home page and the ${f.name} Shirts page.`,
}));

export const findSection = (slug) => editableCollections.find((c) => c.slug === slug) || colourSections.find((c) => c.slug === slug);

const replaceObject = (target, next) => {
  for (const k of Object.keys(target)) delete target[k];
  Object.assign(target, structuredClone(next));
};

export function applyContent(doc) {
  if (!doc) return;
  const saved = structuredClone(doc.products).map((p) => (p.reviewList === undefined && bundledReviews.has(p.slug) ? { ...p, reviewList: structuredClone(bundledReviews.get(p.slug)) } : p));
  rawProducts.splice(0, rawProducts.length, ...saved);
  if (doc.about) replaceObject(about, doc.about);
  if (doc.aboutImages) replaceObject(aboutImages, doc.aboutImages);
  if (doc.heroSlides) heroSlides.splice(0, heroSlides.length, ...structuredClone(doc.heroSlides));
  if (doc.homeSections) Object.assign(homeSections, doc.homeSections);
  if (doc.gram) replaceObject(gram, doc.gram);
  if (doc.announcement) replaceObject(announcement, doc.announcement);
  if (doc.checkout) replaceObject(checkout, doc.checkout);
  if (doc.homeColours) homeColours.splice(0, homeColours.length, ...doc.homeColours);
  if (doc.testimonials) testimonials.splice(0, testimonials.length, ...structuredClone(doc.testimonials));
  refreshCatalog(doc.collections || {});
}

// Reads the saved content and applies it. Call after every admin save.
export async function reloadContent() {
  applyContent(await loadContent());
}
