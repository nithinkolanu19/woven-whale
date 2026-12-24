import React, { useEffect, useMemo, useState } from "react";
import { allProducts, discount, getProduct, inr, weaveOf } from "../lib/catalog.js";
import { collections } from "../data/site.js";
import { inCollection } from "../lib/catalog.js";
import { saveCollection, saveProduct } from "../lib/api.js";
import { editableCollections, reloadContent } from "../lib/content.js";
import { Badge, Icon, PageHeader, SaveBar, Thumb, Toggle, useAdmin, useDirty } from "./ui.jsx";
import { LOW, readCount, sortSizes, startingStock, stockSummary, tone, withStock } from "./stock.js";

const stockSnapshot = () => Object.fromEntries(allProducts.map((p) => [p.slug, startingStock(p)]));

const param = (k) => new URLSearchParams(window.location.hash.split("?")[1] || "").get(k) || "";

export default function Products() {
  const { go, notify, changed, version } = useAdmin();
  const [q, setQ] = useState("");
  const [stock, setStock] = useState(() => param("stock"));
  const [visible, setVisible] = useState(() => param("visible"));
  const [group, setGroup] = useState("");
  const [showVariants, setShowVariants] = useState(true);
  const [selected, setSelected] = useState([]); // product slugs ticked for "Add to section"
  const [adding, setAdding] = useState(false);

  // Stock is typed straight into the list; nothing is saved until "Save stock".
  const [savedStock, setSavedStock] = useState(stockSnapshot);
  const [draftStock, setDraftStock] = useState(savedStock);
  const [savingStock, setSavingStock] = useState(false);
  const editedSlugs = Object.keys(draftStock).filter((s) => JSON.stringify(draftStock[s]) !== JSON.stringify(savedStock[s]));
  useDirty(editedSlugs.length > 0);
  // When something else changes a product (e.g. the show/hide switch), pick up its
  // new counts but keep any numbers still being typed.
  useEffect(() => {
    const fresh = stockSnapshot();
    setSavedStock(fresh);
    setDraftStock((d) => {
      const out = { ...fresh };
      for (const s of Object.keys(d)) if (JSON.stringify(d[s]) !== JSON.stringify(savedStock[s])) out[s] = d[s];
      return out;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);
  const setCount = (slug, size, v) => setDraftStock((d) => ({ ...d, [slug]: { ...d[slug], [size]: readCount(v) } }));

  const saveStock = async () => {
    setSavingStock(true);
    try {
      for (const slug of editedSlugs) await saveProduct(withStock(getProduct(slug), draftStock[slug]));
      const n = editedSlugs.length;
      setSavedStock(draftStock);
      await reloadContent();
      changed();
      notify(`Stock updated for ${n} ${n === 1 ? "product" : "products"}`);
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSavingStock(false);
    }
  };

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const inGroup = group ? new Set(inCollection(group).flatMap((p) => [p.slug, ...(p.variants || [])])) : null;
    return allProducts.filter(
      (p) =>
        (showVariants || !p.variantOf) &&
        stockMatch(p, stock, savedStock[p.slug]) &&
        (!visible || (visible === "shown" ? !p.hidden : p.hidden)) &&
        (!inGroup || inGroup.has(p.slug) || inGroup.has(p.variantOf)) &&
        (!term || `${p.name} ${p.sku} ${p.slug} ${weaveOf(p)}`.toLowerCase().includes(term)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, stock, visible, group, showVariants, version, savedStock]);

  // Colour variants are shown through their main product, so only main products can be ticked.
  const selectable = rows.filter((p) => !p.variantOf).map((p) => p.slug);
  const allTicked = selectable.length > 0 && selectable.every((s) => selected.includes(s));
  const tick = (slug) => setSelected((x) => (x.includes(slug) ? x.filter((y) => y !== slug) : [...x, slug]));
  const tickAll = () => setSelected(allTicked ? selected.filter((s) => !selectable.includes(s)) : [...new Set([...selected, ...selectable])]);

  const addToSection = async (c) => {
    setAdding(true);
    try {
      const list = inCollection(c.slug).map((p) => p.slug);
      const fresh = selected.filter((s) => !list.includes(s));
      if (fresh.length) {
        await saveCollection(c.slug, [...list, ...fresh]);
        await reloadContent();
        changed();
      }
      const already = selected.length - fresh.length;
      notify(
        fresh.length
          ? `Added ${fresh.length} to ${c.label}${already ? ` (${already} already there)` : ""}`
          : `All of them are already in ${c.label}`,
      );
      setSelected([]);
    } catch (e) {
      notify(e.message || "Couldn’t add", "error");
    } finally {
      setAdding(false);
    }
  };

  const setShown = async (p, show) => {
    try {
      const { hidden, ...rest } = p;
      await saveProduct(show ? rest : { ...rest, hidden: true });
      await reloadContent();
      changed();
      notify(show ? `${p.name} is shown on the website` : `${p.name} is hidden from the website`);
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        text="Every shirt, kurta and trouser in the store. Type stock straight into the size boxes, or open a product to change its photos, details, sizes or price."
        actions={
          <button type="button" className="ad-btn primary" onClick={() => go("/admin/products/new")}>
            {Icon.plus} New product
          </button>
        }
      />

      <div className="ad-filters">
        <div className="ad-search">
          {Icon.search}
          <input className="ad-input" placeholder="Search by name, SKU or weave" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="ad-input" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Collection">
          <option value="">All collections</option>
          {collections
            .filter((c) => !c.everything)
            .map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.slug === "zari" ? "Festive Special / Zari" : c.title}
              </option>
            ))}
        </select>
        <select className="ad-input" value={stock} onChange={(e) => setStock(e.target.value)} aria-label="Stock">
          <option value="">Any stock</option>
          <option value="in">In stock</option>
          <option value="out">Sold out</option>
          <option value="outsize">A size sold out</option>
          <option value="low">Running low ({LOW} or less)</option>
          <option value="uncounted">Not counted yet</option>
        </select>
        <select className="ad-input" value={visible} onChange={(e) => setVisible(e.target.value)} aria-label="On website">
          <option value="">Shown and hidden</option>
          <option value="shown">Shown on website</option>
          <option value="hidden">Hidden from website</option>
        </select>
        <label className="ad-check">
          <input type="checkbox" checked={showVariants} onChange={(e) => setShowVariants(e.target.checked)} /> Show colour variants
        </label>
      </div>

      <div className="ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr>
              <th className="ad-tick">
                <input type="checkbox" checked={allTicked} onChange={tickAll} aria-label="Select all products shown" />
              </th>
              <th>Product</th>
              <th>Price</th>
              <th>Stock by size</th>
              <th>On website</th>
              <th className="ad-go" aria-label="Edit" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const parent = p.variantOf && getProduct(p.variantOf);
              return (
                <tr
                  key={p.slug}
                  className={`${p.hidden ? "is-hidden" : ""}${selected.includes(p.slug) ? " is-selected" : ""}`}
                  onClick={() => go(`/admin/products/${p.slug}`)}
                >
                  <td className="ad-tick" onClick={(e) => e.stopPropagation()}>
                    {!p.variantOf && <input type="checkbox" checked={selected.includes(p.slug)} onChange={() => tick(p.slug)} aria-label={`Select ${p.name}`} />}
                  </td>
                  <td>
                    <div className="ad-prod">
                      <Thumb src={p.images[0]?.card} alt={p.name} />
                      <div>
                        <strong>{p.name}</strong>
                        <span className="ad-muted">
                          {p.sku || "No SKU"} · {weaveOf(p)}
                        </span>
                        {parent && <Badge tone="soft">Colour of {parent.name}</Badge>}
                        {p.hidden && <Badge>Hidden from website</Badge>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>{inr(p.price)}</strong>
                    {discount(p) > 0 && (
                      <span className="ad-muted ad-strike">
                        {inr(p.mrp)} · {discount(p)}% off
                      </span>
                    )}
                  </td>
                  <td className={`ad-stock-cell${editedSlugs.includes(p.slug) ? " is-edited" : ""}`} onClick={(e) => e.stopPropagation()}>
                    <StockBoxes p={p} counts={draftStock[p.slug] || {}} onChange={setCount} />
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <Toggle checked={!p.hidden} onChange={(v) => setShown(p, v)} label={<span className="sr-only">Show {p.name} on the website</span>} />
                  </td>
                  <td className="ad-go">{Icon.right}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <p className="ad-muted ad-pad">No products match these filters.</p>}
      </div>
      <p className="ad-muted ad-foot-count">
        Showing {rows.length} of {allProducts.length}. Tick products to add them to a section.
      </p>

      <div className={`ad-bulkbar${selected.length ? " is-on" : ""}${editedSlugs.length ? " is-raised" : ""}`} aria-hidden={!selected.length}>
        <span>
          <strong>{selected.length}</strong> selected
          <button type="button" className="ad-textbtn light" onClick={() => setSelected([])} tabIndex={selected.length ? 0 : -1}>
            Clear
          </button>
        </span>
        <div>
          <span className="ad-bulk-label">Add to</span>
          {editableCollections.map((c) => (
            <button key={c.slug} type="button" className="ad-btn sm" disabled={adding} onClick={() => addToSection(c)} tabIndex={selected.length ? 0 : -1}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <SaveBar
        dirty={editedSlugs.length > 0}
        saving={savingStock}
        onSave={saveStock}
        onDiscard={() => setDraftStock(savedStock)}
        label={`Save stock (${editedSlugs.length})`}
      />
    </>
  );
}

function stockMatch(p, show, counts) {
  if (!show) return true;
  if (show === "in") return p.inStock;
  if (show === "out") return !p.inStock;
  const s = stockSummary(p, counts);
  if (show === "outsize") return s.out.length > 0;
  if (show === "low") return s.low.length > 0 || s.out.length > 0;
  if (show === "uncounted") return s.uncounted > 0;
  return true;
}

// Pieces left in each size, typed straight into the list. Empty = not counted yet.
function StockBoxes({ p, counts, onChange }) {
  const { total, uncounted } = stockSummary(p, counts);
  if (!p.sizes.length) return <span className="ad-muted">No sizes</span>;
  return (
    <div className="ad-stockchips">
      <div className="ad-size-counts is-compact">
        {sortSizes(p.sizes).map((s) => (
          <label key={s} className={`ad-size-count ${tone(counts[s])}`} title={counts[s] === undefined ? `${s}: not counted` : `${s}: ${counts[s]} left`}>
            <span>{s}</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={counts[s] ?? ""}
              placeholder="–"
              onChange={(e) => onChange(p.slug, s, e.target.value)}
              onFocus={(e) => e.target.select()}
              aria-label={`${p.name}, size ${s}, pieces left`}
            />
          </label>
        ))}
      </div>
      <span className="ad-muted">
        {total} total{uncounted > 0 && ` · ${uncounted} not counted`}
      </span>
    </div>
  );
}
