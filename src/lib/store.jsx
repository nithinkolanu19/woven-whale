import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { shopProduct, sizeLeft } from "./catalog.js";

/* ---------- hash router ---------- */

function readHash() {
  const h = window.location.hash.replace(/^#/, "") || "/";
  const [path, query = ""] = h.split("?");
  return { path, parts: path.split("/").filter(Boolean), query: new URLSearchParams(query) };
}

/*
 * Scroll memory. Every history entry gets an id (kept in history.state), and the
 * page's scroll position is saved under that id as the customer scrolls. Going
 * back or forward returns to the saved spot; following a link starts at the top.
 */
const SCROLL_KEY = "ww-scroll";
const scrollMemory = (() => {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY)) || {};
  } catch {
    return {};
  }
})();
const newEntryId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
let entryId = null;
let pendingScroll = 0; // where the page should be once the new route has rendered

function claimEntry() {
  if (history.state?.wwEntry) {
    entryId = history.state.wwEntry;
    return true; // an entry seen before: back or forward
  }
  entryId = newEntryId();
  history.replaceState({ ...(history.state || {}), wwEntry: entryId }, "");
  return false;
}

if (typeof window !== "undefined") {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  pendingScroll = claimEntry() ? scrollMemory[entryId] || 0 : 0;

  let saveTimer = 0;
  window.addEventListener(
    "scroll",
    () => {
      scrollMemory[entryId] = window.scrollY;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrollMemory)), 150);
    },
    { passive: true },
  );
  // Runs before React hears about the change, so the old page's position stays with the old entry.
  window.addEventListener("hashchange", () => {
    const seen = claimEntry();
    pendingScroll = seen ? scrollMemory[entryId] || 0 : 0;
  });
}

// Call once the page for the current route has rendered.
function applyPendingScroll() {
  const target = pendingScroll;
  const id = entryId;
  window.scrollTo({ top: target, behavior: "instant" });
  if (target === 0) return;
  // Pictures and fonts can still be growing the page: try again for a moment,
  // unless the customer has started scrolling or moved on.
  let tries = 0;
  const again = () => {
    if (entryId !== id || tries++ > 12) return;
    if (Math.abs(window.scrollY - target) > 2) {
      if (document.documentElement.scrollHeight - window.innerHeight < target) {
        setTimeout(again, 60);
        return;
      }
      window.scrollTo({ top: target, behavior: "instant" });
    }
  };
  setTimeout(again, 60);
}

export function useRoute() {
  const [route, setRoute] = useState(readHash);
  useEffect(() => {
    const on = () => setRoute(readHash());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useLayoutEffect(applyPendingScroll, [route]);
  return route;
}

export const href = (to) => `#${to}`;

export function Link({ to, children, ...rest }) {
  return (
    <a href={href(to)} {...rest}>
      {children}
    </a>
  );
}

/* ---------- bag + wishlist (kept in localStorage) ---------- */

function usePersisted(key, initial) {
  const [v, setV] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(v)), [key, v]);
  return [v, setV];
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [bag, setBag] = usePersisted("ww-bag", []);
  const [wish, setWish] = usePersisted("ww-wishlist", []);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Most of a size a customer can have in the bag; Infinity when stock isn't counted.
  const maxQty = (slug, size) => {
    const p = shopProduct(slug);
    const n = p && size ? sizeLeft(p, size) : null;
    return n === null ? Infinity : n;
  };

  const addToBag = useCallback(
    (slug, size, qty = 1) => {
      const max = maxQty(slug, size);
      const have = bag.find((x) => x.slug === slug && x.size === size)?.qty || 0;
      if (have + qty > max) {
        notify(max > 0 ? `Only ${max} left in this size` : "This size is sold out");
        if (have >= max) return;
        qty = max - have;
      }
      setBag((b) => {
        const i = b.findIndex((x) => x.slug === slug && x.size === size);
        if (i >= 0) return b.map((x, j) => (j === i ? { ...x, qty: x.qty + qty } : x));
        return [...b, { slug, size, qty }];
      });
      setBagOpen(true);
    },
    [bag, setBag, notify],
  );

  const setQty = useCallback(
    (slug, size, qty) => {
      const max = maxQty(slug, size);
      if (qty > max) {
        notify(`Only ${max} left in this size`);
        qty = max;
      }
      setBag((b) =>
        qty <= 0 ? b.filter((x) => !(x.slug === slug && x.size === size)) : b.map((x) => (x.slug === slug && x.size === size ? { ...x, qty } : x)),
      );
    },
    [setBag, notify],
  );

  const toggleWish = useCallback(
    (slug) => {
      const on = wish.includes(slug);
      notify(on ? "Removed from wishlist" : "Saved to wishlist");
      setWish((w) => (w.includes(slug) ? w.filter((s) => s !== slug) : [...w, slug]));
    },
    [wish, setWish, notify],
  );

  const clearBag = useCallback(() => setBag([]), [setBag]);

  const lines = useMemo(
    () => bag.map((l) => ({ ...l, product: shopProduct(l.slug) })).filter((l) => l.product),
    [bag],
  );
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0);

  const value = {
    lines,
    count,
    subtotal,
    addToBag,
    setQty,
    clearBag,
    bagOpen,
    setBagOpen,
    wish,
    toggleWish,
    searchOpen,
    setSearchOpen,
    toast,
    notify,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => useContext(StoreCtx);
