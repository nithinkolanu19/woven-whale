import React, { useMemo, useState } from "react";
import { Link, useStore } from "../lib/store.jsx";
import { inr } from "../lib/catalog.js";
import { checkout, contact } from "../data/site.js";
import { startPayment } from "../lib/payments.js";
import { couponStatus, couponSummary, evaluateCoupon, normalise } from "../lib/coupons.js";
import { ArrowRight } from "../components/Icons.jsx";

const coupons = () => checkout.coupons.map(normalise);
const findCoupon = (code) => coupons().find((c) => c.code.toLowerCase() === code.trim().toLowerCase());
const askUrl = () => `${contact.whatsapp}?text=${encodeURIComponent("Hi Woven Whale, I have a question about my order.")}`;

export default function Checkout() {
  const { lines, subtotal, setQty, clearBag, notify } = useStore();
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);

  // The coupon is checked again whenever the bag changes; it stops counting if
  // the bag no longer meets its rules.
  const result = coupon ? evaluateCoupon(coupon, lines) : null;
  const active = result?.ok ? coupon : null;
  const discount = active ? result.discount : 0;
  const afterDiscount = subtotal - discount;
  const freeDelivery = !lines.length || active?.type === "freeship" || afterDiscount >= checkout.freeShippingFrom;
  const shipping = freeDelivery ? 0 : checkout.shippingFee;
  const total = afterDiscount + shipping;
  const offers = coupons().filter((c) => c.showAtCheckout && couponStatus(c) === "live");

  const apply = (raw = code) => {
    const c = findCoupon(raw);
    if (!raw.trim()) return setError("Enter a coupon code.");
    if (!c) return setError("That code isn’t valid.");
    const r = evaluateCoupon(c, lines);
    if (!r.ok) return setError(r.reason);
    setCoupon(c);
    setCode(c.code);
    setError("");
  };

  const order = useMemo(
    () => ({
      items: lines.map((l) => ({ slug: l.slug, name: l.product.name, size: l.size, qty: l.qty, price: l.product.price })),
      subtotal,
      discount,
      coupon: active?.code || null,
      shipping,
      total,
      notes: notes.trim(),
    }),
    [lines, subtotal, discount, active, shipping, total, notes],
  );

  const pay = async () => {
    setBusy(true);
    try {
      const res = await startPayment(order);
      if (res.ok) {
        setPlaced(res.orderId || true);
        clearBag();
      } else if (res.notConnected) {
        notify("Online payment isn’t connected yet. Please order on WhatsApp for now.");
      } else {
        notify(res.message || "Payment didn’t go through. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (placed) {
    return (
      <div className="page checkout">
        <div className="checkout-done">
          <h1 className="shop-title">Thank you</h1>
          <p>Your order is placed. Updates will come to you on WhatsApp.</p>
          <Link to="/shop/all" className="solid-btn">
            Keep shopping <ArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="page checkout">
        <div className="checkout-done">
          <h1 className="shop-title">Checkout</h1>
          <p>Your bag is empty.</p>
          <Link to="/shop/all" className="solid-btn">
            Shop all <ArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page checkout">
      <h1 className="shop-title checkout-title">Checkout</h1>
      <div className="checkout-grid">
        <section className="checkout-card">
          <h2>Delivery and payment</h2>
          <p className="checkout-lede">
            When you continue, a secure payment window opens. Enter your mobile number and delivery address there, then pay with UPI, card,
            net banking or a wallet. Order updates come to that number on WhatsApp.
          </p>
          <label className="checkout-label" htmlFor="order-notes">
            Order notes
          </label>
          <textarea
            id="order-notes"
            className="checkout-input"
            rows={3}
            placeholder="Gift message, delivery instructions…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <ul className="checkout-methods" aria-label="Ways to pay">
            {["UPI", "Cards", "Net Banking", "Wallets"].map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </section>

        <aside className="checkout-card checkout-summary" aria-label="Order summary">
          <h2>Order summary</h2>
          <ul className="checkout-items">
            {lines.map((l) => (
              <li key={`${l.slug}-${l.size}`}>
                <Link to={`/product/${l.slug}`} className="checkout-thumb">
                  {l.product.images[0] && <img src={l.product.images[0].card} alt={l.product.name} />}
                  <span>{l.qty}</span>
                </Link>
                <div>
                  <p className="checkout-name">{l.product.name}</p>
                  <p className="checkout-meta">
                    {l.size ? `Size ${l.size}` : ""}
                    <span className="qty sm">
                      <button type="button" aria-label="Decrease quantity" onClick={() => setQty(l.slug, l.size, l.qty - 1)}>
                        −
                      </button>
                      <span>{l.qty}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => setQty(l.slug, l.size, l.qty + 1)}>
                        +
                      </button>
                    </span>
                  </p>
                </div>
                <strong>{inr(l.product.price * l.qty)}</strong>
              </li>
            ))}
          </ul>

          <form
            className="checkout-coupon"
            onSubmit={(e) => {
              e.preventDefault();
              apply();
            }}
          >
            <input
              className="checkout-input"
              placeholder="Coupon code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError("");
              }}
              aria-label="Coupon code"
            />
            {active ? (
              <button
                type="button"
                className="checkout-apply"
                onClick={() => {
                  setCoupon(null);
                  setCode("");
                }}
              >
                Remove
              </button>
            ) : (
              <button type="submit" className="checkout-apply">
                Apply
              </button>
            )}
          </form>
          {error && <p className="checkout-error">{error}</p>}
          {coupon && !active && <p className="checkout-error">{result.reason}</p>}
          {!active &&
            offers.map((c) => (
              <p key={c.code} className="checkout-offer">
                <b>{c.code}</b> {c.text || couponSummary(c)}
                <button type="button" className="text-btn" onClick={() => apply(c.code)}>
                  Use
                </button>
              </p>
            ))}

          <dl className="checkout-sums">
            <div>
              <dt>Subtotal</dt>
              <dd>{inr(subtotal)}</dd>
            </div>
            {active && (
              <div className="is-discount">
                <dt>Coupon {active.code}</dt>
                <dd>{active.type === "freeship" ? "Free delivery" : `−${inr(discount)}`}</dd>
              </div>
            )}
            <div>
              <dt>Delivery</dt>
              <dd>{shipping ? inr(shipping) : "Free"}</dd>
            </div>
            {shipping > 0 && (
              <p className="checkout-hint">Add {inr(checkout.freeShippingFrom - afterDiscount)} more for free delivery.</p>
            )}
            <div className="is-total">
              <dt>Total</dt>
              <dd>{inr(total)}</dd>
            </div>
          </dl>

          <button type="button" className="solid-btn wide" onClick={pay} disabled={busy}>
            {busy ? "Opening…" : "Continue to secure checkout"}
          </button>
          <p className="fine checkout-fine">Secure payment · Prices checked again at payment</p>
          <a className="checkout-wa" href={askUrl()} target="_blank" rel="noreferrer">
            Questions about your order? Chat with us on WhatsApp
          </a>
        </aside>
      </div>
    </div>
  );
}
