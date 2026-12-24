import React, { useEffect, useState } from "react";
import { Link, useStore } from "../lib/store.jsx";
import { colourFamily, discount, inr, related, shopProduct, sizeAvailable, sizeLeft, weaveOf, sortSizes } from "../lib/catalog.js";
import ProductRail from "../components/ProductRail.jsx";
import { StarIcon, WhatsAppIcon } from "../components/Icons.jsx";
import { contact } from "../data/site.js";
import NotFound from "./NotFound.jsx";

const SPEC_KEYS = ["Fabric", "Fit", "Sleeve", "Sleeves", "Collar", "Neckline", "Pattern", "Color", "Colour", "Occasion", "Season", "Wash Care", "Wash care", "USP", "Length", "Closure", "Weave"];

// Product copy on the old site mixes prose with "Label / value" spec lists.
function parseCopy(text) {
  const lines = (text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const specs = [];
  const prose = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const dash = l.match(/^([A-Za-z ]{2,20})\s*[–:-]\s+(.+)$/);
    if (dash && SPEC_KEYS.some((k) => k.toLowerCase() === dash[1].trim().toLowerCase())) {
      specs.push([dash[1].trim(), dash[2]]);
    } else if (SPEC_KEYS.includes(l) && lines[i + 1] && !SPEC_KEYS.includes(lines[i + 1])) {
      specs.push([l, lines[i + 1]]);
      i++;
    } else if (!/^key highlights$/i.test(l)) {
      prose.push(l);
    }
  }
  return { specs, prose };
}

const titleCase = (t) => t.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// "Black Linen Trousers" -> "Black"; the parent "natural-ivory-linen-trousers" -> "Natural Ivory".
function colourName(p, parent) {
  if (p.variantOf) return p.name.replace(new RegExp(`\\s*${parent.name}$`, "i"), "").trim();
  const base = parent.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return p.slug.endsWith(`-${base}`) ? titleCase(p.slug.slice(0, -base.length - 1)) : "Classic";
}

export default function Product({ slug }) {
  const p = shopProduct(slug);
  const { addToBag, notify } = useStore();
  const [img, setImg] = useState(0);
  const [size, setSize] = useState("");
  const [open, setOpen] = useState(""); // all panels start closed; tap one to open it

  useEffect(() => {
    setImg(0);
    setSize("");
  }, [slug]);

  if (!p) return <NotFound />;

  const family = colourFamily(p);
  const off = discount(p);
  // The description shows only under "Product details", not beside the photos.
  const copy = parseCopy(p.description || p.summary);
  const specs = copy.specs;
  const image = p.images[img] || p.images[0];

  const add = () => {
    if (p.sizes.length && !size) {
      notify("Please choose a size");
      return;
    }
    addToBag(p.slug, size || null);
  };

  return (
    <div className="page pdp">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <Link to="/shop/all">Shop</Link> / <span>{p.name}</span>
      </nav>

      <div className="pdp-grid">
        <div className="gallery">
          <div className="thumbs">
            {p.images.map((im, k) => (
              <button key={im.large} type="button" className={k === img ? "is-on" : ""} onClick={() => setImg(k)} aria-label={`View image ${k + 1}`}>
                <img src={im.card} alt="" loading="lazy" />
              </button>
            ))}
          </div>
          <div className="main-img">
            {image && <img key={image.large} src={image.large} alt={image.alt} />}
            {!p.inStock && <span className="badge badge-muted">Sold Out</span>}
          </div>
        </div>

        <div className="buybox">
          <p className="eyebrow">{weaveOf(p)}</p>
          <h1>{p.name}</h1>
          {p.reviews > 0 && (
            <p className="pdp-rating">
              <StarIcon /> {p.rating.toFixed(1)} · {p.reviews} {p.reviews === 1 ? "review" : "reviews"}
            </p>
          )}
          <p className="pdp-price">
            <strong>{inr(p.price)}</strong>
            {off > 0 && (
              <>
                <s>{inr(p.mrp)}</s>
                <em>{off}% off</em>
              </>
            )}
          </p>
          <p className="fine">Inclusive of all taxes. Free shipping above ₹999.</p>


          {family.length > 1 && (
            <div className="opt">
              <p className="opt-label">
                Colour <span>{colourName(p, family[0])}</span>
              </p>
              <div className="colour-row">
                {family.map((f) => (
                  <Link key={f.slug} to={`/product/${f.slug}`} className={`colour${f.slug === p.slug ? " is-on" : ""}`} title={f.name}>
                    <img src={f.images[0]?.card} alt={f.name} />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {p.sizes.length > 0 && (
            <div className="opt">
              <p className="opt-label">
                Size {size && <span>{size}</span>}
              </p>
              <div className="size-row" role="radiogroup" aria-label="Size">
                {sortSizes(p.sizes).map((s) => {
                  const ok = sizeAvailable(p, s);
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={size === s}
                      className={`${size === s ? "is-on" : ""}${ok ? "" : " is-out"}`}
                      disabled={!ok}
                      title={ok ? undefined : "Sold out in this size"}
                      onClick={() => setSize(s)}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {size && sizeLeft(p, size) !== null && sizeLeft(p, size) <= 3 && <p className="low-stock">Only {sizeLeft(p, size)} left in {size}</p>}
            </div>
          )}

          <div className="buy-actions">
            <button type="button" className="solid-btn wide" disabled={!p.inStock} onClick={add}>
              {p.inStock ? "Add to Bag" : "Sold Out"}
            </button>
          </div>
          <a
            className="wa-link"
            href={`${contact.whatsapp}?text=${encodeURIComponent(`Hi Woven Whale, I have a question about the ${p.name}.`)}`}
            target="_blank"
            rel="noreferrer"
          >
            <WhatsAppIcon width={18} height={18} /> Questions? WhatsApp us at {contact.phone}
          </a>

          <div className="accordion">
            {[
              {
                id: "details",
                title: "Product details",
                body: (
                  <>
                    {copy.prose.map((t, k) => (
                      <p key={k}>{t}</p>
                    ))}
                    {specs.length > 0 && (
                      <dl className="specs">
                        {specs.map(([k, v]) => (
                          <React.Fragment key={k}>
                            <dt>{k}</dt>
                            <dd>{v}</dd>
                          </React.Fragment>
                        ))}
                      </dl>
                    )}
                    {p.sku && <p className="fine">SKU: {p.sku}</p>}
                  </>
                ),
              },
              {
                id: "shipping",
                title: "Shipping",
                body: (
                  <p>
                    All orders are processed within 24–48 business hours after successful order confirmation. Free shipping above ₹999.{" "}
                    <Link to="/policy/shipping-policy">Read the shipping policy</Link>.
                  </p>
                ),
              },
              {
                id: "exchange",
                title: "Exchange & returns",
                body: (
                  <p>
                    Easy exchange within 3 days of delivery. <Link to="/policy/return-exchange-policy">Read the exchange and return policy</Link>.
                  </p>
                ),
              },
            ].map((s) => (
              <div key={s.id} className={`acc${open === s.id ? " is-open" : ""}`}>
                <button type="button" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? "" : s.id)}>
                  {s.title} <span aria-hidden="true">{open === s.id ? "−" : "+"}</span>
                </button>
                {open === s.id && <div className="acc-body">{s.body}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <ProductRail
        title={
          <>
            You may
            <br />
            <span className="serif accent">also like</span>
          </>
        }
        text="Handcrafted with heritage, made for modern life."
        to="/shop/all"
        items={related(p)}
      />
    </div>
  );
}
