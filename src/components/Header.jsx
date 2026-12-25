import React, { useEffect, useState } from "react";
import { Link, useStore } from "../lib/store.jsx";
import { getCollection, inCollection } from "../lib/catalog.js";
import { logo, navLinks, shopMenu, showShopMenu } from "../data/site.js";
import AnnounceBar from "./AnnounceBar.jsx";
import { ArrowRight, BagIcon, ChevronDown, CloseIcon, MenuIcon, SearchIcon, Sparkle, UserIcon } from "./Icons.jsx";

// Photo cards in the desktop Shop All menu, in order.
const megaCards = ["all", "shirts", "kurtas", "linen-shirts"];

// Each card shows the first photo of its collection that no earlier card uses.
function megaPhoto(slug) {
  const used = new Set();
  for (const s of megaCards) {
    const pick = inCollection(s).find((p) => !used.has(p.slug)) || inCollection(s)[0];
    if (s === slug) return pick?.images[0];
    if (pick) used.add(pick.slug);
  }
  return undefined;
}

export default function Header({ path, overlay }) {
  const { count, setBagOpen, setSearchOpen } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileShop, setMobileShop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Leave out the card for the category page the customer is already on.
  const shownCards = megaCards.filter((s) => path !== `/shop/${s}`);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
    setMobileShop(false);
  }, [path]);

  // While the Shop All menu is open, the page marks itself so the shop heading band
  // can fade to plain white behind the menu.
  useEffect(() => {
    document.body.classList.toggle("is-mega-open", megaOpen);
    return () => document.body.classList.remove("is-mega-open");
  }, [megaOpen]);

  useEffect(() => {
    if (!mobileOpen && !megaOpen) return undefined;
    const esc = (e) => e.key === "Escape" && (setMobileOpen(false), setMegaOpen(false));
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [mobileOpen, megaOpen]);

  return (
    <>
      {/* On phones the shop pages skip the top bar, so the products come into view sooner. */}
      <AnnounceBar className={path.startsWith("/shop/") ? "hide-on-phone" : ""} />

      <header className={`site-header${overlay ? " is-overlay" : ""}${scrolled ? " is-scrolled" : ""}`}>
        <div className="nav-card" onMouseLeave={() => setMegaOpen(false)}>
          <button type="button" className="icon-btn nav-burger" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <MenuIcon />
          </button>

          <Link to="/" className="nav-logo" aria-label="Woven Whale home">
            <img src={logo} alt="Woven Whale" />
          </Link>

          <nav className="nav-links" aria-label="Main">
            {showShopMenu ? (
              <button
                type="button"
                className={`nav-link${megaOpen ? " is-open" : ""}`}
                aria-expanded={megaOpen}
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((v) => !v)}
              >
                Shop All <ChevronDown />
              </button>
            ) : (
              <Link to="/shop/all" className={`nav-link${path === "/shop/all" ? " is-active" : ""}`}>
                Shop All
              </Link>
            )}
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`nav-link${l.accent ? ` accent-${l.accent}` : ""}${path === l.to ? " is-active" : ""}`}
                onMouseEnter={() => setMegaOpen(false)}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="nav-icons">
            <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </button>
            <button type="button" className="icon-btn" aria-label={`Bag, ${count} items`} onClick={() => setBagOpen(true)}>
              <BagIcon />
              {count > 0 && <span className="dot-count">{count}</span>}
            </button>
            <Link to="/contact" className="icon-btn hide-sm" aria-label="Account and help">
              <UserIcon />
            </Link>
          </div>

          {showShopMenu && <div className={`mega${megaOpen ? " is-open" : ""}`} onMouseEnter={() => setMegaOpen(true)}>
          <div className="mega-main">
            <div className="mega-cards">
              {shownCards.map((slug) => {
                const c = getCollection(slug);
                const photo = megaPhoto(slug);
                return (
                  <Link key={slug} to={`/shop/${slug}`} className="mega-card">
                    {photo && <img src={photo.card || photo.large} alt="" loading="lazy" />}
                    <span className="mega-card-copy">
                      {c.tagline && <span className="mega-card-tag">{c.tagline}</span>}
                      <span className="mega-card-title">{c.short || c.title}</span>
                    </span>
                    <span className="mega-card-go" aria-hidden="true"><ArrowRight /></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>}
        </div>
      </header>

      <div className={`drawer-scrim${mobileOpen ? " is-open" : ""}`} onClick={() => setMobileOpen(false)} />
      <aside className={`mobile-menu${mobileOpen ? " is-open" : ""}`} aria-hidden={!mobileOpen} aria-label="Menu">
        <div className="drawer-head">
          <Link to="/" aria-label="Woven Whale home" onClick={() => setMobileOpen(false)}>
            <img src={logo} alt="Woven Whale" className="drawer-logo" />
          </Link>
          <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
            <CloseIcon />
          </button>
        </div>
        <nav className="mobile-links">
          {/* Shop All is a plain link while the Shop All menu is switched off (showShopMenu in site.js). */}
          {showShopMenu ? (
            <>
            <button
              type="button"
              className={`mobile-shop${mobileShop ? " is-open" : ""}`}
              aria-expanded={mobileShop}
              onClick={() => setMobileShop((v) => !v)}
            >
              Shop All <ChevronDown />
            </button>
            {mobileShop && (
              <div className="mobile-sub">
                {shopMenu.map((col) => (
                  <div key={col.heading} className="mobile-group">
                    <p>{col.heading}</p>
                    {col.links.map((slug) => (
                      <Link key={slug} to={`/shop/${slug}`}>
                        {getCollection(slug).short || getCollection(slug).title}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
            </>
          ) : (
            <Link to="/shop/all">Shop All</Link>
          )}
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} className={l.accent ? `accent-${l.accent}` : ""}>
              {l.label}
            </Link>
          ))}
          <Link to="/contact">Contact Us</Link>
        </nav>
      </aside>
    </>
  );
}
