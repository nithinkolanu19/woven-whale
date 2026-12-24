import React, { useState } from "react";
import { Link, useStore } from "../lib/store.jsx";
import { about, aboutImages, contact, policyLinks, testimonials } from "../data/site.js";
import policies from "../data/policies.json";
import { ArrowRight, InstagramIcon, MailIcon, Sparkle, WhatsAppIcon } from "../components/Icons.jsx";
import NotFound from "./NotFound.jsx";

export function About() {
  return (
    <div className="about">
      <section className="about-hero">
        <div className="about-hero-copy">
          <p className="eyebrow">{about.eyebrow}</p>
          <h1 className="display">
            {about.title[0]}
            <br />
            <span className="serif accent">{about.title[1]}</span>
          </h1>
          <p className="lede strong">{about.lead}</p>
          {about.body.map((t) => (
            <p key={t} className="lede">
              {t}
            </p>
          ))}
        </div>
        <div className="about-hero-media">
          <img src={aboutImages.hero} alt="Woven Whale handwoven shirt" />
          <img src={aboutImages.a} alt="Woven Whale handwoven shirt detail" className="inset" />
        </div>
      </section>

      <section className="stats">
        {about.stats.map((s) => (
          <div key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      <section className="philosophy">
        <div>
          <p className="eyebrow">{about.philosophy.title}</p>
          <h2 className="display">{about.philosophy.lines[0]}</h2>
          <p className="lede">{about.philosophy.lines[1]}</p>
        </div>
        <div className="focus">
          <p className="opt-label">Our focus is on</p>
          <ul>
            {about.philosophy.focus.map((f) => (
              <li key={f}>
                <Sparkle /> {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="belief">
        <img src={aboutImages.wide} alt="" />
        <div>
          <p className="eyebrow light">{about.belief.eyebrow}</p>
          <blockquote>
            “{about.belief.quote[0]}
            <br />
            <span className="serif">{about.belief.quote[1]}</span>”
          </blockquote>
          <p>{about.belief.text}</p>
        </div>
      </section>

      <section className="pillars">
        {about.pillars.map((p) => (
          <div key={p.title}>
            <span className="pillar-icon" aria-hidden="true">
              {p.icon}
            </span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </section>

      <section className="process">
        <div className="process-head">
          <p className="eyebrow">{about.process.eyebrow}</p>
          <h2 className="display">{about.process.title}</h2>
        </div>
        <div className="process-grid">
          <img src={aboutImages.c} alt="" />
          <ol>
            {about.process.steps.map((s, k) => (
              <li key={s.title}>
                <span>{String(k + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="quotes">
        <p className="eyebrow">Voices we carry with us</p>
        <h2 className="display">
          What our <span className="serif accent">community</span> says.
        </h2>
        <div className="quotes-grid">
          {testimonials.map((t) => (
            <figure key={t.name}>
              <blockquote>“{t.quote}”</blockquote>
              <figcaption>
                <strong>{t.name}</strong> / {t.place}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Contact() {
  const { notify } = useStore();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", date: "", order: "", message: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // No form backend yet: hand the message to WhatsApp, which the team already uses for support.
  const submit = (e) => {
    e.preventDefault();
    const text = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      form.phone && `Mobile: ${form.phone}`,
      `Subject: ${form.subject}`,
      form.date && `Date of order: ${form.date}`,
      form.order && `Order number: ${form.order}`,
      form.message && `Message: ${form.message}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`${contact.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    notify("Opening WhatsApp with your message");
  };

  return (
    <div className="page contact">
      <header className="shop-head">
        <h1 className="display">
          Contact <span className="serif accent">Us</span>
        </h1>
        <p className="lede">Thank you for visiting WovenWhale.</p>
        <p className="lede">For any questions regarding orders, products, exchanges, returns, collaborations, or support, please feel free to contact us.</p>
      </header>

      <div className="contact-grid">
        <div className="contact-cards">
          <a className="contact-card" href={contact.whatsapp} target="_blank" rel="noreferrer">
            <WhatsAppIcon />
            <span>
              <strong>Phone / WhatsApp</strong>
              {contact.phone}
            </span>
          </a>
          <a className="contact-card" href={`mailto:${contact.email}`}>
            <MailIcon />
            <span>
              <strong>Email</strong>
              {contact.email}
            </span>
          </a>
          <a className="contact-card" href={contact.instagram} target="_blank" rel="noreferrer">
            <InstagramIcon />
            <span>
              <strong>Instagram</strong>
              {contact.instagramHandle}
            </span>
          </a>
          <div className="contact-block">
            <h2>Customer Support Hours</h2>
            <p>
              {contact.hours[0]}
              <br />
              {contact.hours[1]}
            </p>
            <p className="muted">{contact.responseTime}</p>
          </div>
          <div className="contact-block">
            <h2>Business Details</h2>
            <dl className="specs">
              {contact.legal.map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </React.Fragment>
              ))}
              <dt>Registered Address</dt>
              <dd>
                {contact.address.map((l) => (
                  <React.Fragment key={l}>
                    {l}
                    <br />
                  </React.Fragment>
                ))}
              </dd>
            </dl>
          </div>
        </div>

        <form className="contact-form" onSubmit={submit}>
          <h2>Need help with your order?</h2>
          <p className="muted">Please submit the form below, and our team will reach out to assist you.</p>
          <div className="field-grid">
            <label>
              Your name
              <input required value={form.name} onChange={set("name")} />
            </label>
            <label>
              Your email
              <input type="email" required value={form.email} onChange={set("email")} />
            </label>
            <label>
              Your Mobile number
              <input type="tel" value={form.phone} onChange={set("phone")} />
            </label>
            <label>
              Subject
              <input required value={form.subject} onChange={set("subject")} />
            </label>
            <label>
              Date of order
              <input type="date" value={form.date} onChange={set("date")} />
            </label>
            <label>
              Order Number
              <input value={form.order} onChange={set("order")} />
            </label>
          </div>
          <label>
            Your message (optional)
            <textarea rows={5} value={form.message} onChange={set("message")} />
          </label>
          <button type="submit" className="solid-btn">
            Submit <ArrowRight />
          </button>
        </form>
      </div>
    </div>
  );
}

export function Policy({ slug }) {
  const doc = policies[slug];
  if (!doc) return <NotFound />;
  const [first, ...rest] = doc.blocks;
  const blocks = first?.t === "h" && first.x.toLowerCase() === doc.title.toLowerCase() ? rest : doc.blocks;
  return (
    <div className="page policy">
      <header className="shop-head">
        <h1 className="display">{doc.title}</h1>
      </header>
      <div className="policy-grid">
        <aside>
          {policyLinks.map((l) => (
            <Link key={l.slug} to={`/policy/${l.slug}`} className={l.slug === slug ? "is-on" : ""}>
              {l.label}
            </Link>
          ))}
          <Link to="/contact">Contact Us</Link>
        </aside>
        <article className="prose">
          {groupBlocks(blocks).map((b, k) =>
            b.t === "ul" ? (
              <ul key={k}>
                {b.items.map((x, j) => (
                  <li key={j}>{linkify(x)}</li>
                ))}
              </ul>
            ) : b.t === "h" ? (
              <h2 key={k}>{b.x}</h2>
            ) : (
              <p key={k}>{linkify(b.x)}</p>
            ),
          )}
        </article>
      </div>
    </div>
  );
}

function linkify(text) {
  return text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g).map((part, k) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={k} href={part} target="_blank" rel="noreferrer">
          {part}
        </a>
      );
    }
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(part)) return <a key={k} href={`mailto:${part}`}>{part}</a>;
    return part;
  });
}

function groupBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.t === "li") {
      const last = out[out.length - 1];
      if (last?.t === "ul") last.items.push(b.x);
      else out.push({ t: "ul", items: [b.x] });
    } else out.push(b);
  }
  return out;
}

