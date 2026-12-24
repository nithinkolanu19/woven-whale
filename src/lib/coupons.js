// Coupon rules, shared by the checkout page and the admin Coupons page.
// The backend must run the same checks again before taking payment, and also
// the ones only it can do: uses per shopper and first-order-only.
import { getCollection, inr, inCollection } from "./catalog.js";

export const blankCoupon = () => ({
  id: "c-" + Math.random().toString(36).slice(2, 9),
  code: "",
  active: true,
  text: "",
  type: "percent",
  value: 10,
  maxDiscount: 0,
  minOrder: 0,
  minItems: 0,
  appliesTo: "all",
  collections: [],
  products: [],
  startsAt: "",
  endsAt: "",
  usageLimit: 0,
  perCustomer: 0,
  firstOrderOnly: false,
  showAtCheckout: true,
  used: 0,
});

// Fills in fields missing from coupons saved in an older shape.
export const normalise = (c) => {
  const out = { ...blankCoupon(), ...c };
  if (c.percent && !c.type) Object.assign(out, { type: "percent", value: c.percent });
  return out;
};

const time = (s) => (s ? new Date(s).getTime() : NaN);

// "live" | "off" | "scheduled" | "expired" | "used-up"
export function couponStatus(c, now = Date.now()) {
  if (!c.active) return "off";
  if (c.usageLimit > 0 && (c.used || 0) >= c.usageLimit) return "used-up";
  if (time(c.endsAt) <= now) return "expired";
  if (time(c.startsAt) > now) return "scheduled";
  return "live";
}

export const statusLabel = { live: "Live", off: "Turned off", scheduled: "Scheduled", expired: "Expired", "used-up": "Used up" };

// Short "what it gives" line, e.g. "10% off, up to ₹500".
export function couponSummary(c) {
  const what =
    c.type === "freeship" ? "Free delivery" : c.type === "flat" ? `${inr(c.value || 0)} off` : `${c.value || 0}% off` + (c.maxDiscount > 0 ? `, up to ${inr(c.maxDiscount)}` : "");
  const rules = [];
  if (c.minOrder > 0) rules.push(`orders from ${inr(c.minOrder)}`);
  if (c.minItems > 1) rules.push(`${c.minItems}+ pieces`);
  if (c.appliesTo === "collections" && c.collections.length) {
    const names = c.collections.map((x) => getCollection(x)?.title).filter(Boolean);
    rules.unshift(names.length > 2 ? `${names.slice(0, 2).join(", ")} and more` : names.join(" and "));
  }
  if (c.appliesTo === "products" && c.products.length) rules.push(`${c.products.length} selected product${c.products.length === 1 ? "" : "s"}`);
  return rules.length ? `${what} on ${rules.join(", ")}` : what;
}

// Which bag lines the coupon counts.
function eligibleLines(c, lines) {
  if (c.appliesTo === "products") {
    const set = new Set(c.products);
    return lines.filter((l) => set.has(l.slug) || set.has(l.product.variantOf));
  }
  if (c.appliesTo === "collections") {
    const set = new Set(c.collections.flatMap((s) => inCollection(s).map((p) => p.slug)));
    return lines.filter((l) => set.has(l.slug) || set.has(l.product.variantOf));
  }
  return lines;
}

const fmtDate = (s) => new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/*
 * Checks a coupon against the bag. Returns { ok: true, discount, freeShipping }
 * or { ok: false, reason } with a sentence to show the shopper.
 */
export function evaluateCoupon(c, lines, now = Date.now()) {
  const status = couponStatus(c, now);
  if (status === "off") return { ok: false, reason: "That code isn’t valid." };
  if (status === "expired") return { ok: false, reason: `${c.code} has expired.` };
  if (status === "used-up") return { ok: false, reason: `${c.code} has been fully used.` };
  if (status === "scheduled") return { ok: false, reason: `${c.code} starts on ${fmtDate(c.startsAt)}.` };

  const items = eligibleLines(c, lines);
  if (!items.length) return { ok: false, reason: `${c.code} doesn’t apply to the pieces in your bag.` };
  const base = items.reduce((n, l) => n + l.product.price * l.qty, 0);
  const pieces = items.reduce((n, l) => n + l.qty, 0);
  const scoped = c.appliesTo !== "all" ? " of eligible pieces" : "";
  if (c.minOrder > 0 && base < c.minOrder) return { ok: false, reason: `Add ${inr(c.minOrder - base)} more${scoped} to use ${c.code}.` };
  if (c.minItems > 1 && pieces < c.minItems) return { ok: false, reason: `${c.code} needs ${c.minItems} or more pieces${scoped}.` };

  if (c.type === "freeship") return { ok: true, discount: 0, freeShipping: true };
  let discount = c.type === "flat" ? c.value || 0 : Math.round((base * (c.value || 0)) / 100);
  if (c.type === "percent" && c.maxDiscount > 0) discount = Math.min(discount, c.maxDiscount);
  return { ok: true, discount: Math.min(discount, base), freeShipping: false };
}
