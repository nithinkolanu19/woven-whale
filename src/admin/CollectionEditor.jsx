import React, { useMemo, useState } from "react";
import { getProduct, inCollection, inr, weaveOf } from "../lib/catalog.js";
import { colourSections, editableCollections, findSection, reloadContent } from "../lib/content.js";
import { resetCollection, saveCollection } from "../lib/api.js";
import { AdminLink, Badge, Card, Icon, Modal, PageHeader, PositionInput, ShopBySwitch, SaveBar, Thumb, move, useAdmin, useDirty } from "./ui.jsx";

const slugsOf = (slug, opts) => inCollection(slug, opts).map((p) => p.slug);

export default function CollectionEditor({ slug }) {
  const meta = findSection(slug);
  const occasion = meta.group === "occasion";
  const colour = meta.group === "colour";
  const tabs = occasion ? editableCollections.filter((c) => c.group === "occasion") : colour ? colourSections : editableCollections.filter((c) => !c.group);
  const { notify, changed, go } = useAdmin();
  const [saved, setSaved] = useState(() => slugsOf(slug));
  const [list, setList] = useState(saved);
  const [removing, setRemoving] = useState(null); // product waiting for "Remove?" to be confirmed
  const [saving, setSaving] = useState(false);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const dirty = list.join() !== saved.join();
  useDirty(dirty);
  const original = useMemo(() => slugsOf(slug, { original: true }), [slug]);
  const isOriginal = list.join() === original.join();

  const save = async () => {
    setSaving(true);
    try {
      await saveCollection(slug, list);
      await reloadContent();
      setSaved(list);
      changed();
      notify(`${meta.label} saved`);
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSaving(false);
    }
  };

  const restore = async () => {
    if (!window.confirm(`Put ${meta.label} back to how it was originally? Your changes to this section will be lost.`)) return;
    await resetCollection(slug);
    await reloadContent();
    const next = slugsOf(slug);
    setSaved(next);
    setList(next);
    changed();
    notify(`${meta.label} restored`);
  };

  const drop = (to) => {
    if (dragFrom !== null && dragFrom !== to) setList(move(list, dragFrom, to));
    setDragFrom(null);
    setDragOver(null);
  };

  return (
    <>
      {(occasion || colour) && <ShopBySwitch on={occasion ? "occasion" : "colour"} />}
      <PageHeader
        eyebrow={colour ? "Shop by colour" : "Storefront section"}
        title={occasion ? "Shop by occasion" : colour ? `${meta.label} shirts` : "Product sections"}
        text={
          occasion
            ? "The Work, Weekend and Festive tiles on the home page and their pages. Each tile shows the main photo of the first product in its list."
            : colour
            ? `${meta.where} The home page shows the first six.`
            : meta.where
        }
        actions={
          <>
            {colour && (
              <button type="button" className="ad-btn ghost" onClick={() => go("/admin/colours")}>
                {Icon.left} All colours
              </button>
            )}
            {!isOriginal && (
              <button type="button" className="ad-btn ghost" onClick={restore}>
                Restore original
              </button>
            )}
            <a className="ad-btn ghost" href={`#/shop/${slug}`} target="_blank" rel="noreferrer">
              {Icon.external} View on store
            </a>
            <button type="button" className="ad-btn primary" onClick={() => go(`/admin/collections/${slug}/add`)}>
              {Icon.plus} Add products
            </button>
          </>
        }
      />

      <div className={tabs ? "ad-with-toc" : undefined}>
      {tabs && (
        <nav className="ad-toc is-tabs" aria-label={colour ? "Colours" : occasion ? "Shop by occasion" : "Product sections"}>
          {tabs.map((c) => (
              <a
                key={c.slug}
                href={`#/admin/collections/${c.slug}`}
                className={c.slug === slug ? "is-on" : ""}
                aria-current={c.slug === slug ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(`/admin/collections/${c.slug}`);
                }}
              >
                {c.swatch && <span className="ad-swatch is-sm" style={{ background: c.swatch }} aria-hidden="true" />}
                {c.label}
              </a>
            ))}
        </nav>
      )}
      <Card
        title={tabs ? `${meta.label} · ${list.length} ${list.length === 1 ? "product" : "products"}` : `${list.length} ${list.length === 1 ? "product" : "products"}`}
        text="To change the order, type a new number in the box next to a product and press Enter. Number 1 shows first. You can also drag a row by its handle."
      >
        {list.length === 0 ? (
          <div className="ad-empty">
            <p>This section is empty, so customers will see nothing here.</p>
            <button type="button" className="ad-btn primary" onClick={() => go(`/admin/collections/${slug}/add`)}>
              {Icon.plus} Add products
            </button>
          </div>
        ) : (
          <ol className="ad-rows">
            {list.map((s, i) => {
              const p = getProduct(s);
              if (!p) return null;
              return (
                <li
                  key={s}
                  className={`ad-row${dragOver === i ? " is-over" : ""}${dragFrom === i ? " is-dragging" : ""}`}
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
                  <span className="ad-grip" title="Drag to reorder">
                    {Icon.drag}
                  </span>
                  <PositionInput index={i} total={list.length} onMove={(to) => setList(move(list, i, to))} label={`Position of ${p.name}`} />
                  <Thumb src={p.images[0]?.card} alt={p.name} />
                  <div className="ad-row-main">
                    <AdminLink to={`/admin/products/${p.slug}`} className="ad-row-name">
                      {p.name}
                    </AdminLink>
                    <span className="ad-muted">
                      {weaveOf(p)} · {inr(p.price)}
                    </span>
                  </div>
                  {!p.inStock && <Badge tone="warn">Out of stock</Badge>}
                  <div className="ad-rowtools">
                    <button type="button" className="ad-icon-btn danger" onClick={() => setRemoving(p)} aria-label={`Remove ${p.name} from ${meta.label}`} title="Remove from this section">
                      {Icon.close}
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Card>
      </div>

      {removing && (
        <Modal
          title={`Remove from ${meta.label}?`}
          onClose={() => setRemoving(null)}
          footer={
            <>
              <button type="button" className="ad-btn ghost" onClick={() => setRemoving(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="ad-btn danger"
                autoFocus
                onClick={() => {
                  setList(list.filter((x) => x !== removing.slug));
                  setRemoving(null);
                }}
              >
                Remove
              </button>
            </>
          }
        >
          <div className="ad-confirm">
            <Thumb src={removing.images[0]?.card} alt={removing.name} size={56} />
            <p>
              <strong>{removing.name}</strong> will no longer show in {meta.label}. It stays in Shop All and its other categories, and you can add it back at any time.
            </p>
          </div>
        </Modal>
      )}

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setList(saved)} />
    </>
  );
}
