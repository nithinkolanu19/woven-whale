import React, { useMemo, useState } from "react";
import { allProducts, getProduct, inCollection } from "../lib/catalog.js";
import { editableCollections, reloadContent } from "../lib/content.js";
import { deleteProduct, saveCollection, saveProduct } from "../lib/api.js";
import { readCount, sortSizes, startingStock, stockSummary, tone, withStock } from "./stock.js";
import { SPEC_FIELDS } from "../lib/specs.js";
import { AdminLink, Area, Badge, Card, Field, Icon, Modal, ObjectList, PageHeader, SaveBar, Text, Thumb, Toggle, move, useAdmin, useDirty, useUploader } from "./ui.jsx";

const SHIRT_SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];
const WAIST_SIZES = ["30", "32", "34", "36", "38"];
// Trousers use waist sizes; everything else uses S–3XL.
const isTrousers = (p) => p.sizes.some((s) => /^\d+$/.test(s)) || p.categories.some((c) => c === "linen-pants" || c === "trousers");
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const blank = () => ({
  id: Math.max(0, ...allProducts.map((p) => p.id || 0)) + 1,
  slug: "",
  name: "",
  sku: "",
  summary: "",
  description: "",
  price: 0,
  mrp: 0,
  inStock: false,
  rating: 0,
  reviews: 0,
  sizes: ["M", "L", "XL"],
  stock: { M: 0, L: 0, XL: 0 },
  colour: null,
  categories: [],
  images: [],
  specs: {},
  reviewList: [],
});

const SPEC_HINTS = { fabric: "100% cotton", weave: "Handwoven single ikat", pattern: "Small ivory dashes", fit: "Regular fit", collar: "Regular collar", sleeve: "Full sleeve", closure: "Button front", wash: "Hand-wash cold", madeIn: "India" };
const blankReview = { name: "", rating: "5", size: "", date: "", text: "" };

const memberOf = (slug) => editableCollections.filter((c) => inCollection(c.slug).some((p) => p.slug === slug)).map((c) => c.slug);

