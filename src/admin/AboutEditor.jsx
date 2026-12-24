import React, { useEffect, useState } from "react";
import { about, aboutImages, testimonials } from "../data/site.js";
import { saveAbout } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { Area, Card, Field, Icon, ImageField, ObjectList, PageHeader, SaveBar, StringList, Text, useAdmin, useDirty } from "./ui.jsx";

const current = () => structuredClone({ about, aboutImages, testimonials });

const sections = [
  ["story", "Story"],
  ["photos", "Photos"],
  ["numbers", "Numbers"],
  ["philosophy", "Philosophy"],
  ["belief", "What we believe"],
  ["values", "Values"],
  ["process", "Behind the weave"],
  ["voices", "Customer quotes"],
];

export default function AboutEditor() {
  const { notify, changed } = useAdmin();
  const [saved, setSaved] = useState(current);
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useDirty(dirty);

  const a = draft.about;
  // set("about.philosophy.title", v)
  const set = (path, v) =>
    setDraft((d) => {
      const next = structuredClone(d);
      const keys = path.split(".");
      let o = next;
      for (const k of keys.slice(0, -1)) o = o[k];
      o[keys.at(-1)] = v;
      return next;
    });
  const bind = (path) => {
    const v = path.split(".").reduce((o, k) => o?.[k], draft);
    return { value: v, onChange: (x) => set(path, x) };
  };

  const save = async () => {
    setSaving(true);
    try {
      await saveAbout(draft);
      await reloadContent();
      setSaved(draft);
      changed();
      notify("About Us saved");
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
    } finally {
      setSaving(false);
    }
  };

  // Highlight the side-list entry for the part of the page being looked at.
  const [inView, setInView] = useState(sections[0][0]);
  useEffect(() => {
    const onScroll = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let on = sections[0][0];
      for (const [id] of sections) {
        const el = document.getElementById(`about-${id}`);
        if (el && el.getBoundingClientRect().top <= 140) on = id;
      }
      setInView(atEnd ? sections[sections.length - 1][0] : on);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Storefront page"
        title="About Us"
        text="Every piece of text and every photo on the About Us page."
        actions={
          <a className="ad-btn ghost" href="#/about" target="_blank" rel="noreferrer">
            {Icon.external} View on store
          </a>
        }
      />

      <div className="ad-with-toc">
        <nav className="ad-toc" aria-label="About Us sections">
          {sections.map(([id, label]) => (
            <a key={id} href={`#/admin/about`} className={inView === id ? "is-on" : ""} aria-current={inView === id ? "true" : undefined} onClick={(e) => {
              e.preventDefault();
              document.getElementById(`about-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}>
              {label}
            </a>
          ))}
        </nav>

        <div className="ad-stack">
          <div id="about-story">
            <Card title="Story" text="The opening of the page, beside the main photo.">
              <div className="ad-grid">
                <Field label="Small heading above the title">
                  <Text {...bind("about.eyebrow")} />
                </Field>
                <Field label="Lead line" hint="Shown in bold under the title.">
                  <Text {...bind("about.lead")} />
                </Field>
                <Field label="Title, first line">
                  <Text {...bind("about.title.0")} />
                </Field>
                <Field label="Title, second line" hint="Shown in the accent style.">
                  <Text {...bind("about.title.1")} />
                </Field>
                <StringList label="Paragraphs" items={a.body} onChange={(v) => set("about.body", v)} multiline addLabel="Add paragraph" />
              </div>
            </Card>
          </div>

          <div id="about-photos">
            <Card title="Photos" text="Upload a new photo or paste a link to one. Tall photos work best except for the wide banner.">
              <div className="ad-image-grid">
                <ImageField label="Main photo" hint="Also used on the home page." {...bind("aboutImages.hero")} />
                <ImageField label="Small overlapping photo" {...bind("aboutImages.a")} />
                <ImageField label="“Behind the weave” photo" {...bind("aboutImages.c")} />
                <ImageField label="Wide banner" hint="Behind “What we believe”. Also used on the home page." ratio="3 / 2" {...bind("aboutImages.wide")} />
              </div>
            </Card>
          </div>

          <div id="about-numbers">
            <Card title="Numbers" text="The row of figures under the opening.">
              <ObjectList
                items={a.stats}
                onChange={(v) => set("about.stats", v)}
                fields={[
                  { key: "value", label: "Number" },
                  { key: "label", label: "Label" },
                ]}
                blank={{ value: "", label: "" }}
                addLabel="Add number"
              />
            </Card>
          </div>

          <div id="about-philosophy">
            <Card title="Philosophy">
              <div className="ad-grid">
                <Field label="Small heading">
                  <Text {...bind("about.philosophy.title")} />
                </Field>
                <Field label="Headline">
                  <Text {...bind("about.philosophy.lines.0")} />
                </Field>
                <Field label="Text under the headline" wide>
                  <Area {...bind("about.philosophy.lines.1")} rows={2} />
                </Field>
                <StringList label="“Our focus is on” list" items={a.philosophy.focus} onChange={(v) => set("about.philosophy.focus", v)} addLabel="Add item" />
              </div>
            </Card>
          </div>

          <div id="about-belief">
            <Card title="What we believe" text="The quote over the wide banner photo.">
              <div className="ad-grid">
                <Field label="Small heading">
                  <Text {...bind("about.belief.eyebrow")} />
                </Field>
                <span />
                <Field label="Quote, first line">
                  <Text {...bind("about.belief.quote.0")} />
                </Field>
                <Field label="Quote, second line">
                  <Text {...bind("about.belief.quote.1")} />
                </Field>
                <Field label="Text" wide>
                  <Area {...bind("about.belief.text")} rows={4} />
                </Field>
              </div>
            </Card>
          </div>

          <div id="about-values">
            <Card title="Values" text="The three cards with an icon each. The icon can be any emoji.">
              <ObjectList
                items={a.pillars}
                onChange={(v) => set("about.pillars", v)}
                fields={[
                  { key: "icon", label: "Icon" },
                  { key: "title", label: "Title" },
                  { key: "text", label: "Text", multiline: true },
                ]}
                blank={{ icon: "✨", title: "", text: "" }}
                addLabel="Add value"
              />
            </Card>
          </div>

          <div id="about-process">
            <Card title="Behind the weave" text="The numbered steps beside the photo.">
              <div className="ad-grid">
                <Field label="Small heading">
                  <Text {...bind("about.process.eyebrow")} />
                </Field>
                <Field label="Title">
                  <Text {...bind("about.process.title")} />
                </Field>
                <ObjectList
                  label="Steps"
                  items={a.process.steps}
                  onChange={(v) => set("about.process.steps", v)}
                  fields={[
                    { key: "title", label: "Title" },
                    { key: "text", label: "Text", multiline: true },
                  ]}
                  blank={{ title: "", text: "" }}
                  addLabel="Add step"
                />
              </div>
            </Card>
          </div>

          <div id="about-voices">
            <Card title="Customer quotes" text="“What our community says”. These quotes also appear on the home page.">
              <ObjectList
                items={draft.testimonials}
                onChange={(v) => set("testimonials", v)}
                fields={[
                  { key: "name", label: "Name" },
                  { key: "place", label: "Place" },
                  { key: "quote", label: "Quote", multiline: true },
                ]}
                blank={{ name: "", place: "", quote: "" }}
                addLabel="Add quote"
              />
            </Card>
          </div>
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setDraft(saved)} />
    </>
  );
}
