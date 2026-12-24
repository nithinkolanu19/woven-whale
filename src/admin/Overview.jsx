import React, { useEffect, useState } from "react";
import { allProducts, inCollection } from "../lib/catalog.js";
import { editableCollections } from "../lib/content.js";
import { loadContent, resetAll, saveHomeSections } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { homeSections } from "../data/site.js";
import { Card, Icon, PageHeader, Thumb, Toggle, useAdmin } from "./ui.jsx";
import { startingStock, stockSummary } from "./stock.js";

export default function Overview() {
  const { go, notify, version, changed } = useAdmin();
  const [edited, setEdited] = useState(false);

  useEffect(() => {
    loadContent().then((doc) => setEdited(Boolean(doc)));
  }, [version]);

  const live = allProducts.filter((p) => !p.variantOf);
  const hidden = allProducts.filter((p) => p.hidden).length;
  const sums = allProducts.map((p) => stockSummary(p, startingStock(p)));
  const soldOutSizes = sums.filter((s) => s.out.length).length;
  const lowSizes = sums.filter((s) => s.low.length).length;

  const setSection = async (key, on, label) => {
    await saveHomeSections({ [key]: on });
    await reloadContent();
    changed();
    notify(`${label} ${on ? "shown on" : "hidden from"} the home page`);
  };

  const reset = async () => {
    if (!window.confirm("Throw away every change made in the admin and go back to the original products, sections and About Us page? This can’t be undone.")) return;
    await resetAll();
    notify("All changes discarded");
    window.location.reload();
  };

  return (
    <>
      <PageHeader eyebrow="Woven Whale admin" title="Overview" text="Pick a section to change what customers see on the store." />

      <div className="ad-stats">
        <button type="button" className="ad-stat" onClick={() => go("/admin/products")}>
          <strong>{live.length}</strong>
          <span>Products</span>
        </button>
        <button type="button" className="ad-stat" onClick={() => go("/admin/products?visible=hidden")}>
          <strong>{hidden}</strong>
          <span>Hidden from website</span>
        </button>
        <button type="button" className={`ad-stat${soldOutSizes ? " warn" : ""}`} onClick={() => go("/admin/products?stock=outsize")}>
          <strong>{soldOutSizes}</strong>
          <span>With a sold-out size</span>
        </button>
        <button type="button" className={`ad-stat${lowSizes ? " warn" : ""}`} onClick={() => go("/admin/products?stock=low")}>
          <strong>{lowSizes}</strong>
          <span>Running low</span>
        </button>
      </div>

      <h2 className="ad-section-title">Storefront sections</h2>
      <div className="ad-tiles">
        {editableCollections.map((c) => {
          const items = inCollection(c.slug);
          return (
            <button key={c.slug} type="button" className="ad-tile" onClick={() => go(`/admin/collections/${c.slug}`)}>
              <div className="ad-tile-head">
                <h3>{c.label}</h3>
                <span className="ad-count">{items.length}</span>
              </div>
              <p className="ad-muted">{c.where}</p>
              <div className="ad-tile-thumbs">
                {items.slice(0, 5).map((p) => (
                  <Thumb key={p.slug} src={p.images[0]?.card} size={40} />
                ))}
              </div>
              <span className="ad-tile-go">Manage {Icon.right}</span>
            </button>
          );
        })}
        <button type="button" className="ad-tile" onClick={() => go("/admin/about")}>
          <div className="ad-tile-head">
            <h3>About Us</h3>
          </div>
          <p className="ad-muted">The story, stats, values, customer quotes and photos on the About Us page.</p>
          <span className="ad-tile-go">Edit {Icon.right}</span>
        </button>
        <button type="button" className="ad-tile" onClick={() => go("/admin/products")}>
          <div className="ad-tile-head">
            <h3>Products</h3>
            <span className="ad-count">{live.length}</span>
          </div>
          <p className="ad-muted">Names, photos, prices, sizes, stock, descriptions, and whether each piece is shown on the website.</p>
          <span className="ad-tile-go">Open {Icon.right}</span>
        </button>
      </div>

      <Card title="Home page sections" text="Switch a section off to hide it from the home page. Its content is kept, so you can switch it back on any time.">
        <div className="ad-switch-row">
          <div>
            <strong>Customer reviews</strong>
            <p className="ad-muted">“Voices we carry with us”: the customer quotes with a photo, below Best Sellers.</p>
          </div>
          <Toggle checked={homeSections.voices} onChange={(on) => setSection("voices", on, "Customer reviews")} label={homeSections.voices ? "Shown" : "Hidden"} />
        </div>
        <div className="ad-switch-row">
          <div>
            <strong>Three promise cards</strong>
            <p className="ad-muted">“Made for Celebrations”, “Amazing customer service” and “Handcrafted With Heritage”, above “We’re on the Gram”.</p>
          </div>
          <Toggle checked={!!homeSections.promises} onChange={(on) => setSection("promises", on, "Promise cards")} label={homeSections.promises ? "Shown" : "Hidden"} />
        </div>
      </Card>

      <Card title="Saved changes" text={edited ? "Changes made in the admin are live on this browser’s copy of the store." : "Nothing has been changed yet. The store shows the original data."}>
        <p className="ad-note">Until the backend is connected, changes are kept only in this browser. Other people won’t see them, and clearing browser data removes them.</p>
        {edited && (
          <button type="button" className="ad-btn danger-ghost" onClick={reset}>
            {Icon.trash} Discard all changes
          </button>
        )}
      </Card>
    </>
  );
}
