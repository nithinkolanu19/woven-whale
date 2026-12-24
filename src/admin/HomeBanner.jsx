import React, { useState } from "react";
import { collections, heroSlides } from "../data/site.js";
import { saveHeroSlides } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { Area, Card, Field, Icon, ImageField, Modal, PageHeader, SaveBar, Text, Toggle, useAdmin, useDirty } from "./ui.jsx";

const blank = {
  hidden: false,
  eyebrow: "",
  title: "",
  text: "",
  cta: "Shop now",
  to: "/shop/all",
  image: "",
  alt: "",
  tone: "#e4ddd2",
};

export default function HomeBanner() {
  const { notify, changed } = useAdmin();
  const [saved, setSaved] = useState(() => structuredClone(heroSlides));
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useDirty(dirty);

  const shown = draft.filter((s) => !s.hidden).length;

  const set = (i, key, v) =>
    setDraft((d) => d.map((s, k) => (k === i ? { ...s, [key]: v } : s)));

  const save = async () => {
    if (!draft.some((s) => !s.hidden)) {
      notify("Show at least one banner, or the top of the home page will be empty.", "error");
      return;
    }
    const missing = draft.findIndex((s) => !s.hidden && !s.image);
    if (missing >= 0) {
      notify(`Banner ${missing + 1} is shown but has no photo.`, "error");
      return;
    }
    // The photo description for screen readers follows the title.
    const clean = draft.map((s) => ({ ...s, alt: s.alt || s.title }));
    setSaving(true);
    try {
      await saveHeroSlides(clean);
      await reloadContent();
      setSaved(clean);
      setDraft(clean);
      changed();
      notify("Home banner saved");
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
        title="Home Banner"
        text={`The large banner at the top of the home page. ${shown === 1 ? "1 banner is shown." : `${shown} banners are shown, and they rotate every 6 seconds.`}`}
        actions={
          <>
            <a className="ad-btn ghost" href="#/" target="_blank" rel="noreferrer">
              {Icon.external} View on store
            </a>
            <button type="button" className="ad-btn primary" onClick={() => setDraft((d) => [...d, { ...blank, hidden: true }])}>
              {Icon.plus} Add banner
            </button>
          </>
        }
      />

      <datalist id="banner-links">
        {collections.map((c) => (
          <option key={c.slug} value={`/shop/${c.slug}`}>
            {c.title}
          </option>
        ))}
      </datalist>

      <div className="ad-stack">
        {draft.map((s, i) => (
          <Card
            key={i}
            className={s.hidden ? "ad-banner is-off" : "ad-banner"}
            title={
              <span className="ad-banner-title">
                Banner {i + 1}
                {s.title && <span className="ad-muted"> · {s.title}</span>}
              </span>
            }
            actions={
              <div className="ad-banner-actions">
                <Toggle checked={!s.hidden} onChange={(on) => set(i, "hidden", !on)} label={s.hidden ? "Hidden" : "Shown on home page"} />
                <button type="button" className="ad-icon-btn" aria-label={`Delete banner ${i + 1}`} onClick={() => setRemoving(i)}>
                  {Icon.trash}
                </button>
              </div>
            }
          >
            <div className="ad-banner-body">
              <ImageField label="Photo" hint="A wide photo works best. The person is kept in view near the top." ratio="4 / 3" value={s.image} onChange={(v) => set(i, "image", v)} />
              <div className="ad-grid">
                <Field label="Small heading above the title">
                  <Text value={s.eyebrow} onChange={(v) => set(i, "eyebrow", v)} />
                </Field>
                <Field label="Title">
                  <Text value={s.title} onChange={(v) => set(i, "title", v)} />
                </Field>
                <Field label="Text" wide>
                  <Area value={s.text} onChange={(v) => set(i, "text", v)} rows={2} />
                </Field>
                <Field label="Button text">
                  <Text value={s.cta} onChange={(v) => set(i, "cta", v)} />
                </Field>
                <Field label="Button opens" hint="Pick a shop page, or paste a page address like /product/akriti-handwoven-cotton-shirt.">
                  <input className="ad-input" list="banner-links" value={s.to} onChange={(e) => set(i, "to", e.target.value)} />
                </Field>
                <Field label="Background colour" hint="Shown beside the photo on computers.">
                  <span className="ad-inline">
                    <input type="color" className="ad-color" value={s.tone || "#e4ddd2"} onChange={(e) => set(i, "tone", e.target.value)} />
                    <span className="ad-muted">{s.tone}</span>
                  </span>
                </Field>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {removing !== null && (
        <Modal
          title="Delete this banner?"
          onClose={() => setRemoving(null)}
          footer={
            <>
              <button type="button" className="ad-btn ghost" onClick={() => setRemoving(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="ad-btn danger"
                onClick={() => {
                  setDraft((d) => d.filter((_, k) => k !== removing));
                  setRemoving(null);
                }}
              >
                Delete banner
              </button>
            </>
          }
        >
          <p>
            <strong>Banner {removing + 1}{draft[removing]?.title ? `, “${draft[removing].title}”` : ""}</strong> will be removed when you save.
          </p>
          <p className="ad-hint">To take it off the home page for now and keep it, switch it to Hidden instead.</p>
        </Modal>
      )}

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setDraft(saved)} />
    </>
  );
}
