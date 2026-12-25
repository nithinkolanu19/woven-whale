import React, { useState } from "react";
import { Link, useStore } from "../lib/store.jsx";
import { contact } from "../data/site.js";

// Footer columns. Internal links use `to`; outside links use `href`.
const columns = [
  {
    title: "Catalogue",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Shop All", to: "/shop/all" },
      { label: "New Arrivals", to: "/shop/new-arrivals" },
      { label: "Bestsellers", to: "/shop/bestsellers" },
      { label: "Shirts", to: "/shop/shirts" },
      { label: "Kurtas", to: "/shop/kurtas" },
    ],
  },
  {
    title: "Get in touch",
    links: [
      { label: "Contact Us", to: "/contact" },
      { label: "WhatsApp", href: contact.whatsapp },
      { label: "Instagram", href: contact.instagram },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping & Delivery", to: "/policy/shipping-policy" },
      { label: "Return & Exchange", to: "/policy/return-exchange-policy" },
      { label: "Privacy Policy", to: "/policy/privacy-policy" },
      { label: "Terms & Conditions", to: "/policy/terms-and-conditions" },
    ],
  },
];

// Line icons for the socials row, drawn to match the footer's thin strokes.
const svg = { width: 27, height: 27, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const socials = [
  {
    label: "Facebook",
    href: contact.facebook,
    icon: (
      <svg {...svg}>
        <circle cx="12" cy="12" r="9" />
        <path d="M13.5 21v-7.5H16l.4-2.8h-2.9V9c0-.8.3-1.4 1.4-1.4h1.6V5.2a20 20 0 0 0-2.3-.1c-2.3 0-3.7 1.4-3.7 3.9v1.7H8v2.8h2.5V21" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: contact.instagram,
    icon: (
      <svg {...svg}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: contact.whatsapp,
    icon: (
      <svg {...svg}>
        <path d="M3.5 20.5l1.3-4.4A8.6 8.6 0 1 1 8 19.3z" />
        <path d="M9 8.2c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.7 1.6 2 3.1 2.6.2.1.4 0 .5-.1l.6-.7c.2-.2.3-.2.5-.1l1.6.8c.2.1.3.2.3.4 0 .5-.2 1.2-.8 1.5-.6.4-1.5.5-2.6.1-1.5-.5-3.5-2-4.6-3.9-.8-1.3-.8-2.6-.5-3.3z" />
      </svg>
    ),
  },
].filter((x) => x.href);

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
          <p className="footer-h footer-socials-h">Socials</p>
          <ul className="footer-socials">
            {socials.map((x) => (
              <li key={x.label}>
                <a href={x.href} target="_blank" rel="noreferrer" aria-label={x.label} title={x.label}>
                  {x.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <p className="footer-h">{col.title}</p>
            <ul className="footer-list">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to}>{l.label}</Link>
                  ) : (
                    <a href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="footer-mark" aria-hidden="true">
        Woven Whale
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Woven Whale · Handwoven in India · <a href="#/admin">Team login</a>
      </div>
    </footer>
  );
}
