import React, { useMemo, useState } from "react";
import { Link } from "../lib/store.jsx";
import { getCollection, inCollection } from "../lib/catalog.js";
import ProductCard from "../components/ProductCard.jsx";

const sorts = {
  featured: { label: "Featured", fn: null },
  "price-asc": { label: "Price: Low to High", fn: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: High to Low", fn: (a, b) => b.price - a.price },
  discount: { label: "Biggest Savings", fn: (a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp },
};

// Pill rows under the page title: the category pages share one row, the weave pages another.
const pillGroups = [
  ["all", "shirts", "kurtas", "linen-shirts"],
  ["weaves", "ikat", "jamdani", "kalamkari", "zari", "printed"],
];
const pillLabel = { all: "Shop All", weaves: "All Weaves" };

// One photo per category button: the first product of each category whose
// photo isn't already used by an earlier button.
function pillPhotos(slugs) {
  const used = new Set();
  return slugs
    .map((slug) => {
      const c = getCollection(slug);
      if (!c) return null;
      const list = inCollection(slug);
      const p = list.find((x) => !used.has(x.slug)) || list[0];
      if (p) used.add(p.slug);
      return { slug, c, photo: p?.images[0]?.card };
    })
    .filter(Boolean);
}

function Title({ text }) {
  return <h1 className="shop-title">{text}</h1>;
}

export default function Shop({ slug = "all" }) {
  const collection = getCollection(slug) || getCollection("all");
  const [sort, setSort] = useState("featured");
  const [size, setSize] = useState("");

  const base = inCollection(collection.slug);
  const pills = pillGroups.find((g) => g.includes(collection.slug));
  const sizes = useMemo(() => {
    const order = ["S", "M", "L", "XL", "XXL", "2XL", "3XL"];
    let all = [...new Set(base.flatMap((p) => p.sizes))];
    // Trouser waist sizes (30, 32 …) only show on pages that have nothing but trousers.
    // S isn't offered in the filter either.
    const letters = all.filter((x) => !/^\d+$/.test(x) && x !== "S");
    if (letters.length) all = letters;
    return all.sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0 || ib >= 0) return ia >= 0 ? -1 : 1;
      return Number(a) - Number(b) || a.localeCompare(b);
    });
  }, [base]);

  // With "In stock" ticked, a size filter only keeps products that still have that size.
  let items = base.filter((p) => !size || p.sizes.includes(size));
  if (sorts[sort].fn) items = [...items].sort(sorts[sort].fn);

  return (
    <div className="page shop">
      <header className="shop-head">
        <Title text={collection.title} />
        {pills && (
          <nav className="shop-pills" aria-label="Categories">
            {pillPhotos(pills).map(({ slug: s, c, photo }) => {
              const on = s === collection.slug;
              return (
                <Link key={s} to={`/shop/${s}`} className={`shop-pill${on ? " is-on" : ""}`} aria-current={on ? "page" : undefined}>
                  <span className="shop-pill-img">{photo && <img src={photo} alt="" loading="lazy" />}</span>
                  <span className="shop-pill-name">{pillLabel[s] || c.short || c.title}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <div className="toolbar">
        <p>
          <strong>{items.length}</strong> {items.length === 1 ? "piece" : "pieces"}
        </p>
        <div className="toolbar-controls">
          {sizes.length > 0 && (
            <label>
              Size
              <select value={size} onChange={(e) => setSize(e.target.value)}>
                <option value="">All</option>
                {sizes.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {Object.entries(sorts).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {items.length ? (
        <div className="grid">
          {items.map((p, k) => (
            <ProductCard key={p.slug} product={p} eager={k < 4} />
          ))}
        </div>
      ) : (
        <p className="empty">Nothing matches those filters yet.</p>
      )}
    </div>
  );
}
