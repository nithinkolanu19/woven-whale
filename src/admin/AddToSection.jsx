import React, { useMemo, useState } from "react";
import { allProducts, inCollection, inr, weaveOf } from "../lib/catalog.js";
import { findSection, reloadContent } from "../lib/content.js";
import { saveCollection } from "../lib/api.js";
import { AdminLink, Badge, Icon, PageHeader, useAdmin, useDirty } from "./ui.jsx";

// Opened from a section's "Add products" button. Shows only the products that
// aren't in the section yet; tap photos to pick them, then add them all at once.
export default function AddToSection({ slug }) {
  const section = findSection(slug);
  const { go, notify, changed } = useAdmin();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState([]);
  const [saving, setSaving] = useState(false);
  useDirty(picked.length > 0 && !saving);

  const current = useMemo(() => inCollection(slug).map((p) => p.slug), [slug]);
  // Colour variants show through their main product, so they can't be added on their own.
  const available = useMemo(() => allProducts.filter((p) => !p.variantOf && !current.includes(p.slug)), [current]);
  const term = q.trim().toLowerCase();
  const shown = available.filter((p) => !term || `${p.name} ${p.sku} ${weaveOf(p)}`.toLowerCase().includes(term));

  const toggle = (s) => setPicked((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s]));
  const back = () => go(`/admin/collections/${slug}`);

  const add = async () => {
    setSaving(true);
    try {
      await saveCollection(slug, [...current, ...picked]);
      await reloadContent();
      changed();
      notify(`Added ${picked.length} to ${section.label}`);
      setPicked([]);
      window.location.hash = `/admin/collections/${slug}`;
    } catch (e) {
      notify(e.message || "Couldn’t add", "error");
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={<AdminLink to={`/admin/collections/${slug}`}>← {section.label}</AdminLink>}
        title={`Add to ${section.label}`}
        text={
          available.length
            ? `Tap the products you want to add. ${current.length} ${current.length === 1 ? "product is" : "products are"} already in ${section.label}, so ${current.length === 1 ? "it isn’t" : "they aren’t"} shown here.`
            : undefined
        }
      />

      {available.length === 0 ? (
        <div className="ad-card ad-empty">
          <p>Every product is already in {section.label}.</p>
          <button type="button" className="ad-btn" onClick={back}>
            Back to {section.label}
          </button>
        </div>
      ) : (
        <>
          <div className="ad-filters">
            <div className="ad-search">
              {Icon.search}
              <input className="ad-input" placeholder="Search by name, SKU or weave" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
            </div>
          </div>

          <div className="ad-pickgrid">
            {shown.map((p) => {
              const on = picked.includes(p.slug);
              return (
                <button key={p.slug} type="button" className={`ad-pickcard${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => toggle(p.slug)}>
                  <span className="ad-pickcard-img">
                    {p.images[0] ? <img src={p.images[0].card} alt="" loading="lazy" /> : Icon.image}
                    <span className="ad-pickcard-check" aria-hidden="true">
                      {on && <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>}
                    </span>
                    {p.hidden && <Badge>Hidden</Badge>}
                    {!p.hidden && !p.inStock && <Badge tone="warn">Sold out</Badge>}
                  </span>
                  <span className="ad-pickcard-name">{p.name}</span>
                  <span className="ad-muted">
                    {weaveOf(p)} · {inr(p.price)}
                  </span>
                </button>
              );
            })}
          </div>
          {!shown.length && <p className="ad-muted ad-pad">No products match “{q}”.</p>}
        </>
      )}

      <div className="ad-bulkbar is-on">
        <span>
          {picked.length ? (
            <>
              <strong>{picked.length}</strong> selected
              <button type="button" className="ad-textbtn light" onClick={() => setPicked([])}>
                Clear
              </button>
            </>
          ) : (
            <span className="ad-bulk-label">Tap products to select them</span>
          )}
        </span>
        <div>
          <button type="button" className="ad-btn sm" onClick={back} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="ad-btn sm primary" disabled={saving || !picked.length} onClick={add}>
            {saving ? "Adding…" : picked.length ? `Add ${picked.length} to ${section.label}` : `Add to ${section.label}`}
          </button>
        </div>
      </div>
    </>
  );
}