export default function ProductEditor({ slug }) {
  const isNew = !slug;
  const existing = slug && getProduct(slug);
  const { go, notify, changed } = useAdmin();

  const [saved, setSaved] = useState(() => ({
    // One description box: older products also had a short summary, used only when the description is empty.
    product: existing
      ? { specs: {}, reviewList: [], ...structuredClone(existing), description: existing.description || existing.summary || "", summary: "", sizes: sortSizes(existing.sizes), stock: startingStock(existing) }
      : blank(),
    sections: isNew ? [] : memberOf(slug),
  }));
  const [p, setP] = useState(saved.product);
  const [sections, setSections] = useState(saved.sections);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty = JSON.stringify(p) !== JSON.stringify(saved.product) || sections.join() !== saved.sections.join();
  useDirty(dirty);

  const knownCategories = useMemo(() => [...new Set(allProducts.flatMap((x) => x.categories))].sort(), []);

  if (!isNew && !existing) {
    return (
      <>
        <PageHeader title="Product not found" text="It may have been deleted." />
        <button type="button" className="ad-btn" onClick={() => go("/admin/products")}>
          Back to products
        </button>
      </>
    );
  }

  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const num = (k) => (v) => set(k)(v === "" ? 0 : Math.max(0, Number(v) || 0));
  const parent = p.variantOf && getProduct(p.variantOf);
  const off = p.mrp > p.price && p.price > 0 ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

  const validate = () => {
    const e = {};
    if (!p.name.trim()) e.name = "Give the product a name.";
    if (!p.slug) e.slug = "The web address can’t be empty.";
    else if (isNew && getProduct(p.slug)) e.slug = "Another product already uses this web address.";
    if (!(p.price > 0)) e.price = "Enter a selling price above zero.";
    if (p.mrp && p.mrp < p.price) e.mrp = "MRP should be the same as or higher than the selling price.";
    if (!p.sizes.length) e.sizes = "Pick at least one size.";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const save = async () => {
    if (!validate()) {
      notify("Check the highlighted fields", "error");
      return;
    }
    setSaving(true);
    try {
      const reviewList = (p.reviewList || [])
        .map((r) => ({ ...r, rating: String(Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)))) }))
        .filter((r) => r.text.trim() || r.name.trim());
      const specs = Object.fromEntries(Object.entries(p.specs || {}).filter(([, v]) => v?.trim()));
      const product = withStock({ ...p, specs, reviewList, name: p.name.trim(), mrp: p.mrp || p.price, images: p.images.filter((im) => im.large).map((im) => ({ ...im, alt: p.name.trim() })) }, p.stock);
      await saveProduct(product);
      for (const c of editableCollections) {
        const was = saved.sections.includes(c.slug);
        const now = sections.includes(c.slug);
        if (was === now) continue;
        const list = inCollection(c.slug).map((x) => x.slug);
        await saveCollection(c.slug, now ? [...list.filter((s) => s !== product.slug), product.slug] : list.filter((s) => s !== product.slug));
      }
      await reloadContent();
      changed();
      setSaved({ product, sections });
      setP(product);
      notify(isNew ? "Product created" : "Product saved");
      if (isNew) go(`/admin/products/${product.slug}`);
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteProduct(slug);
      await reloadContent();
      changed();
      setSaved({ product: p, sections }); // nothing unsaved left to warn about
      notify("Product deleted");
      window.location.hash = "/admin/products";
    } catch (e) {
      notify(e.message || "Couldn’t delete", "error");
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={<AdminLink to="/admin/products">← Products</AdminLink>}
        title={isNew ? "New product" : saved.product.name}
        text={parent ? `A colour of ${parent.name}. Customers reach it from that product’s colour options.` : undefined}
        actions={
          !isNew && (
            <a className="ad-btn ghost" href={`#/product/${slug}`} target="_blank" rel="noreferrer">
              {Icon.external} View on store
            </a>
          )
        }
      />

      <div className="ad-editor">
        <div className="ad-stack">
          <Card title="Details">
            <div className="ad-grid">
              <Field label="Name" wide>
                <Text
                  value={p.name}
                  onChange={(v) => setP((x) => ({ ...x, name: v, ...(isNew ? { slug: slugify(v) } : {}) }))}
                  aria-invalid={!!errors.name}
                  placeholder="e.g. Indigo Ikat Handwoven Shirt"
                />
                {errors.name && <span className="ad-error">{errors.name}</span>}
              </Field>
              <Field label="Web address" hint={isNew ? "Filled in from the name. Can’t be changed after the product is created." : "Fixed once created, so existing links keep working."}>
                <div className="ad-prefix">
                  <span>/product/</span>
                  <input className="ad-input" value={p.slug} onChange={(e) => set("slug")(slugify(e.target.value))} disabled={!isNew} aria-invalid={!!errors.slug} />
                </div>
                {errors.slug && <span className="ad-error">{errors.slug}</span>}
              </Field>
              <Field label="SKU" hint="Your stock code. Customers don’t see it.">
                <Text value={p.sku} onChange={set("sku")} placeholder="WW-M-SHI-…" />
              </Field>
            </div>
          </Card>

          <Card title="Description">
            <div className="ad-grid">
              <Field label="Description" wide hint="Shown under “Product details” on the product page. Lines like “Fabric: 100% cotton” or “Fit – Regular” become the specs table.">
                <Area value={p.description} onChange={set("description")} rows={10} />
              </Field>
            </div>
          </Card>

          <Card title="Product details list" text="The two-column list under “Product details” on the product page. Leave a row empty to hide it. Weave and “Made in India” are filled in for you when empty.">
            <div className="ad-grid">
              {SPEC_FIELDS.map(([k, label]) => (
                <Field key={k} label={label}>
                  <Text value={p.specs?.[k] || ""} placeholder={`e.g. ${SPEC_HINTS[k]}`} onChange={(v) => setP((x) => ({ ...x, specs: { ...(x.specs || {}), [k]: v } }))} />
                </Field>
              ))}
            </div>
          </Card>

          <Card title="Customer reviews" text="Shown under “Ratings and reviews” on the product page. Only add reviews customers actually wrote. All reviews are also on the Reviews page.">
            <ObjectList
              items={p.reviewList || []}
              onChange={(v) => setP((x) => ({ ...x, reviewList: v }))}
              blank={blankReview}
              addLabel="Add review"
              fields={[
                { key: "name", label: "Customer name" },
                { key: "rating", label: "Stars (1–5)" },
                { key: "size", label: "Size bought" },
                { key: "date", label: "Date", },
                { key: "text", label: "Review", multiline: true },
              ]}
            />
          </Card>

          <Photos images={p.images} onChange={set("images")} name={p.name} />

          <SizesAndStock p={p} setP={setP} error={errors.sizes} />
        </div>

        <div className="ad-stack">
          <Card title="Visibility">
            <Toggle checked={!p.hidden} onChange={(show) =>
                setP(({ hidden, ...x }) => (show ? x : { ...x, hidden: true }))
              } label={p.hidden ? "Hidden from website" : "Shown on website"} />
            <p className="ad-hint">
              {p.hidden
                ? "Customers can’t see or buy this product anywhere on the store. Its stock and details are kept."
                : "Customers can see this product. Sizes at 0 show as sold out."}
            </p>
          </Card>

          <Card title="Pricing">
            <div className="ad-grid one">
              <Field label="Selling price (₹)">
                <input className="ad-input" type="number" min="0" inputMode="numeric" value={p.price || ""} onChange={(e) => num("price")(e.target.value)} aria-invalid={!!errors.price} />
                {errors.price && <span className="ad-error">{errors.price}</span>}
              </Field>
              <Field label="MRP (₹)" hint="Shown crossed out when higher than the selling price.">
                <input className="ad-input" type="number" min="0" inputMode="numeric" value={p.mrp || ""} onChange={(e) => num("mrp")(e.target.value)} aria-invalid={!!errors.mrp} />
                {errors.mrp && <span className="ad-error">{errors.mrp}</span>}
              </Field>
            </div>
            {off > 0 && <Badge tone="good">Customers see {off}% off</Badge>}
          </Card>

          {!p.variantOf && (
            <Card title="Show in sections" text="New picks go to the end of the section.">
              <div className="ad-checks">
                {editableCollections.map((c) => (
                  <label key={c.slug} className="ad-check">
                    <input
                      type="checkbox"
                      checked={sections.includes(c.slug)}
                      onChange={(e) => setSections(e.target.checked ? [...sections, c.slug] : sections.filter((s) => s !== c.slug))}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
            </Card>
          )}

          <Card title="Categories" text="Decide which shop pages list this product, such as Kurtas, Linen Shirts or Ikat.">
            <div className="ad-chips">
              {[...new Set([...knownCategories, ...p.categories])].map((c) => {
                const on = p.categories.includes(c);
                return (
                  <button key={c} type="button" className={`ad-chip sm${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => set("categories")(on ? p.categories.filter((x) => x !== c) : [...p.categories, c])}>
                    {c}
                  </button>
                );
              })}
              <AddChip placeholder="New category" onAdd={(c) => !p.categories.includes(slugify(c)) && set("categories")([...p.categories, slugify(c)])} />
            </div>
          </Card>

          {!isNew && (p.variants?.length || parent) && (
            <Card title="Colours" text="Other colours of this product.">
              <ul className="ad-links">
                {parent && (
                  <li>
                    <AdminLink to={`/admin/products/${parent.slug}`}>{parent.name}</AdminLink> <Badge tone="soft">Main</Badge>
                  </li>
                )}
                {(parent?.variants || p.variants || [])
                  .filter((s) => s !== p.slug)
                  .map(getProduct)
                  .filter(Boolean)
                  .map((v) => (
                    <li key={v.slug}>
                      <AdminLink to={`/admin/products/${v.slug}`}>{v.name}</AdminLink>
                    </li>
                  ))}
              </ul>
            </Card>
          )}

          {!isNew && (
            <Card title="Delete product" className="danger">
              <p className="ad-hint">Removes it from the store and from every section.</p>
              <button type="button" className="ad-btn danger-ghost" onClick={() => setConfirmDelete(true)}>
                {Icon.trash} Delete product
              </button>
            </Card>
          )}
        </div>
      </div>

      {confirmDelete && (
        <Modal
          title="Delete this product?"
          onClose={() => !deleting && setConfirmDelete(false)}
          footer={
            <>
              <button type="button" className="ad-btn ghost" onClick={() => setConfirmDelete(false)} disabled={deleting} autoFocus>
                Cancel
              </button>
              <button type="button" className="ad-btn danger" onClick={remove} disabled={deleting}>
                {deleting ? "Deleting…" : "Delete product"}
              </button>
            </>
          }
        >
          <div className="ad-confirm">
            <Thumb src={saved.product.images[0]?.card} alt={saved.product.name} size={56} />
            <div>
              <p>
                <strong>{saved.product.name}</strong> will be removed from the store, from Shop All and from every section. This can’t be undone.
              </p>
              {p.variants?.length > 0 && (
                <p className="ad-error">Its {p.variants.length} other colours will disappear from the store too.</p>
              )}
              <p className="ad-hint">To take it off the store for now and keep it, turn off “Shown on website” instead.</p>
            </div>
          </div>
        </Modal>
      )}

      <SaveBar dirty={dirty || isNew} saving={saving} onSave={save} onDiscard={() => (isNew ? go("/admin/products") : (setP(saved.product), setSections(saved.sections), setErrors({})))} label={isNew ? "Create product" : "Save changes"} />
    </>
  );
}

function AddChip({ placeholder, onAdd }) {
  const [v, setV] = useState("");
  const add = () => {
    const t = v.trim();
    if (t) onAdd(t);
    setV("");
  };
  return (
    <span className="ad-addchip">
      <input
        className="ad-input"
        placeholder={placeholder}
        value={v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          }
        }}
      />
      <button type="button" className="ad-icon-btn" onClick={add} aria-label={`Add ${placeholder.toLowerCase()}`}>
        {Icon.plus}
      </button>
    </span>
  );
}

function Photos({ images, onChange, name }) {
  const { pick, busy, fileInput } = useUploader();
  const [linking, setLinking] = useState(false);
  const [link, setLink] = useState("");
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const add = (urls) => onChange([...images, ...urls.map((u) => ({ card: u, large: u, alt: name }))]);
  const drop = (to) => {
    if (dragFrom !== null && dragFrom !== to) onChange(move(images, dragFrom, to));
    setDragFrom(null);
    setDragOver(null);
  };

  return (
    <Card title="Photos" text="Drag photos to change the order. The first photo is the main one customers see.">
      <div className="ad-photos">
        {images.map((im, i) => (
          <div
            key={`${im.large}-${i}`}
            className={`ad-photo${dragFrom === i ? " is-dragging" : ""}${dragOver === i && dragFrom !== i ? " is-over" : ""}`}
            draggable
            onDragStart={(e) => {
              setDragFrom(i);
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(i);
            }}
            onDragEnd={() => {
              setDragFrom(null);
              setDragOver(null);
            }}
            onDrop={() => drop(i)}
          >
            <img src={im.card || im.large} alt="" loading="lazy" draggable={false} />
            {i === 0 && <span className="ad-photo-main">Main</span>}
            <button type="button" className="ad-photo-remove" onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} title="Remove photo">
              {Icon.close}
            </button>
          </div>
        ))}
        <button type="button" className="ad-photo-add" onClick={() => pick(add, true)} disabled={busy}>
          {Icon.upload}
          <span>{busy ? "Uploading…" : "Add photos"}</span>
        </button>
      </div>

      {linking ? (
        <div className="ad-inline">
          <input className="ad-input" placeholder="https://…" value={link} onChange={(e) => setLink(e.target.value)} autoFocus />
          <button
            type="button"
            className="ad-btn primary sm"
            disabled={!/^https?:\/\//.test(link.trim())}
            onClick={() => {
              add([link.trim()]);
              setLink("");
              setLinking(false);
            }}
          >
            Add
          </button>
          <button type="button" className="ad-btn ghost sm" onClick={() => setLinking(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" className="ad-textbtn" onClick={() => setLinking(true)}>
          {Icon.link} Add a photo from a link
        </button>
      )}
      {fileInput}
    </Card>
  );
}

function SizesAndStock({ p, setP, error }) {
  const stock = p.stock || {};
  const setCount = (s, v) => setP((x) => ({ ...x, stock: { ...x.stock, [s]: readCount(v) } }));
  const addSize = (s) =>
    !p.sizes.includes(s) && setP((x) => ({ ...x, sizes: sortSizes([...x.sizes, s]), stock: { ...x.stock, [s]: 0 } }));
  const removeSize = (s) =>
    setP((x) => {
      const { [s]: _, ...rest } = x.stock || {};
      return { ...x, sizes: x.sizes.filter((y) => y !== s), stock: rest };
    });
  const sum = stockSummary(p, stock);
  const spare = (isTrousers(p) ? WAIST_SIZES : SHIRT_SIZES).filter((s) => !p.sizes.includes(s));

  return (
    <Card title="Sizes and stock" text="How many pieces are left in each size. At 0, that size shows as sold out. Leave a box empty if you haven’t counted it yet.">
      {p.sizes.length > 0 && (
        <div className="ad-stock-rows">
          {p.sizes.map((s) => (
            <div key={s} className={`ad-stock-row ${tone(stock[s])}`}>
              <span className="ad-stock-size">{s}</span>
              <input
                className="ad-input"
                type="number"
                min="0"
                inputMode="numeric"
                value={stock[s] ?? ""}
                placeholder="–"
                onChange={(e) => setCount(s, e.target.value)}
                aria-label={`Pieces left in size ${s}`}
              />
              <span className="ad-stock-state">
                {stock[s] === undefined ? "Not counted" : stock[s] === 0 ? "Sold out" : stock[s] <= 2 ? "Low" : "In stock"}
              </span>
              <button type="button" className="ad-icon-btn danger" onClick={() => removeSize(s)} aria-label={`Remove size ${s}`} title="Remove this size">
                {Icon.close}
              </button>
            </div>
          ))}
          <p className="ad-stock-total">
            <strong>{sum.total}</strong> pieces in total{sum.uncounted > 0 && `, ${sum.uncounted} ${sum.uncounted === 1 ? "size" : "sizes"} not counted`}
          </p>
        </div>
      )}
      {spare.length > 0 && (
      <div className="ad-addsizes">
        <span className="ad-label">Add a size</span>
        <div className="ad-chips">
          {spare.map((s) => (
            <button key={s} type="button" className="ad-chip sm" onClick={() => addSize(s)}>
              + {s}
            </button>
          ))}
        </div>
      </div>
      )}
      {error && <span className="ad-error">{error}</span>}
    </Card>
  );
}
