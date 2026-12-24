/*
 * Admin data API: the only file that reads or writes saved content.
 *
 * There is no backend yet, so every function below saves to this browser
 * (IndexedDB). That lets the admin portal be built and tried end to end, but
 * changes stay on the computer that made them.
 *
 * To connect a backend, replace the body of each exported function with a
 * request to the server. Keep the names, arguments and return values, and
 * nothing else in the app needs to change. ADMIN.md in the project root
 * describes each call and the shape of the data.
 */
import defaultProducts from "../data/products.json";
import { about, aboutImages, announcement, gram, heroSlides, homeColours, homeSections, testimonials, checkout } from "../data/site.js";

/* ---------- sign-in ---------- */

const SESSION_KEY = "ww-admin-session";

// Returns { email } for the signed-in admin, or null.
export async function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

// Local stand-in: any email and password are accepted. The backend must check them.
export async function signIn(email, password) {
  if (!email || !password) throw new Error("Enter your email and password.");
  const session = { email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

/* ---------- content ---------- */

/*
 * Returns the saved content, or null when nothing has been changed yet (the
 * storefront then uses the data bundled in src/data/). Shape:
 * {
 *   products:     Product[]                  every product, in display order
 *   collections:  { [slug]: string[] }       product slugs, in order, for edited collections
 *   about:        object                     same shape as `about` in src/data/site.js
 *   aboutImages:  object                     same shape as `aboutImages` in src/data/site.js
 *   testimonials: { quote, name, place }[]
 *   homeSections: { voices: boolean }        home page sections shown (true) or hidden (false)
 *   heroSlides:   object[]                   same shape as `heroSlides` in src/data/site.js
 *   gram:         object                     same shape as `gram` in src/data/site.js
 *   announcement: object                     same shape as `announcement` in src/data/site.js
 *   homeColours:  string[]                   colour slugs shown, in order, in the home "Shop by colour" section
 *   checkout:     object                     same shape as `checkout` in src/data/site.js (delivery fee, coupons)
 * }
 */
export async function loadContent() {
  return (await idbGet(CONTENT_KEY)) ?? null;
}

// Creates the product when its slug is new, otherwise replaces it.
export async function saveProduct(product) {
  await update((doc) => {
    const i = doc.products.findIndex((p) => p.slug === product.slug);
    if (i >= 0) doc.products[i] = product;
    else doc.products.unshift(product);
  });
}

export async function deleteProduct(slug) {
  await update((doc) => {
    doc.products = doc.products.filter((p) => p.slug !== slug);
    for (const k of Object.keys(doc.collections)) doc.collections[k] = doc.collections[k].filter((s) => s !== slug);
  });
}

// Sets which products a collection shows, in order.
export async function saveCollection(slug, productSlugs) {
  await update((doc) => {
    doc.collections[slug] = productSlugs;
  });
}

// Goes back to the collection as first built from the product categories.
export async function resetCollection(slug) {
  await update((doc) => {
    delete doc.collections[slug];
  });
}

export async function saveAbout({ about, aboutImages, testimonials }) {
  await update((doc) => Object.assign(doc, { about, aboutImages, testimonials }));
}

// Saves the home page banner slides (same shape as `heroSlides` in src/data/site.js).
export async function saveHeroSlides(slides) {
  await update((doc) => {
    doc.heroSlides = slides;
  });
}

// Sets which colours the home page "Shop by colour" section shows, in order.
export async function saveHomeColours(slugs) {
  await update((doc) => {
    doc.homeColours = slugs;
  });
}

// Saves the thin bar above the header (same shape as `announcement` in src/data/site.js).
export async function saveAnnouncement(next) {
  await update((doc) => {
    doc.announcement = next;
  });
}

// Saves the home page Instagram section (same shape as `gram` in src/data/site.js).
export async function saveGram(next) {
  await update((doc) => {
    doc.gram = next;
  });
}

// Saves delivery charges and coupons (same shape as `checkout` in src/data/site.js).
export async function saveCheckout(next) {
  await update((doc) => {
    doc.checkout = next;
  });
}

// Shows or hides home page sections, e.g. { voices: false }.
export async function saveHomeSections(sections) {
  await update((doc) => {
    doc.homeSections = { ...(doc.homeSections || {}), ...sections };
  });
}

/*
 * Uploads an image and returns the URL to store. Local stand-in: shrinks the
 * picture to at most 1600px and keeps it inside the saved content as a data
 * URL. The backend should store the file and return its public URL.
 */
export async function uploadImage(file) {
  if (!file.type.startsWith("image/")) throw new Error("That file isn't an image.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  // Photos stay JPEG. PNG, WebP, GIF and SVG files may have see-through parts, so
  // they are kept as WebP, which keeps transparency (JPEG would turn it black).
  const clear = /png|webp|gif|svg/.test(file.type);
  return clear ? canvas.toDataURL("image/webp", 0.9) : canvas.toDataURL("image/jpeg", 0.85);
}

// Throws away every saved change and goes back to the bundled data.
export async function resetAll() {
  await idbSet(CONTENT_KEY, undefined);
}

/* ---------- local storage (remove when the backend is connected) ---------- */

const CONTENT_KEY = "content";
const originals = structuredClone({ products: defaultProducts, about, aboutImages, testimonials, homeSections, heroSlides, gram, announcement, homeColours, checkout });

async function update(change) {
  const doc = (await loadContent()) ?? { ...structuredClone(originals), collections: {} };
  change(doc);
  await idbSet(CONTENT_KEY, doc);
}

function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("ww-admin", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("kv");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = d.transaction("kv").objectStore("kv").get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction("kv", "readwrite");
    if (value === undefined) tx.objectStore("kv").delete(key);
    else tx.objectStore("kv").put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
