import React, { useMemo, useState } from "react";
import { checkout } from "../data/site.js";
import { saveCheckout } from "../lib/api.js";
import { reloadContent } from "../lib/content.js";
import { getCollection, inr, products } from "../lib/catalog.js";
import { blankCoupon, couponStatus, couponSummary, normalise, statusLabel } from "../lib/coupons.js";
import { Badge, Card, Field, Icon, Modal, PageHeader, SaveBar, Text, Thumb, Toggle, useAdmin, useDirty } from "./ui.jsx";

// Collections a coupon can be limited to.
const SCOPES = ["shirts", "kurtas", "linen-shirts", "linen-pants", "ikat", "jamdani", "kalamkari", "zari", "printed", "new-arrivals", "best-sellers", "festive", "essentials"];

const statusTone = { live: "good", off: "", scheduled: "soft", expired: "warn", "used-up": "warn" };

const fmt = (s) => (s ? new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "");
function validity(c) {
  if (!c.startsAt && !c.endsAt) return "No end date";
  if (!c.startsAt) return `Until ${fmt(c.endsAt)}`;
  if (!c.endsAt) return `From ${fmt(c.startsAt)}`;
  return `${fmt(c.startsAt)} – ${fmt(c.endsAt)}`;
}

const num = (v) => {
  const n = Number(String(v).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export default function Coupons() {
  const { notify, changed } = useAdmin();
  const [list, setList] = useState(() => checkout.coupons.map(normalise));
  const [editing, setEditing] = useState(null); // coupon being edited, or null
  const [filter, setFilter] = useState("all");

  // Delivery charges are edited in place and saved with the bar at the bottom.
  const savedDelivery = { freeShippingFrom: checkout.freeShippingFrom, shippingFee: checkout.shippingFee };
  const [delivery, setDelivery] = useState(savedDelivery);
  const [deliverySaved, setDeliverySaved] = useState(savedDelivery);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(delivery) !== JSON.stringify(deliverySaved);
  useDirty(dirty);

  const persist = async (coupons, deliveryNext = deliverySaved, message) => {
    setSaving(true);
    try {
      await saveCheckout({ ...deliveryNext, coupons });
      await reloadContent();
      setList(coupons);
      changed();
      if (message) notify(message);
      return true;
    } catch (e) {
      notify(e.message || "Couldn’t save", "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveDelivery = async () => {
    const next = { freeShippingFrom: num(delivery.freeShippingFrom), shippingFee: num(delivery.shippingFee) };
    if (await persist(list, next, "Delivery charges saved")) {
      setDelivery(next);
      setDeliverySaved(next);
    }
  };

  const saveCoupon = async (c) => {
    const exists = list.some((x) => x.id === c.id);
    const next = exists ? list.map((x) => (x.id === c.id ? c : x)) : [c, ...list];
    if (await persist(next, deliverySaved, exists ? `${c.code} saved` : `${c.code} created`)) setEditing(null);
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete the coupon ${c.code}? Shoppers won’t be able to use it any more.`)) return;
    if (await persist(list.filter((x) => x.id !== c.id), deliverySaved, `${c.code} deleted`)) setEditing(null);
  };

  const toggle = (c, on) => persist(list.map((x) => (x.id === c.id ? { ...x, active: on } : x)), deliverySaved, on ? `${c.code} turned on` : `${c.code} turned off`);

  const counts = useMemo(() => {
    const out = { all: list.length };
    for (const c of list) out[couponStatus(c)] = (out[couponStatus(c)] || 0) + 1;
    return out;
  }, [list]);
  const shown = filter === "all" ? list : list.filter((c) => couponStatus(c) === filter);

  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title="Coupons"
        text="Discount codes shoppers enter on the checkout page, and the delivery charge."
        actions={
          <button type="button" className="ad-btn primary" onClick={() => setEditing(blankCoupon())}>
            {Icon.plus} New coupon
          </button>
        }
      />

      <div className="ad-stack">
        <Card title="Coupons" text="Live coupons with “Show at checkout” on are listed as offers under the coupon box.">
          <div className="ad-seg ad-coupon-filter" role="tablist">
            {["all", "live", "scheduled", "off", "expired", "used-up"].map((k) =>
              k === "all" || counts[k] ? (
                <button key={k} type="button" className={filter === k ? "is-on" : ""} onClick={() => setFilter(k)}>
                  {k === "all" ? "All" : statusLabel[k]} {counts[k] || 0}
                </button>
              ) : null,
            )}
          </div>

          {shown.length ? (
            <ul className="ad-rows ad-coupons">
              {shown.map((c) => {
                const st = couponStatus(c);
                return (
                  <li key={c.id} className="ad-row">
                    <button type="button" className="ad-coupon-code" onClick={() => setEditing(c)}>
                      {c.code}
                    </button>
                    <div className="ad-row-main">
                      <span className="ad-row-name">{couponSummary(c)}</span>
                      <span className="ad-muted">
                        {validity(c)} · Used {c.used || 0}
                        {c.usageLimit > 0 ? ` of ${c.usageLimit}` : ""} times
                        {c.firstOrderOnly ? " · First order only" : ""}
                      </span>
                    </div>
                    <Badge tone={statusTone[st]}>{statusLabel[st]}</Badge>
                    <Toggle checked={c.active} onChange={(on) => toggle(c, on)} label="" />
                    <div className="ad-rowtools">
                      <button type="button" className="ad-btn ghost sm" onClick={() => setEditing(c)}>
                        Edit
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="ad-empty">
              <p>{list.length ? "No coupons here." : "No coupons yet."}</p>
              {!list.length && (
                <button type="button" className="ad-btn primary" onClick={() => setEditing(blankCoupon())}>
                  {Icon.plus} New coupon
                </button>
              )}
            </div>
          )}
        </Card>

        <Card title="Delivery charge" text="Applied on the checkout page. The order total after coupons decides free delivery.">
          <div className="ad-grid">
            <Field label="Free delivery on orders from (₹)" hint="Put 0 to make delivery always free.">
              <Text inputMode="numeric" value={delivery.freeShippingFrom} onChange={(v) => setDelivery((d) => ({ ...d, freeShippingFrom: v }))} />
            </Field>
            <Field label="Delivery charge below that (₹)">
              <Text inputMode="numeric" value={delivery.shippingFee} onChange={(v) => setDelivery((d) => ({ ...d, shippingFee: v }))} />
            </Field>
          </div>
        </Card>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={saveDelivery} onDiscard={() => setDelivery(deliverySaved)} label="Save delivery charge" />

      {editing && (
        <CouponForm
          key={editing.id}
          coupon={editing}
          isNew={!list.some((x) => x.id === editing.id)}
          taken={list.filter((x) => x.id !== editing.id).map((x) => x.code.toLowerCase())}
          saving={saving}
          onSave={saveCoupon}
          onDelete={remove}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

/* ---------- the coupon form ---------- */

function CouponForm({ coupon, isNew, taken, saving, onSave, onDelete, onClose }) {
  const { notify } = useAdmin();
  const [d, setD] = useState(() => ({ ...coupon }));
  const [q, setQ] = useState("");
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));

  const close = () => {
    if (JSON.stringify(d) !== JSON.stringify(coupon) && !window.confirm("Close without saving this coupon?")) return;
    onClose();
  };

  const submit = () => {
    const c = {
      ...d,
      code: d.code.trim().toUpperCase(),
      text: d.text.trim(),
      value: num(d.value),
      maxDiscount: num(d.maxDiscount),
      minOrder: num(d.minOrder),
      minItems: num(d.minItems),
      usageLimit: num(d.usageLimit),
      perCustomer: num(d.perCustomer),
    };
    const fail = (m) => notify(m, "error");
    if (!/^[A-Z0-9_-]{3,20}$/.test(c.code)) return fail("Use 3–20 letters or numbers for the code, with no spaces.");
    if (taken.includes(c.code.toLowerCase())) return fail(`There is already a coupon called ${c.code}.`);
    if (c.type === "percent" && (c.value <= 0 || c.value > 100)) return fail("The percentage should be between 1 and 100.");
    if (c.type === "flat" && c.value <= 0) return fail("Enter how many rupees the coupon takes off.");
    if (c.startsAt && c.endsAt && new Date(c.endsAt) <= new Date(c.startsAt)) return fail("The end date should be after the start date.");
    if (c.appliesTo === "collections" && !c.collections.length) return fail("Pick at least one category, or set it to apply to every product.");
    if (c.appliesTo === "products" && !c.products.length) return fail("Pick at least one product, or set it to apply to every product.");
    onSave(c);
  };

  const pickable = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = products.filter((p) => !p.variantOf);
    return s ? list.filter((p) => p.name.toLowerCase().includes(s)) : list;
  }, [q]);
  const toggleIn = (key, slug) => set(key, d[key].includes(slug) ? d[key].filter((x) => x !== slug) : [...d[key], slug]);

  return (
    <Modal
      wide
      title={isNew ? "New coupon" : `Edit ${coupon.code}`}
      onClose={close}
      footer={
        <>
          {!isNew && (
            <button type="button" className="ad-btn danger-ghost" onClick={() => onDelete(coupon)} disabled={saving}>
              {Icon.trash} Delete
            </button>
          )}
          <span style={{ flex: 1 }} />
          <button type="button" className="ad-btn ghost" onClick={close} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="ad-btn primary" onClick={submit} disabled={saving}>
            {saving ? "Saving…" : isNew ? "Create coupon" : "Save coupon"}
          </button>
        </>
      }
    >
      <div className="ad-coupon-form">
        <section>
          <h3>Code</h3>
          <div className="ad-grid">
            <Field label="Coupon code" hint="What shoppers type. Capital letters and numbers.">
              <Text value={d.code} onChange={(v) => set("code", v.toUpperCase().replace(/\s/g, ""))} placeholder="e.g. FESTIVE15" autoFocus={isNew} />
            </Field>
            <Field label="Line shown to shoppers" hint="Leave empty to describe it automatically.">
              <Text value={d.text} onChange={(v) => set("text", v)} placeholder={couponSummary({ ...d, value: num(d.value), minOrder: num(d.minOrder), maxDiscount: num(d.maxDiscount), minItems: num(d.minItems) })} />
            </Field>
          </div>
          <div className="ad-coupon-switches">
            <Toggle checked={d.active} onChange={(v) => set("active", v)} label={d.active ? "Turned on" : "Turned off"} />
            <Toggle checked={d.showAtCheckout} onChange={(v) => set("showAtCheckout", v)} label="Show at checkout as an offer" />
          </div>
        </section>

        <section>
          <h3>Discount</h3>
          <div className="ad-seg">
            {[
              ["percent", "% off"],
              ["flat", "₹ off"],
              ["freeship", "Free delivery"],
            ].map(([k, l]) => (
              <button key={k} type="button" className={d.type === k ? "is-on" : ""} onClick={() => set("type", k)}>
                {l}
              </button>
            ))}
          </div>
          {d.type !== "freeship" && (
            <div className="ad-grid">
              <Field label={d.type === "percent" ? "Percent off" : "Rupees off"}>
                <Text inputMode="numeric" value={d.value} onChange={(v) => set("value", v)} />
              </Field>
              {d.type === "percent" && (
                <Field label="Largest discount (₹)" hint="0 means no limit.">
                  <Text inputMode="numeric" value={d.maxDiscount} onChange={(v) => set("maxDiscount", v)} />
                </Field>
              )}
            </div>
          )}
        </section>

        <section>
          <h3>Who can use it</h3>
          <div className="ad-grid">
            <Field label="Minimum order (₹)" hint="0 means any amount.">
              <Text inputMode="numeric" value={d.minOrder} onChange={(v) => set("minOrder", v)} />
            </Field>
            <Field label="Minimum pieces in the bag" hint="0 means any number.">
              <Text inputMode="numeric" value={d.minItems} onChange={(v) => set("minItems", v)} />
            </Field>
          </div>
          <label className="ad-check">
            <input type="checkbox" checked={d.firstOrderOnly} onChange={(e) => set("firstOrderOnly", e.target.checked)} /> Only on a shopper’s first order
          </label>
        </section>

        <section>
          <h3>Applies to</h3>
          <div className="ad-seg">
            {[
              ["all", "Every product"],
              ["collections", "Some categories"],
              ["products", "Some products"],
            ].map(([k, l]) => (
              <button key={k} type="button" className={d.appliesTo === k ? "is-on" : ""} onClick={() => set("appliesTo", k)}>
                {l}
              </button>
            ))}
          </div>
          {d.appliesTo === "collections" && (
            <div className="ad-coupon-chips">
              {SCOPES.filter(getCollection).map((s) => (
                <button key={s} type="button" className={d.collections.includes(s) ? "is-on" : ""} onClick={() => toggleIn("collections", s)}>
                  {getCollection(s).title}
                </button>
              ))}
            </div>
          )}
          {d.appliesTo === "products" && (
            <div className="ad-coupon-products">
              <Text value={q} onChange={setQ} placeholder={`Search ${products.length} products…`} />
              <p className="ad-hint">{d.products.length} selected</p>
              <ul>
                {pickable.map((p) => (
                  <li key={p.slug}>
                    <label>
                      <input type="checkbox" checked={d.products.includes(p.slug)} onChange={() => toggleIn("products", p.slug)} />
                      <Thumb src={p.images[0]?.card} size={32} />
                      <span>{p.name}</span>
                      <span className="ad-muted">{inr(p.price)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {d.appliesTo !== "all" && <p className="ad-hint">The discount and the minimum order count only these pieces.</p>}
        </section>

        <section>
          <h3>Valid between</h3>
          <div className="ad-grid">
            <Field label="Starts" hint="Leave empty to start now.">
              <input className="ad-input" type="datetime-local" value={d.startsAt} onChange={(e) => set("startsAt", e.target.value)} />
            </Field>
            <Field label="Ends" hint="Leave empty to never end.">
              <input className="ad-input" type="datetime-local" value={d.endsAt} onChange={(e) => set("endsAt", e.target.value)} />
            </Field>
          </div>
        </section>

        <section>
          <h3>Usage limits</h3>
          <div className="ad-grid">
            <Field label="Total uses" hint="Across all shoppers. 0 means unlimited.">
              <Text inputMode="numeric" value={d.usageLimit} onChange={(v) => set("usageLimit", v)} />
            </Field>
            <Field label="Uses per shopper" hint="0 means unlimited.">
              <Text inputMode="numeric" value={d.perCustomer} onChange={(v) => set("perCustomer", v)} />
            </Field>
          </div>
          {!isNew && <p className="ad-hint">Used {d.used || 0} times so far.</p>}
        </section>
      </div>
    </Modal>
  );
}
