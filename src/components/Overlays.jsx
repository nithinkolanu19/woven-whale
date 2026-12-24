import React, { useEffect, useRef, useState } from "react";
import { Link, useStore } from "../lib/store.jsx";
import { inr, products, search, weaveOf } from "../lib/catalog.js";
import { ArrowRight, BagIcon, CloseIcon, SearchIcon } from "./Icons.jsx";

function useLockScroll(on) {
  useEffect(() => {
    if (!on) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [on]);
}

function useEscape(on, close) {
  useEffect(() => {
    if (!on) return undefined;
    const k = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [on, close]);
}

export function BagDrawer() {
  const { lines, count, subtotal, setQty, bagOpen, setBagOpen } = useStore();
  const close = () => setBagOpen(false);
  useLockScroll(bagOpen);
  useEscape(bagOpen, close);

  const freeShipAt = 999;
  const left = Math.max(0, freeShipAt - subtotal);

  return (
    <>
      <div className={`drawer-scrim${bagOpen ? " is-open" : ""}`} onClick={close} />
      <aside className={`bag${bagOpen ? " is-open" : ""}`} aria-hidden={!bagOpen} aria-label="Your bag">
        <div className="drawer-head">
          <h2>
            <BagIcon /> My Bag <span>({count} {count === 1 ? "item" : "items"})</span>
          </h2>
          <button type="button" className="icon-btn" aria-label="Close bag" onClick={close}>
            <CloseIcon />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="bag-empty">
            <BagIcon width={56} height={56} />
            <h3>Bag looks empty</h3>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/shop/new-arrivals" className="solid-btn" onClick={close}>
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <p className="ship-meter">
              {left > 0 ? (
                <>
                  Add <strong>{inr(left)}</strong> more for free shipping
                </>
              ) : (
                <>You’ve unlocked <strong>free shipping</strong></>
              )}
              <span style={{ "--p": `${Math.min(100, (subtotal / freeShipAt) * 100)}%` }} />
            </p>
            <ul className="bag-lines">
              {lines.map((l) => (
                <li key={`${l.slug}-${l.size}`}>
                  <Link to={`/product/${l.slug}`} onClick={close}>
                    <img src={l.product.images[0]?.card} alt={l.product.name} />
                  </Link>
                  <div>
                    <p className="bag-name">{l.product.name}</p>
                    <p className="bag-meta">
                      {weaveOf(l.product)}
                      {l.size ? ` · Size ${l.size}` : ""}
                    </p>
                    <div className="qty">
                      <button type="button" aria-label="Decrease quantity" onClick={() => setQty(l.slug, l.size, l.qty - 1)}>
                        −
                      </button>
                      <span>{l.qty}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => setQty(l.slug, l.size, l.qty + 1)}>
                        +
                      </button>
                    </div>
                  </div>
                  <div className="bag-right">
                    <strong>{inr(l.product.price * l.qty)}</strong>
                    <button type="button" className="text-btn" onClick={() => setQty(l.slug, l.size, 0)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="bag-foot">
              <div className="bag-total">
                <span>Subtotal</span>
                <strong>{inr(subtotal)}</strong>
              </div>
              <Link to="/checkout" className="solid-btn wide" onClick={() => setBagOpen(false)}>
                Checkout <ArrowRight />
              </Link>
              <p className="fine">Coupons and delivery are added at checkout. Free shipping above ₹999.</p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export function SearchModal() {
  const { searchOpen, setSearchOpen } = useStore();
  const [q, setQ] = useState("");
  const input = useRef(null);
  const close = () => setSearchOpen(false);
  useLockScroll(searchOpen);
  useEscape(searchOpen, close);

  useEffect(() => {
    if (searchOpen) setTimeout(() => input.current?.focus(), 50);
    else setQ("");
  }, [searchOpen]);

  const results = search(q).slice(0, 12);
  const popular = ["Ikat", "Jamdani", "Kalamkari", "Linen", "Kurta", "Zari"];

  return (
    <>
      <div className={`drawer-scrim${searchOpen ? " is-open" : ""}`} onClick={close} />
      <div className={`search${searchOpen ? " is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Search" aria-hidden={!searchOpen}>
        <div className="drawer-head">
          <h2>Search</h2>
          <button type="button" className="icon-btn" aria-label="Close search" onClick={close}>
            <CloseIcon />
          </button>
        </div>
        <label className="search-field">
          <SearchIcon />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${products.length} handwoven pieces`} />
        </label>
        {!q && (
          <div className="search-popular">
            <p>Most searched</p>
            <div>
              {popular.map((t) => (
                <button key={t} type="button" className="chip" onClick={() => setQ(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
        {q && (
          <div className="search-results">
            {results.length === 0 && <p className="muted">No products match “{q}”.</p>}
            {results.map((p) => (
              <Link key={p.slug} to={`/product/${p.slug}`} className="search-hit" onClick={close}>
                <img src={p.images[0]?.card} alt="" />
                <span>
                  <strong>{p.name}</strong>
                  <small>{weaveOf(p)}</small>
                </span>
                <em>{inr(p.price)}</em>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function Toast() {
  const { toast } = useStore();
  return (
    <div className={`toast${toast ? " is-on" : ""}`} role="status" aria-live="polite">
      {toast}
    </div>
  );
}
