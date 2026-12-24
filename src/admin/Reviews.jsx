import React, { useMemo, useState } from "react";
import { allProducts, getProduct, sortSizes } from "../lib/catalog.js";
import { saveProduct } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { AdminLink, Area, Badge, Card, Field, Icon, Modal, PageHeader, Text, Thumb, Toggle, useAdmin } from "./ui.jsx";

// Every customer review in one place. Reviews are stored on their product
// (product.reviewList), so the product editor shows the same list.

const today = () => new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const blank = (slug = "") => ({ slug, index: -1, review: { name: "", rating: "5", size: "", date: today(), text: "", hidden: false } });

function allReviews() {
  return allProducts.flatMap((p) => (p.reviewList || []).map((r, index) => ({ product: p, index, review: r })));
}

export default function Reviews() {
  const { notify, changed, version } = useAdmin();
  const [q, setQ] = useState("");
  const [stars, setStars] = useState("");
  const [shown, setShown] = useState("");
  const [editing, setEditing] = useState(null); // { slug, index, review }
  const [saving, setSaving] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(allReviews, [version]);
  const visible = rows.filter((r) => !r.review.hidden);
  const avg = visible.length ? visible.reduce((n, r) => n + (Number(r.review.rating) || 0), 0) / visible.length : 0;

  const list = rows.filter(({ product, review }) => {
    if (stars && String(review.rating) !== stars) return false;
    if (shown === "shown" && review.hidden) return false;
    if (shown === "hidden" && !review.hidden) return false;
    const s = q.trim().toLowerCase();
    return !s || [product.name, review.name, review.text].some((x) => (x || "").toLowerCase().includes(s));
  });

  // Writes the product's review list with one review added, changed or removed.
  const write = async (slug, update, message) => {
    const p = structuredClone(getProduct(slug));
    p.reviewList = update(p.reviewList || []);
    setSaving(true);
    try {
      await saveProduct(p);
      await reloadContent();
      changed();
      notify(message);
      return true;
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const save = async ({ slug, index, review, from }) => {
    const r = { ...review, name: review.name.trim(), text: review.text.trim(), date: review.date.trim() };
    if (!slug) return notify("Pick the product this review is for.", "error");
    if (!r.text) return notify("Write the review text.", "error");
    if (!r.name) return notify("Add the customer’s name.", "error");
    let ok;
    if (from && from !== slug) {
      // Moved to another product: take it off the old one first.
      ok = (await write(from, (l) => l.filter((_, i) => i !== index), "Review moved")) && (await write(slug, (l) => [r, ...l], "Review saved"));
    } else if (index < 0) {
      ok = await write(slug, (l) => [r, ...l], "Review added");
    } else {
      ok = await write(slug, (l) => l.map((x, i) => (i === index ? r : x)), "Review saved");
    }
    if (ok) setEditing(null);
  };

  const remove = async (slug, index, name) => {
    if (!window.confirm(`Delete ${name ? `${name}’s` : "this"} review? This can’t be undone.`)) return;
    if (await write(slug, (l) => l.filter((_, i) => i !== index), "Review deleted")) setEditing(null);
  };

  const toggle = (slug, index, hidden) => write(slug, (l) => l.map((x, i) => (i === index ? { ...x, hidden } : x)), hidden ? "Review hidden from the website" : "Review shown on the website");

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Reviews"
        text="Customer reviews shown under “Ratings and reviews” on each product page. Only add reviews customers actually wrote."
        actions={
          <button type="button" className="ad-btn primary" onClick={() => setEditing(blank())}>
            {Icon.plus} Add review
          </button>
        }
      />

      <div className="ad-stats">
        <div className="ad-stat">
          <strong>{visible.length}</strong>
          <span>Shown on the website</span>
        </div>
        <div className="ad-stat">
          <strong>{visible.length ? avg.toFixed(1) : "–"}</strong>
          <span>Average stars</span>
        </div>
        <div className="ad-stat">
          <strong>{new Set(visible.map((r) => r.product.slug)).size}</strong>
          <span>Products with reviews</span>
        </div>
        <div className={`ad-stat${rows.length - visible.length ? " warn" : ""}`}>
          <strong>{rows.length - visible.length}</strong>
          <span>Hidden</span>
        </div>
      </div>

      <div className="ad-filters">
        <div className="ad-search">
          {Icon.search}
          <input className="ad-input" placeholder="Search by product, customer or words in the review" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="ad-input" value={stars} onChange={(e) => setStars(e.target.value)} aria-label="Stars">
          <option value="">Any stars</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} star{n > 1 ? "s" : ""}
            </option>
          ))}
        </select>
        <select className="ad-input" value={shown} onChange={(e) => setShown(e.target.value)} aria-label="On website">
          <option value="">Shown and hidden</option>
          <option value="shown">Shown on website</option>
          <option value="hidden">Hidden from website</option>
        </select>
      </div>

      <Card>
        {list.length ? (
          <ul className="ad-rows ad-reviews">
            {list.map(({ product, index, review }) => (
              <li key={`${product.slug}-${index}`} className={`ad-row${review.hidden ? " is-hidden" : ""}`}>
                <Thumb src={product.images[0]?.card} size={44} />
                <div className="ad-row-main ad-review-main">
                  <span className="ad-review-top">
                    <span className="ad-review-stars" aria-label={`${review.rating} out of 5`}>
                      {"★".repeat(Number(review.rating) || 0)}
                      <i>{"★".repeat(5 - (Number(review.rating) || 0))}</i>
                    </span>
                    <b>{review.name || "No name"}</b>
                    {review.size && <span className="ad-muted">Size {review.size}</span>}
                    {review.date && <span className="ad-muted">{review.date}</span>}
                  </span>
                  <span className="ad-review-text">{review.text}</span>
                  <AdminLink to={`/admin/products/${product.slug}`} className="ad-muted ad-review-product">
                    {product.name}
                  </AdminLink>
                </div>
                {review.hidden && <Badge>Hidden</Badge>}
                <Toggle checked={!review.hidden} onChange={(on) => toggle(product.slug, index, !on)} label="" />
                <div className="ad-rowtools">
                  <button type="button" className="ad-btn ghost sm" onClick={() => setEditing({ slug: product.slug, index, review: { ...review } })}>
                    Edit
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="ad-empty">
            <p>{rows.length ? "No reviews match these filters." : "No reviews yet. Add the reviews customers send you, and they’ll show on the product page."}</p>
            {!rows.length && (
              <button type="button" className="ad-btn primary" onClick={() => setEditing(blank())}>
                {Icon.plus} Add review
              </button>
            )}
          </div>
        )}
      </Card>

      {editing && (
        <ReviewForm
          key={`${editing.slug}-${editing.index}`}
          start={editing}
          saving={saving}
          onSave={save}
          onDelete={remove}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

function ReviewForm({ start, saving, onSave, onDelete, onClose }) {
  const [slug, setSlug] = useState(start.slug);
  const [r, setR] = useState(start.review);
  const [find, setFind] = useState("");
  const isNew = start.index < 0;
  const product = slug && getProduct(slug);
  const set = (k) => (v) => setR((x) => ({ ...x, [k]: v }));

  const options = useMemo(() => {
    const s = find.trim().toLowerCase();
    return allProducts.filter((p) => !s || p.name.toLowerCase().includes(s));
  }, [find]);

  const close = () => {
    const changed = slug !== start.slug || JSON.stringify(r) !== JSON.stringify(start.review);
    if (changed && !window.confirm("Close without saving this review?")) return;
    onClose();
  };

  return (
    <Modal
      wide
      title={isNew ? "Add review" : "Edit review"}
      onClose={close}
      footer={
        <>
          {!isNew && (
            <button type="button" className="ad-btn danger-ghost" onClick={() => onDelete(start.slug, start.index, start.review.name)} disabled={saving}>
              {Icon.trash} Delete
            </button>
          )}
          <span style={{ flex: 1 }} />
          <button type="button" className="ad-btn ghost" onClick={close} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="ad-btn primary" onClick={() => onSave({ slug, index: start.index, review: r, from: isNew ? null : start.slug })} disabled={saving}>
            {saving ? "Saving…" : isNew ? "Add review" : "Save review"}
          </button>
        </>
      }
    >
      <div className="ad-review-form">
        <Field label="Product" wide>
          {product ? (
            <div className="ad-review-picked">
              <Thumb src={product.images[0]?.card} size={36} />
              <b>{product.name}</b>
              <button type="button" className="ad-btn ghost sm" onClick={() => setSlug("")}>
                Change
              </button>
            </div>
          ) : (
            <div className="ad-review-pick">
              <input className="ad-input" placeholder={`Search ${allProducts.length} products…`} value={find} onChange={(e) => setFind(e.target.value)} autoFocus />
              <ul>
                {options.map((p) => (
                  <li key={p.slug}>
                    <button type="button" onClick={() => setSlug(p.slug)}>
                      <Thumb src={p.images[0]?.card} size={28} />
                      <span>{p.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Field>

        <div className="ad-grid">
          <Field label="Customer name">
            <Text value={r.name} onChange={set("name")} placeholder="e.g. Rahul S." />
          </Field>
          <Field label="Date">
            <Text value={r.date} onChange={set("date")} placeholder={today()} />
          </Field>
          <Field label="Stars">
            <div className="ad-seg ad-star-pick" role="radiogroup" aria-label="Stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={Number(r.rating) === n} className={Number(r.rating) >= n ? "is-on" : ""} onClick={() => set("rating")(String(n))}>
                  ★
                </button>
              ))}
            </div>
          </Field>
          <Field label="Size bought">
            <select className="ad-input" value={r.size} onChange={(e) => set("size")(e.target.value)}>
              <option value="">Not given</option>
              {sortSizes(product?.sizes || []).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Review" wide>
            <Area value={r.text} onChange={set("text")} rows={4} placeholder="In the customer’s own words" />
          </Field>
        </div>
        <Toggle checked={!r.hidden} onChange={(on) => set("hidden")(!on)} label={r.hidden ? "Hidden from the website" : "Shown on the website"} />
      </div>
    </Modal>
  );
}
