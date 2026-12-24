import React, { useCallback, useEffect, useRef, useState } from "react";
import { getSession, signIn, signOut } from "../lib/api.js";
import { editableCollections, findSection } from "../lib/content.js";
import { logo } from "../data/site.js";
import { AdminCtx, Icon } from "./ui.jsx";
import Overview from "./Overview.jsx";
import CollectionEditor from "./CollectionEditor.jsx";
import AboutEditor from "./AboutEditor.jsx";
import HomeBanner from "./HomeBanner.jsx";
import GramEditor from "./GramEditor.jsx";
import TopBarEditor from "./TopBarEditor.jsx";
import ColourEditor from "./ColourEditor.jsx";
import Products from "./Products.jsx";
import ProductEditor from "./ProductEditor.jsx";
import AddToSection from "./AddToSection.jsx";
import Coupons from "./Coupons.jsx";
import Reviews from "./Reviews.jsx";
import "./admin.css";


export default function AdminApp({ parts }) {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    getSession().then(setSession);
    document.title = "Admin | Woven Whale";
  }, []);

  if (session === undefined) return null;
  if (!session) return <Login onDone={setSession} />;
  return <Portal parts={parts} session={session} onSignOut={() => signOut().then(() => setSession(null))} />;
}

/* ---------- sign-in ---------- */

function Login({ onDone }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onDone(await signIn(email.trim(), password));
    } catch (err) {
      setError(err.message || "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ad-login">
      <form className="ad-login-card" onSubmit={submit}>
        <img src={logo} alt="Woven Whale" className="ad-login-logo" />
        <h1>Admin sign in</h1>
        <p className="ad-muted">Manage products, collections and the About Us page.</p>
        <label className="ad-field">
          <span className="ad-label">Email</span>
          <input className="ad-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label className="ad-field">
          <span className="ad-label">Password</span>
          <input className="ad-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="ad-error">{error}</p>}
        <button className="ad-btn primary block" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="ad-note">Preview: sign-in isn’t checked yet, and changes are saved only in this browser until the backend is connected.</p>
        <a href="#/" className="ad-link">
          ← Back to the store
        </a>
      </form>
    </div>
  );
}

/* ---------- portal ---------- */

function Portal({ parts, session, onSignOut }) {
  const [toast, setToast] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const dirtyRef = useRef(false);
  const timer = useRef();

  const notify = useCallback((text, tone = "ok") => {
    setToast({ text, tone });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3000);
  }, []);
  const setDirty = useCallback((d) => {
    dirtyRef.current = d;
  }, []);
  const changed = useCallback(() => setVersion((v) => v + 1), []);

  // Ask before leaving a page with unsaved changes.
  const go = useCallback((to) => {
    if (dirtyRef.current && !window.confirm("You have unsaved changes. Leave this page and lose them?")) return;
    dirtyRef.current = false;
    setNavOpen(false);
    window.location.hash = to;
  }, []);

  useEffect(() => {
    const onUnload = (e) => {
      if (dirtyRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, []);

  const [section, id] = parts;
  let page;
  if (!section) page = <Overview />;
  else if (section === "collections" && !parts[2] && findSection(id)) page = <CollectionEditor key={id} slug={id} />;
  else if (section === "about") page = <AboutEditor />;
  else if (section === "banner") page = <HomeBanner />;
  else if (section === "gram") page = <GramEditor />;
  else if (section === "topbar") page = <TopBarEditor />;
  else if (section === "colours") page = <ColourEditor />;
  else if (section === "coupons") page = <Coupons />;
  else if (section === "reviews") page = <Reviews />;
  else if (section === "products" && !id) page = <Products key={window.location.hash} />;
  else if (section === "collections" && parts[2] === "add" && findSection(id)) page = <AddToSection key={id} slug={id} />;
  else if (section === "stock") page = <Products key="stock" />; // old Stock page links land on Products
  else if (section === "products") page = <ProductEditor key={id} slug={id === "new" ? null : id} />;
  else page = <p className="ad-muted">That admin page doesn’t exist.</p>;

  const here = parts.join("/");
  const NavLink = ({ to, icon, children, active }) => {
    const on = active ?? (to === "/admin" ? here === "" : `/admin/${here}`.startsWith(to));
    return (
      <a
        href={`#${to}`}
        className={on ? "is-on" : ""}
        aria-current={on ? "page" : undefined}
        onClick={(e) => {
          e.preventDefault();
          go(to);
        }}
      >
        {icon}
        {children}
      </a>
    );
  };

  return (
    <AdminCtx.Provider value={{ notify, setDirty, go, changed, version }}>
      <div className={`ad-shell${navOpen ? " nav-open" : ""}`}>
        <aside className="ad-side">
          <div className="ad-brand">
            <img src={logo} alt="" />
            <span>Admin</span>
          </div>
          <nav>
            <NavLink to="/admin" icon={Icon.home}>
              Overview
            </NavLink>
            <p className="ad-nav-group">Storefront sections</p>
            <NavLink to="/admin/topbar" icon={Icon.megaphone}>
              Top Bar
            </NavLink>
            <NavLink to="/admin/banner" icon={Icon.image}>
              Home Banner
            </NavLink>
            {/* One entry for New Arrivals, Best Sellers, Festive Special and Essentials; the page lists the four. */}
            <NavLink
              to="/admin/collections/new-arrivals"
              icon={Icon.spark}
              active={section === "collections" && !findSection(id)?.group}
            >
              Product sections
            </NavLink>
            {/* One entry for Shop by occasion and Shop by colour; the page switches between them. */}
            <NavLink
              to="/admin/collections/work"
              icon={Icon.palette}
              active={section === "colours" || (section === "collections" && !!findSection(id)?.group)}
            >
              Occasion &amp; colour
            </NavLink>
            <p className="ad-nav-group">Pages and extras</p>
            <NavLink to="/admin/about" icon={Icon.info}>
              About Us
            </NavLink>
            <NavLink to="/admin/gram" icon={Icon.camera}>
              Instagram
            </NavLink>
            <p className="ad-nav-group">Catalogue</p>
            <NavLink to="/admin/products" icon={Icon.shirt}>
              Products
            </NavLink>
            <NavLink to="/admin/reviews" icon={Icon.star}>
              Reviews
            </NavLink>
            <p className="ad-nav-group">Sales</p>
            <NavLink to="/admin/coupons" icon={Icon.tag}>
              Coupons
            </NavLink>
          </nav>
          <div className="ad-side-foot">
            <a href="#/" target="_blank" rel="noreferrer">
              {Icon.external} View store
            </a>
            <div className="ad-user">
              <span title={session.email}>{session.email}</span>
              <button type="button" className="ad-icon-btn" onClick={onSignOut} aria-label="Sign out" title="Sign out">
                {Icon.logout}
              </button>
            </div>
          </div>
        </aside>
        <div className="ad-scrim" onClick={() => setNavOpen(false)} />
        <div className="ad-main">
          <div className="ad-topbar">
            <button type="button" className="ad-icon-btn" onClick={() => setNavOpen(true)} aria-label="Open menu">
              {Icon.menu}
            </button>
            <img src={logo} alt="Woven Whale" />
          </div>
          <div className="ad-content">{page}</div>
        </div>
        {toast && (
          <div className={`ad-toast ${toast.tone}`} role="status">
            {toast.text}
          </div>
        )}
      </div>
    </AdminCtx.Provider>
  );
}
