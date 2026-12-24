import React, { useState } from "react";
import { gram } from "../data/site.js";
import { defaultGramPhotos } from "../lib/catalog.js";
import { saveGram } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { Area, Card, Field, Icon, PageHeader, SaveBar, Text, Toggle, move, useAdmin, useDirty, useUploader } from "./ui.jsx";

// Editor for the "We're on the Gram" section near the bottom of the home page.
const start = () => {
  const g = structuredClone(gram);
  // Show the photos the store is using now, so they can be edited directly.
  if (!g.photos.length) g.photos = defaultGramPhotos();
  return g;
};

export default function GramEditor() {
  const { notify, changed } = useAdmin();
  const [saved, setSaved] = useState(start);
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useDirty(dirty);

  const set = (key, v) => setDraft((d) => ({ ...d, [key]: v }));

  const save = async () => {
    if (!draft.title.trim()) {
      notify("Add a heading for the section.", "error");
      return;
    }
    if (!draft.photos.length) {
      notify("Add at least one photo.", "error");
      return;
    }
    if (draft.button && !/^https?:\/\//.test(draft.link.trim())) {
      notify("The button link should start with https://", "error");
      return;
    }
    const clean = { ...draft, link: draft.link.trim() };
    setSaving(true);
    try {
      await saveGram(clean);
      await reloadContent();
      setSaved(clean);
      setDraft(clean);
      changed();
      notify("Instagram section saved");
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Home page"
        title="Instagram"
        text="The “We’re on the Gram” section near the bottom of the home page, just above the footer."
        actions={
          <a className="ad-btn ghost" href="#/" target="_blank" rel="noreferrer">
            {Icon.external} View on store
          </a>
        }
      />

      <div className="ad-stack">
        <Card
          title="Section"
          actions={<Toggle checked={!draft.hidden} onChange={(on) => set("hidden", !on)} label={draft.hidden ? "Hidden" : "Shown on home page"} />}
        >
          <div className="ad-grid">
            <Field label="Heading">
              <Text value={draft.title} onChange={(v) => set("title", v)} />
            </Field>
            <Field label="Button text" hint="Leave empty to hide the button.">
              <Text value={draft.button} onChange={(v) => set("button", v)} />
            </Field>
            <Field label="Text" wide>
              <Area value={draft.text} onChange={(v) => set("text", v)} rows={2} />
            </Field>
            <Field label="Button opens" hint="Your Instagram profile link." wide>
              <Text value={draft.link} onChange={(v) => set("link", v)} />
            </Field>
          </div>
        </Card>

        <GramPhotos photos={draft.photos} onChange={(v) => set("photos", v)} />
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setDraft(saved)} />
    </>
  );
}

function GramPhotos({ photos, onChange }) {
  const { pick, busy, fileInput } = useUploader();
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const drop = (to) => {
    if (dragFrom !== null && dragFrom !== to) onChange(move(photos, dragFrom, to));
    setDragFrom(null);
    setDragOver(null);
  };

  return (
    <Card title="Photos" text="Drag photos to change the order, left to right. Six photos fill the strip on most screens.">
      <div className="ad-photos">
        {photos.map((src, i) => (
          <div
            key={`${src.slice(-40)}-${i}`}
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
            <img src={src} alt="" loading="lazy" draggable={false} />
            <button type="button" className="ad-photo-remove" onClick={() => onChange(photos.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} title="Remove photo">
              {Icon.close}
            </button>
          </div>
        ))}
        <button type="button" className="ad-photo-add" onClick={() => pick((urls) => onChange([...photos, ...urls]), true)} disabled={busy}>
          {Icon.upload}
          <span>{busy ? "Uploading…" : "Add photos"}</span>
        </button>
      </div>
      {fileInput}
    </Card>
  );
}
