import React, { useState } from "react";
import { Link, useStore } from "../lib/store.jsx";

const shopLinks = [
  { label: "Shop All", to: "/shop/all" },
  { label: "Shirts", to: "/shop/shirts" },
  { label: "Kurtas", to: "/shop/kurtas" },
  { label: "Linen", to: "/shop/linen-shirts" },
  { label: "Festive Special", to: "/shop/zari" },
  { label: "Jamdani Edit", to: "/shop/jamdani" },
];

export default function Footer() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    // Frontend only for now: no mailing-list backend is connected.
    notify("Welcome to the Woven Whale circle");
    setEmail("");
  };

  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <img src="footer-logo.webp" alt="Woven Whale" className="footer-logo" />
          <h3 className="footer-title">
            Stories from the <em>loom</em>, in your inbox.
          </h3>
          <form className="footer-form" onSubmit={subscribe}>
            <label className="sr-only" htmlFor="sub-email">
              Your email address
            </label>
            <input id="sub-email" type="email" required placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit">Subscribe</button>
          </form>
        </div>

        <div>
          <p className="footer-h">Shop</p>
          <ul className="footer-list">
            {shopLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="footer-h">Help</p>
          <ul className="footer-list">
            <li>
              <Link to="/contact">Contact us</Link>
            </li>
            <li>
              <a href="#/admin">Team login</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-mark" aria-hidden="true">
        Woven Whale
      </div>

      <div className="footer-bottom">© {new Date().getFullYear()} Woven Whale · Handwoven in India</div>
    </footer>
  );
}
