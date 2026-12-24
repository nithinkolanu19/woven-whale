import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { uploadImage } from "../lib/api.js";

/* ---------- admin context: toasts and the unsaved-changes guard ---------- */

export const AdminCtx = createContext(null);
export const useAdmin = () => useContext(AdminCtx);

// Marks the current page as having unsaved changes while `dirty` is true.
export function useDirty(dirty) {
  const { setDirty } = useAdmin();
  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);
}

// A link inside the admin that asks before leaving unsaved changes.
export function AdminLink({ to, children, ...rest }) {
  const { go } = useAdmin();
  return (
    <a
      href={`#${to}`}
      onClick={(e) => {
        e.preventDefault();
        go(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/* ---------- icons ---------- */

const svg = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
export const Icon = {
  home: <svg {...svg}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>,
  spark: <svg {...svg}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" /></svg>,
  star: <svg {...svg}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>,
  gift: <svg {...svg}><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0" /></svg>,
  leaf: <svg {...svg}><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7" /></svg>,
  info: <svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>,
  box: <svg {...svg}><path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" /></svg>,
  shirt: <svg {...svg}><path d="M8 3l4 2 4-2 5 4-3 4-2-1v11H8V10l-2 1-3-4z" /></svg>,
  search: <svg {...svg}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>,
  plus: <svg {...svg}><path d="M12 5v14M5 12h14" /></svg>,
  up: <svg {...svg}><path d="M6 15l6-6 6 6" /></svg>,
  down: <svg {...svg}><path d="M6 9l6 6 6-6" /></svg>,
  left: <svg {...svg}><path d="M15 6l-6 6 6 6" /></svg>,
  right: <svg {...svg}><path d="M9 6l6 6-6 6" /></svg>,
  trash: <svg {...svg}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>,
  close: <svg {...svg}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  drag: <svg {...svg}><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></svg>,
  palette: <svg {...svg}><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.4-4-8.2-9-8.2z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10.5" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></svg>,
  megaphone: <svg {...svg}><path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6" /></svg>,
  camera: <svg {...svg}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5v.01" /></svg>,
  image: <svg {...svg}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></svg>,
  upload: <svg {...svg}><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>,
  link: <svg {...svg}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>,
  external: <svg {...svg}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>,
  logout: <svg {...svg}><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10" /></svg>,
  menu: <svg {...svg}><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  briefcase: <svg {...svg}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></svg>,
  sun: <svg {...svg}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>,
  tag: <svg {...svg}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.3" /></svg>,
  lamp: <svg {...svg}><path d="M12 3c2 3 4 4.5 4 8a4 4 0 0 1-8 0c0-3.5 2-5 4-8zM9 19h6M10 22h4" /></svg>,
};

/* ---------- layout pieces ---------- */

// Occasion / Colour switch at the top of the "Shop by occasion & colour" pages.
export function ShopBySwitch({ on }) {
  const { go } = useAdmin();
  return (
    <div className="ad-seg ad-shopby" role="group" aria-label="Shop by">
      <button type="button" className={on === "occasion" ? "is-on" : ""} aria-pressed={on === "occasion"} onClick={() => go("/admin/collections/work")}>
        Shop by occasion
      </button>
      <button type="button" className={on === "colour" ? "is-on" : ""} aria-pressed={on === "colour"} onClick={() => go("/admin/colours")}>
        Shop by colour
      </button>
    </div>
  );
}

export function PageHeader({ eyebrow, title, text, actions }) {
  return (
    <header className="ad-page-head">
      <div>
        {eyebrow && <p className="ad-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {text && <p className="ad-muted">{text}</p>}
      </div>
      {actions && <div className="ad-actions">{actions}</div>}
    </header>
  );
}

export function Card({ title, text, actions, children, className = "" }) {
  return (
    <section className={`ad-card ${className}`}>
      {(title || actions) && (
        <div className="ad-card-head">
          <div>
            {title && <h2>{title}</h2>}
            {text && <p className="ad-muted">{text}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, children, wide }) {
  return (
    <label className={`ad-field${wide ? " is-wide" : ""}`}>
      <span className="ad-label">{label}</span>
      {children}
      {hint && <span className="ad-hint">{hint}</span>}
    </label>
  );
}

export function Text({ value, onChange, ...rest }) {
  return <input className="ad-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function Area({ value, onChange, rows = 4, ...rest }) {
  return <textarea className="ad-input" rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className={`ad-toggle${checked ? " is-on" : ""}`} onClick={() => onChange(!checked)}>
      <span className="ad-toggle-track">
        <span />
      </span>
      {label}
    </button>
  );
}

export function Badge({ tone = "", children }) {
  return <span className={`ad-badge ${tone}`}>{children}</span>;
}

export function Thumb({ src, alt = "", size = 48 }) {
  return src ? (
    <img className="ad-thumb" src={src} alt={alt} width={size} height={Math.round(size * 1.25)} loading="lazy" />
  ) : (
    <span className="ad-thumb is-empty" style={{ width: size, height: Math.round(size * 1.25) }}>
      {Icon.image}
    </span>
  );
}

// Sticky bar at the bottom of a page with unsaved changes.
export function SaveBar({ dirty, saving, onSave, onDiscard, label = "Save changes" }) {
  return (
    <div className={`ad-savebar${dirty ? " is-on" : ""}`} aria-hidden={!dirty}>
      <span>
        <i /> You have unsaved changes
      </span>
      <div>
        <button type="button" className="ad-btn ghost" onClick={onDiscard} disabled={saving} tabIndex={dirty ? 0 : -1}>
          Discard
        </button>
        <button type="button" className="ad-btn primary" onClick={onSave} disabled={saving} tabIndex={dirty ? 0 : -1}>
          {saving ? "Saving…" : label}
        </button>
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="ad-modal-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ad-modal${wide ? " is-wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="ad-modal-head">
          <h2>{title}</h2>
          <button type="button" className="ad-icon-btn" onClick={onClose} aria-label="Close">
            {Icon.close}
          </button>
        </div>
        <div className="ad-modal-body">{children}</div>
        {footer && <div className="ad-modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- images ---------- */

// Asks for image files and uploads them; calls onDone(urls).
export function useUploader() {
  const { notify } = useAdmin();
  const input = useRef();
  const [busy, setBusy] = useState(false);
  const pending = useRef(null);

  const pick = (onDone, multiple = false) => {
    pending.current = onDone;
    input.current.multiple = multiple;
    input.current.click();
  };

  const onChange = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const f of files) urls.push(await uploadImage(f));
      pending.current?.(urls);
    } catch (err) {
      notify(err.message || "Upload failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const fileInput = <input ref={input} type="file" accept="image/*" hidden onChange={onChange} />;
  return { pick, busy, fileInput };
}

// One image with Replace (upload) and Use link.
export function ImageField({ label, hint, value, onChange, ratio = "4 / 5" }) {
  const { pick, busy, fileInput } = useUploader();
  const [linking, setLinking] = useState(false);
  const [url, setUrl] = useState("");

  return (
    <div className="ad-imagefield">
      <span className="ad-label">{label}</span>
      <div className="ad-imagefield-preview" style={{ aspectRatio: ratio }}>
        {value ? <img src={value} alt="" /> : <span className="ad-muted">No image</span>}
        {busy && <span className="ad-busy">Uploading…</span>}
      </div>
      {linking ? (
        <div className="ad-inline">
          <input className="ad-input" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} autoFocus />
          <button
            type="button"
            className="ad-btn primary sm"
            disabled={!/^https?:\/\//.test(url)}
            onClick={() => {
              onChange(url.trim());
              setLinking(false);
              setUrl("");
            }}
          >
            Use
          </button>
          <button type="button" className="ad-btn ghost sm" onClick={() => setLinking(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="ad-inline">
          <button type="button" className="ad-btn sm" onClick={() => pick(([u]) => onChange(u))} disabled={busy}>
            {Icon.upload} Replace
          </button>
          <button type="button" className="ad-btn ghost sm" onClick={() => setLinking(true)}>
            {Icon.link} Use link
          </button>
        </div>
      )}
      {hint && <span className="ad-hint">{hint}</span>}
      {fileInput}
    </div>
  );
}

/* ---------- small list editors ---------- */

// Edits a list of strings, one input per line.
export function StringList({ label, hint, items, onChange, multiline, addLabel = "Add line" }) {
  const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)));
  return (
    <div className="ad-field is-wide">
      <span className="ad-label">{label}</span>
      <div className="ad-list">
        {items.map((x, i) => (
          <div key={i} className="ad-list-row">
            {multiline ? <Area value={x} onChange={(v) => set(i, v)} rows={3} /> : <Text value={x} onChange={(v) => set(i, v)} />}
            <RowTools i={i} n={items.length} items={items} onChange={onChange} />
          </div>
        ))}
      </div>
      <button type="button" className="ad-btn ghost sm" onClick={() => onChange([...items, ""])}>
        {Icon.plus} {addLabel}
      </button>
      {hint && <span className="ad-hint">{hint}</span>}
    </div>
  );
}

// Edits a list of objects with the given fields.
export function ObjectList({ label, hint, items, onChange, fields, blank, addLabel = "Add" }) {
  const set = (i, k, v) => onChange(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <div className="ad-field is-wide">
      {label && <span className="ad-label">{label}</span>}
      <div className="ad-list">
        {items.map((x, i) => (
          <div key={i} className="ad-list-row ad-obj">
            <div className="ad-obj-fields">
              {fields.map((f) => (
                <Field key={f.key} label={f.label} wide={f.multiline}>
                  {f.multiline ? <Area value={x[f.key]} onChange={(v) => set(i, f.key, v)} rows={3} /> : <Text value={x[f.key]} onChange={(v) => set(i, f.key, v)} />}
                </Field>
              ))}
            </div>
            <RowTools i={i} n={items.length} items={items} onChange={onChange} />
          </div>
        ))}
      </div>
      <button type="button" className="ad-btn ghost sm" onClick={() => onChange([...items, { ...blank }])}>
        {Icon.plus} {addLabel}
      </button>
      {hint && <span className="ad-hint">{hint}</span>}
    </div>
  );
}

// The position number on a list row. Type a new number and press Enter (or click
// away) to move the row to that place; anything past the end goes last.
export function PositionInput({ index, total, onMove, label }) {
  const [v, setV] = React.useState(String(index + 1));
  React.useEffect(() => setV(String(index + 1)), [index]);
  const commit = () => {
    const n = parseInt(v, 10);
    if (!Number.isFinite(n)) return setV(String(index + 1));
    const to = Math.min(Math.max(n, 1), total) - 1;
    if (to !== index) onMove(to);
    else setV(String(index + 1));
  };
  return (
    <input
      className="ad-pos-input"
      type="text"
      inputMode="numeric"
      value={v}
      aria-label={label || "Position"}
      title="Type a number to move this to that place"
      onFocus={(e) => e.target.select()}
      onChange={(e) => setV(e.target.value.replace(/[^0-9]/g, ""))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          setV(String(index + 1));
          e.currentTarget.blur();
        }
      }}
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
    />
  );
}

export const move = (arr, from, to) => {
  const out = [...arr];
  const [x] = out.splice(from, 1);
  out.splice(to, 0, x);
  return out;
};

function RowTools({ i, n, items, onChange }) {
  return (
    <div className="ad-rowtools">
      <button type="button" className="ad-icon-btn" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))} aria-label="Move up">
        {Icon.up}
      </button>
      <button type="button" className="ad-icon-btn" disabled={i === n - 1} onClick={() => onChange(move(items, i, i + 1))} aria-label="Move down">
        {Icon.down}
      </button>
      <button type="button" className="ad-icon-btn danger" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove">
        {Icon.trash}
      </button>
    </div>
  );
}
