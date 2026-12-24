import React, { useState } from "react";
import { announcement } from "../data/site.js";
import AnnounceBar, { announceIcons } from "../components/AnnounceBar.jsx";
import { saveAnnouncement } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { Card, Field, Icon, PageHeader, SaveBar, Text, Toggle, useAdmin, useDirty, useUploader } from "./ui.jsx";

// Editor for the thin bar above the header: its text and the symbols on each side.
export default function TopBarEditor() {
  const { notify, changed } = useAdmin();
  const [saved, setSaved] = useState(() => structuredClone(announcement));
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const { pick, busy, fileInput } = useUploader();
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useDirty(dirty);

  const set = (key, v) => setDraft((d) => ({ ...d, [key]: v }));

  const save = async () => {
    if (!draft.strong.trim() && !draft.rest.trim()) {
      notify("Add some text, or switch the bar to Hidden.", "error");
      return;
    }
    if (draft.icon === "image" && !draft.iconImage) {
      notify("Upload an image for the sides, or pick a symbol.", "error");
      return;
    }
    setSaving(true);
    try {
      await saveAnnouncement(draft);
      await reloadContent();
      setSaved(draft);
      changed();
      notify("Top bar saved");
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSaving(false);
    }
  };

  const choices = [...Object.entries(announceIcons).map(([k, v]) => [k, v.label]), ["image", "Upload image"], ["none", "None"]];

  return (
    <>
      <PageHeader
        eyebrow="Every page"
        title="Top Bar"
        text="The thin bar above the menu, on every page of the store."
        actions={
          <a className="ad-btn ghost" href="#/" target="_blank" rel="noreferrer">
            {Icon.external} View on store
          </a>
        }
      />

      <div className="ad-stack">
        <Card title="Preview" text="How the bar looks with your changes. On phones the side symbols are hidden.">
          <div className="ad-topbar-preview">
            {draft.hidden ? <p className="ad-muted">The bar is hidden.</p> : <AnnounceBar bar={draft} />}
          </div>
        </Card>

        <Card
          title="Text"
          actions={<Toggle checked={!draft.hidden} onChange={(on) => set("hidden", !on)} label={draft.hidden ? "Hidden" : "Shown on store"} />}
        >
          <div className="ad-grid">
            <Field label="Bold text" hint="Shown first, in bold.">
              <Text value={draft.strong} onChange={(v) => set("strong", v)} />
            </Field>
            <Field label="Regular text" hint="Shown after a | line. Leave empty to show only the bold text.">
              <Text value={draft.rest} onChange={(v) => set("rest", v)} />
            </Field>
            <Field label="Bar colour">
              <span className="ad-inline">
                <input type="color" className="ad-color" value={draft.background || "#ffffff"} onChange={(e) => set("background", e.target.value)} />
                <span className="ad-muted">{draft.background}</span>
              </span>
            </Field>
            <Field label="Text colour">
              <span className="ad-inline">
                <input type="color" className="ad-color" value={draft.color || "#17202b"} onChange={(e) => set("color", e.target.value)} />
                <span className="ad-muted">{draft.color}</span>
              </span>
            </Field>
          </div>
        </Card>

        <Card title="Left and right symbols" text="The small symbols on both ends of the bar.">
          <div className="ad-grid">
            <div className="ad-field is-wide">
              <span className="ad-label">Symbol</span>
              <div className="ad-seg ad-seg-wrap">
                {choices.map(([k, label]) => (
                  <button key={k} type="button" className={draft.icon === k ? "is-on" : ""} onClick={() => {
                      set("icon", k);
                      // Open the file picker straight away the first time.
                      if (k === "image" && !draft.iconImage) pick((urls) => set("iconImage", urls[0]));
                    }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {draft.icon === "image" && (
              <div className="ad-field is-wide">
                <span className="ad-label">Your image</span>
                <span className="ad-inline">
                  {draft.iconImage && <img src={draft.iconImage} alt="" className="ad-topbar-icon" />}
                  <button type="button" className="ad-btn ghost sm" disabled={busy} onClick={() => pick((urls) => set("iconImage", urls[0]))}>
                    {Icon.upload} {busy ? "Uploading…" : draft.iconImage ? "Change image" : "Upload image"}
                  </button>
                </span>
                <span className="ad-hint">A small square image or logo with a see-through background works best (PNG).</span>
              </div>
            )}

            {draft.icon !== "none" && (
              <>
                <Field label="How many on each side">
                  <input
                    className="ad-input"
                    type="number"
                    min={1}
                    max={8}
                    value={draft.iconCount}
                    onChange={(e) => set("iconCount", Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
                  />
                </Field>
                {draft.icon !== "image" && (
                  <Field label="Symbol colour">
                    <span className="ad-inline">
                      <input type="color" className="ad-color" value={draft.iconColor || "#d8a23a"} onChange={(e) => set("iconColor", e.target.value)} />
                      <span className="ad-muted">{draft.iconColor}</span>
                    </span>
                  </Field>
                )}
              </>
            )}
          </div>
        </Card>
      </div>

      {fileInput}
      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setDraft(saved)} />
    </>
  );
}
