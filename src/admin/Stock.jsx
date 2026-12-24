import React, { useMemo, useState } from "react";
import { allProducts, getProduct } from "../lib/catalog.js";
import { saveProduct } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { AdminLink, Badge, Icon, PageHeader, SaveBar, Thumb, useAdmin, useDirty } from "./ui.jsx";
import { LOW, readCount, sortSizes, startingStock, stockSummary, tone, withStock } from "./stock.js";

const initialShow = () => new URLSearchParams(window.location.hash.split("?")[1] || "").get("show") || "";
const snapshot = () => Object.fromEntries(allProducts.map((p) => [p.slug, startingStock(p)]));

export default function Stock() {
  const { notify, changed } = useAdmin();
  const [saved, setSaved] = useState(snapshot);
  const [draft, setDraft] = useState(saved);
  const [q, setQ] = useState("");
  const [show, setShow] = useState(initialShow);
  const [saving, setSaving] = useState(false);

  const changedSlugs = Object.keys(draft).filter((s) => JSON.stringify(draft[s]) !== JSON.stringify(saved[s]));
  useDirty(changedSlugs.length > 0);

  const setCount = (slug, size, v) => setDraft((d) => ({ ...d, [slug]: { ...d[slug], [size]: readCount(v) } }));

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (term && !`${p.name} ${p.sku}`.toLowerCase().includes(term)) return false;
      const s = stockSummary(p, saved[p.slug]);
      if (show === "out") return s.out.length > 0;
      if (show === "low") return s.low.length > 0 || s.out.length > 0;
      if (show === "uncounted") return s.uncounted > 0;
      return true;
    });
    // Filter on saved counts so rows don't jump away while typing.
  }, [q, show, saved]);

  const save = async () => {
    setSaving(true);
    try {
      for (const slug of changedSlugs) await saveProduct(withStock(getProduct(slug), draft[slug]));
      await reloadContent();
      changed();
      setSaved(draft);
      notify(`Stock updated for ${changedSlugs.length} ${changedSlugs.length === 1 ? "product" : "products"}`);
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Stock"
        text="Pieces left in each size. A size at 0 can’t be bought; a product sells out when every size is at 0. Leave a box empty if you haven’t counted it yet."
      />

      <div className="ad-filters">
        <div className="ad-search">
          {Icon.search}
          <input className="ad-input" placeholder="Search by name or SKU" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="ad-seg" role="group" aria-label="Show">
          {[
            ["", "All"],
            ["low", `Low (${LOW} or less)`],
            ["out", "Sold-out sizes"],
            ["uncounted", "Not counted"],
          ].map(([v, label]) => (
            <button key={v} type="button" className={show === v ? "is-on" : ""} aria-pressed={show === v} onClick={() => setShow(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="ad-table-wrap">
        <table className="ad-table ad-stock">
          <thead>
            <tr>
              <th>Product</th>
              <th>Pieces in each size</th>
              <th className="ad-num">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const counts = draft[p.slug];
              const sum = stockSummary(p, counts);
              const edited = changedSlugs.includes(p.slug);
              return (
                <tr key={p.slug} className={edited ? "is-edited" : ""}>
                  <td>
                    <div className="ad-prod">
                      <Thumb src={p.images[0]?.card} alt={p.name} size={40} />
                      <div>
                        <AdminLink to={`/admin/products/${p.slug}`} className="ad-row-name">
                          {p.name}
                        </AdminLink>
                        <span className="ad-muted">{p.sku || "No SKU"}</span>
                        {p.hidden && <Badge>Hidden from website</Badge>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="ad-size-counts">
                      {sortSizes(p.sizes).map((s) => (
                        <label key={s} className={`ad-size-count ${tone(counts[s])}`}>
                          <span>{s}</span>
                          <input
                            type="number"
                            min="0"
                            inputMode="numeric"
                            value={counts[s] ?? ""}
                            placeholder="–"
                            onChange={(e) => setCount(p.slug, s, e.target.value)}
                            aria-label={`${p.name}, size ${s}`}
                          />
                        </label>
                      ))}
                      {!p.sizes.length && <span className="ad-muted">No sizes</span>}
                    </div>
                  </td>
                  <td className="ad-num">
                    <strong>{sum.total}</strong>
                    {sum.uncounted > 0 && <span className="ad-muted ad-strike">+{sum.uncounted} not counted</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <p className="ad-muted ad-pad">Nothing matches.</p>}
      </div>

      <SaveBar
        dirty={changedSlugs.length > 0}
        saving={saving}
        onSave={save}
        onDiscard={() => setDraft(saved)}
        label={`Save stock (${changedSlugs.length})`}
      />
    </>
  );
}
