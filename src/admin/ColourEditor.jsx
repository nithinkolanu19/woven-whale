import React, { useState } from "react";
import { colourFamilies } from "../data/colours.js";
import { homeColours } from "../data/site.js";
import { inCollection } from "../lib/catalog.js";
import { saveHomeColours } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { Card, Icon, PageHeader, PositionInput, ShopBySwitch, SaveBar, Toggle, move, useAdmin, useDirty } from "./ui.jsx";

// Editor for the home page "Shop by colour" section: which colours show, and in what order.
const startRows = () => {
  const shown = homeColours.filter((s) => colourFamilies.some((c) => c.slug === s));
  const rest = colourFamilies.map((c) => c.slug).filter((s) => !shown.includes(s));
  return [...shown.map((slug) => ({ slug, on: true })), ...rest.map((slug) => ({ slug, on: false }))];
};

export default function ColourEditor() {
  const { notify, changed, go } = useAdmin();
  const [saved, setSaved] = useState(startRows);
  const [rows, setRows] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const dirty = JSON.stringify(rows) !== JSON.stringify(saved);
  useDirty(dirty);

  const shownCount = rows.filter((r) => r.on).length;

  const drop = (to) => {
    if (dragFrom !== null && dragFrom !== to) setRows(move(rows, dragFrom, to));
    setDragFrom(null);
    setDragOver(null);
  };

  const save = async () => {
    if (!shownCount) {
      notify("Show at least one colour, or the section will be empty.", "error");
      return;
    }
    setSaving(true);
    try {
      await saveHomeColours(rows.filter((r) => r.on).map((r) => r.slug));
      await reloadContent();
      setSaved(rows);
      changed();
      notify("Shop by colour saved");
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ShopBySwitch on="colour" />
      <PageHeader
        eyebrow="Home page"
        title="Shop by colour"
        text="The colour circles on the home page. Switch a colour on to show it, and type a number (or drag) to set the order. The first one is selected when the page opens."
        actions={
          <a className="ad-btn ghost" href="#/" target="_blank" rel="noreferrer">
            {Icon.external} View on store
          </a>
        }
      />

      <Card title={`${shownCount} of ${rows.length} colours shown`} text="Five or six colours fit best. Each shows up to six of its products. Use Edit to choose which shirts belong to a colour.">
        <ol className="ad-rows">
          {rows.map((r, i) => {
            const c = colourFamilies.find((f) => f.slug === r.slug);
            const count = inCollection(`colour-${r.slug}`).length;
            return (
              <li
                key={r.slug}
                className={`ad-row${dragOver === i ? " is-over" : ""}${dragFrom === i ? " is-dragging" : ""}${r.on ? "" : " is-off"}`}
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
                <PositionInput index={i} total={rows.length} onMove={(to) => setRows(move(rows, i, to))} label={`Position of ${c.name}`} />
                <span className="ad-swatch" style={{ background: c.swatch }} aria-hidden="true" />
                <div className="ad-row-main">
                  <span className="ad-row-name">{c.name}</span>
                  <span className="ad-muted">
                    {count} {count === 1 ? "product" : "products"}
                  </span>
                </div>
                <button type="button" className="ad-btn ghost sm" onClick={() => go(`/admin/collections/colour-${r.slug}`)} aria-label={`Edit ${c.name} shirts`}>
                  Edit
                </button>
                <Toggle checked={r.on} onChange={(on) => setRows(rows.map((x, k) => (k === i ? { ...x, on } : x)))} label={r.on ? "Shown" : "Hidden"} />
              </li>
            );
          })}
        </ol>
      </Card>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setRows(saved)} />
    </>
  );
}
