// Per-size stock rules shared by the Stock page and the product editor.

export const LOW = 2; // at or below this many pieces, a size counts as low

export { sortSizes } from "../lib/catalog.js";

// The counts to start editing from. Products imported from the old site have no
// counts: an out-of-stock one starts at 0 in every size, an in-stock one starts
// blank ("not counted"), which the store treats as available.
export function startingStock(p) {
  if (p.stock) return { ...p.stock };
  return p.inStock ? {} : Object.fromEntries(p.sizes.map((s) => [s, 0]));
}

// The product with its counts cleaned up and `inStock` worked out from them.
export function withStock(p, stock) {
  const clean = {};
  for (const s of p.sizes) if (Number.isFinite(stock[s])) clean[s] = stock[s];
  const inStock = p.sizes.length ? p.sizes.some((s) => (s in clean ? clean[s] > 0 : true)) : p.inStock;
  return { ...p, stock: clean, inStock };
}

// Reads a number box: "" means not counted, anything else a whole number ≥ 0.
export const readCount = (v) => (v === "" ? undefined : Math.max(0, Math.floor(Number(v)) || 0));

export function stockSummary(p, stock = startingStock(p)) {
  const counted = p.sizes.filter((s) => Number.isFinite(stock[s]));
  return {
    total: counted.reduce((n, s) => n + stock[s], 0),
    uncounted: p.sizes.length - counted.length,
    out: counted.filter((s) => stock[s] === 0),
    low: counted.filter((s) => stock[s] > 0 && stock[s] <= LOW),
  };
}

export const tone = (n) => (n === undefined ? "none" : n === 0 ? "out" : n <= LOW ? "low" : "ok");
