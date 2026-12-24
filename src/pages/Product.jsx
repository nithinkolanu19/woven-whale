import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useStore } from "../lib/store.jsx";
import { colourFamily, discount, inCollection, inr, related, shopProduct, sizeAvailable, sizeLeft, sortSizes, weaveOf } from "../lib/catalog.js";
import { couponStatus, couponSummary, evaluateCoupon, normalise } from "../lib/coupons.js";
import { BagIcon, ChevronRight, StarIcon } from "../components/Icons.jsx";
import { checkout, contact, weaveStories } from "../data/site.js";
import { SPEC_FIELDS } from "../lib/specs.js";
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
    } else if (!/^(key highlights|product details|description)$/i.test(l)) {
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

// Admin specs first, then any "Label: value" lines from the description, then
// the weave and country when nothing else says so.
function specRows(p, parsed) {
  const set = p.specs || {};
  const rows = SPEC_FIELDS.filter(([k]) => set[k]?.trim()).map(([k, label]) => [label, set[k].trim()]);
  const same = (a, b) => a.toLowerCase().split(" ")[0] === b.toLowerCase().split(" ")[0]; // "Wash" matches "Wash care"
  const has = (label) => rows.some(([l]) => same(l, label));
  for (const [l, v] of parsed) if (!has(l)) rows.push([l, v]);
  if (!has("Weave")) rows.splice(1, 0, ["Weave", weaveOf(p)]);
  if (!has("Made in")) rows.push(["Made in", "India"]);
  return rows;
}

// The weave story to show, if this product belongs to one of those weaves.
function weaveKey(p) {
  const n = p.name.toLowerCase();
  for (const k of ["zari", "ikat", "jamdani", "kalamkari"]) {
    if (n.includes(k) || p.categories.includes(k) || inCollection(k).some((x) => x.slug === p.slug || x.slug === p.variantOf)) return k;
  }
  return null;
}

const isPants = (p) => inCollection("linen-pants").some((x) => x.slug === p.slug || x.slug === p.variantOf);

// A shirt or kurta is paired with trousers; trousers are paired with a linen shirt.
function pairFor(p) {
  const list = isPants(p) ? inCollection("linen-shirts") : inCollection("linen-pants");
  return list.find((x) => x.inStock && x.slug !== p.slug) || null;
}

// The best live coupon for one piece of this product, if any applies on its own.
function bestOffer(p) {
  const line = [{ slug: p.slug, size: null, qty: 1, product: p }];
  let best = null;
  for (const c of checkout.coupons.map(normalise)) {
    if (!c.showAtCheckout || couponStatus(c) !== "live" || c.type === "freeship") continue;
    const r = evaluateCoupon(c, line);
    if (r.ok && r.discount > 0 && (!best || r.discount > best.discount)) best = { coupon: c, discount: r.discount };
  }
  return best;
}

const waLink = (text) => `${contact.whatsapp}?text=${encodeURIComponent(text)}`;

function SizeButtons({ product, value, onChange, small }) {
  return (
    <div className={`pd-sizes${small ? " is-sm" : ""}`} role="radiogroup" aria-label="Size">
      {sortSizes(product.sizes).map((s) => {
        const ok = sizeAvailable(product, s);
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={value === s}
            className={`${value === s ? "is-on" : ""}${ok ? "" : " is-out"}`}
            disabled={!ok}
            title={ok ? undefined : "Sold out in this size"}
            onClick={() => onChange(s)}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}

export default function Product({ slug }) {
  const p = shopProduct(slug);
  const { addToBag, setBagOpen, notify } = useStore();
  const [size, setSize] = useState("");
  const [slide, setSlide] = useState(0);
  const [offersOpen, setOffersOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [seller, setSeller] = useState(false);
  const [allReviews, setAllReviews] = useState(false);
  const [pairSize, setPairSize] = useState("");
  const sizeRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    setSize("");
    setSlide(0);
    setPairSize("");
    setOffersOpen(false);
    setMore(false);
    setSeller(false);
    setAllReviews(false);
    if (trackRef.current) trackRef.current.scrollLeft = 0;
  }, [slug]);

  const pair = useMemo(() => (p ? pairFor(p) : null), [p]);
  const offer = useMemo(() => (p ? bestOffer(p) : null), [p]);
  const similar = useMemo(() => (p ? related(p, 8) : []), [p]);

  if (!p) return <NotFound />;

  const family = colourFamily(p);
  const off = discount(p);
  const photos = p.images.slice(0, 4); // the product page shows the first four photos
  const copy = parseCopy(p.description || p.summary);
  const specs = specRows(p, copy.specs);
  const fit = specs.find(([k]) => k.toLowerCase() === "fit")?.[1];
  const story = weaveStories[weaveKey(p)];
  // Written reviews come from the admin; older products may only have a count.
  const reviews = (p.reviewList || []).filter((r) => !r.hidden && (r.text?.trim() || r.name?.trim()));
  const reviewCount = reviews.length || p.reviews || 0;
  const rating = reviews.length ? reviews.reduce((n, r) => n + (Number(r.rating) || 0), 0) / reviews.length : p.rating || 0;
  const offers = checkout.coupons.map(normalise).filter((c) => c.showAtCheckout && couponStatus(c) === "live");

  // Needs a size; scrolls to the sizes and says so when none is picked.
  const ready = () => {
    if (!p.inStock) return false;
    if (p.sizes.length && !size) {
      notify("Please choose a size");
      sizeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  };
  const add = () => ready() && addToBag(p.slug, size || null);
  const buyNow = () => {
    if (!ready()) return;
    addToBag(p.slug, size || null);
    setBagOpen(false);
    window.location.hash = "#/checkout";
  };
  const addBoth = () => {
    if (!ready()) return;
    if (pair.sizes.length && !pairSize) return notify(`Choose a size for the ${pair.name}`);
    addToBag(p.slug, size || null);
    addToBag(pair.slug, pairSize || null);
  };

  const onTrackScroll = (e) => {
    const el = e.currentTarget;
    if (el.clientWidth) setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else {
        await navigator.clipboard.writeText(url);
        notify("Link copied");
      }
    } catch {
      /* share sheet closed */
    }
  };

  const toSimilar = (e) => {
    e.preventDefault();
    document.getElementById("similar")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="page pd">
      <div className="pd-top">
        {/* Photos: a grid on computers, a swipeable strip on phones. */}
        <div className="pd-gallery">
          <div className="pd-track" ref={trackRef} onScroll={onTrackScroll}>
            {photos.map((im, k) => (
              <figure key={im.large} className="pd-photo">
                <img src={im.large} alt={im.alt || p.name} loading={k < 2 ? "eager" : "lazy"} />
              </figure>
            ))}
          </div>
          {!p.inStock && <span className="badge badge-muted pd-soldout">Sold Out</span>}
          {photos.length > 1 && (
            <div className="pd-dots" aria-hidden="true">
              {photos.map((im, k) => (
                <i key={im.large} className={k === slide ? "is-on" : ""} />
              ))}
            </div>
          )}
          <div className="pd-photo-tools">
            <button type="button" onClick={share} aria-label="Share">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
              </svg>
            </button>
            <a href="#similar" onClick={toSimilar}>
              Similar
            </a>
          </div>
        </div>

        <div className="pd-side">
          <section className="pd-card pd-main">
            <h1>{p.name}</h1>
            <p className="pd-sub">{weaveOf(p)}</p>
            <div className="pd-price">
              <strong>{inr(p.price)}</strong>
              {off > 0 && (
                <>
                  <span className="pd-mrp">
                    MRP <s>{inr(p.mrp)}</s>
                  </span>
                  <em>{off}% off</em>
                </>
              )}
              {reviewCount > 0 && (
                <a href="#reviews" className="pd-rating" onClick={(e) => (e.preventDefault(), document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" }))}>
                  <b>
                    {rating.toFixed(1)} <StarIcon />
                  </b>
                  <small>
                    {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                  </small>
                </a>
              )}
            </div>
            <p className="pd-tax">Inclusive of all taxes</p>

            {family.length > 1 && (
              <div className="pd-opt">
                <p className="pd-opt-head">
                  <span>
                    Colour <b>{colourName(p, family[0])}</b>
                  </span>
                </p>
                <div className="pd-colours">
                  {family.map((f) => (
                    <Link key={f.slug} to={`/product/${f.slug}`} className={`pd-colour${f.slug === p.slug ? " is-on" : ""}`} title={f.name}>
                      <img src={f.images[0]?.card} alt={f.name} />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {p.sizes.length > 0 && (
              <div className="pd-opt" ref={sizeRef}>
                <p className="pd-opt-head">
                  <span>Size {size && <b>{size}</b>}</span>
                  <a href={waLink(`Hi, I need help choosing a size for the ${p.name}.`)} target="_blank" rel="noreferrer">
                    Size help
                  </a>
                </p>
                <SizeButtons product={p} value={size} onChange={setSize} />
                {size && sizeLeft(p, size) !== null && sizeLeft(p, size) <= 3 && <p className="pd-low">Only {sizeLeft(p, size)} left in {size}</p>}
                {fit && <p className="pd-fit">{fit}</p>}
              </div>
            )}
          </section>

          {offers.length > 0 && (
            <section className="pd-card pd-offer">
              <div className="pd-offer-top">
                {offer ? (
                  <>
                    <p>
                      Get it at <strong>{inr(p.price - offer.discount)}</strong>
                    </p>
                    <span className="pd-chip">Extra {inr(offer.discount)} off</span>
                  </>
                ) : (
                  <p className="pd-offer-line">
                    <b>{offers[0].code}</b> {offers[0].text || couponSummary(offers[0])}
                  </p>
                )}
              </div>
              <button type="button" className="pd-offer-foot" aria-expanded={offersOpen} onClick={() => setOffersOpen((o) => !o)}>
                <span>{offer ? `With code ${offer.coupon.code} at checkout` : "Apply the code at checkout"}</span>
                <span className={`pd-offer-more${offersOpen ? " is-open" : ""}`}>
                  Offers and coupons <ChevronRight width={16} height={16} />
                </span>
              </button>
              {offersOpen && (
                <ul className="pd-offer-list">
                  {offers.map((c) => (
                    <li key={c.id}>
                      <b>{c.code}</b>
                      <span>{c.text || couponSummary(c)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="pd-card pd-trust">
            <div>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 3v18M12 3v18M16 3v18M3 8h18M3 12h18M3 16h18" />
              </svg>
              <span>Handwoven cloth</span>
            </div>
            <div>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <span>Made in India</span>
            </div>
            <div>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <span>Secure payment</span>
            </div>
            <a href={waLink(`Hi Woven Whale, I have a question about the ${p.name}.`)} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />
                <path d="M9 10h6M9 13h4" />
              </svg>
              <span>WhatsApp help</span>
            </a>
          </section>

          <section className="pd-card pd-delivery">
            <ul className="pd-services">
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
                  <circle cx="7" cy="18" r="1.6" />
                  <circle cx="17" cy="18" r="1.6" />
                </svg>
                Dispatched in 1 to 2 working days
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="7" width="18" height="11" rx="1.5" />
                  <rect x="9" y="10.5" width="6" height="4" rx="0.8" />
                </svg>
                Cash on delivery, ₹99 fee
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />
                </svg>
                <Link to="/policy/return-exchange-policy">Exchange in 3 days, courier cost shared</Link>
              </li>
            </ul>
          </section>

          {pair && (
            <section className="pd-card pd-pair">
              <h2>Wear it with</h2>
              <div className="pd-pair-item">
                <Link to={`/product/${pair.slug}`} className="pd-pair-img">
                  <img src={pair.images[0]?.card} alt={pair.name} loading="lazy" />
                </Link>
                <div>
                  <Link to={`/product/${pair.slug}`} className="pd-pair-name">
                    {pair.name}
                  </Link>
                  <p className="pd-small-price">
                    {inr(pair.price)}
                    {discount(pair) > 0 && (
                      <>
                        {" "}
                        <s>{inr(pair.mrp)}</s> <em>{discount(pair)}% off</em>
                      </>
                    )}
                  </p>
                  {pair.sizes.length > 0 && (
                    <>
                      <p className="pd-pair-label">{isPants(pair) ? "Waist size" : "Size"}</p>
                      <SizeButtons product={pair} value={pairSize} onChange={setPairSize} small />
                    </>
                  )}
                </div>
              </div>
              <button type="button" className="pd-outline-btn" onClick={addBoth} disabled={!p.inStock}>
                Add both for {inr(p.price + pair.price)}
              </button>
            </section>
          )}
        </div>
      </div>

      <div className="pd-row is-single">
        <section className="pd-card pd-details">
          <h2>Product details</h2>
          {copy.prose.slice(0, more ? undefined : 2).map((t, k) => (
            <p key={k} className="pd-prose">
              {t}
            </p>
          ))}
          {specs.length > 0 && (
            <dl className="pd-specs">
              {(more ? specs : specs.slice(0, 8)).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {(specs.length > 8 || copy.prose.length > 2) && (
            <button type="button" className="pd-link" onClick={() => setMore((m) => !m)}>
              {more ? "See less" : "See more"}
            </button>
          )}
          <div className="pd-seller">
            <button type="button" className="pd-link" aria-expanded={seller} onClick={() => setSeller((v) => !v)}>
              Seller information
            </button>
            {seller && (
              <dl className="pd-seller-info">
                <div>
                  <dt>Sold by</dt>
                  <dd>Woven Whale</dd>
                </div>
                <div>
                  <dt>Country of origin</dt>
                  <dd>India</dd>
                </div>
                {p.sku && (
                  <div>
                    <dt>Product code</dt>
                    <dd>{p.sku}</dd>
                  </div>
                )}
                <div>
                  <dt>Customer care</dt>
                  <dd>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a> · {contact.phone}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </section>

      </div>

      {story && (
        <section className="pd-card pd-story">
          <div className="pd-story-img">
            <img src={(p.images[1] || p.images[0])?.large} alt="" loading="lazy" />
          </div>
          <div className="pd-story-copy">
            <h2>{story.title}</h2>
            <p>{story.text}</p>
            {story.check && (
              <div className="pd-story-check">
                <h3>Check it yourself</h3>
                <p>{story.check}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <section className="pd-card pd-similar" id="similar">
          <h2>Similar products</h2>
          <div className="pd-similar-grid">
            {similar.map((s) => (
              <div key={s.slug} className="pd-sim">
                <Link to={`/product/${s.slug}`} className="pd-sim-img">
                  <img src={s.images[0]?.card} alt={s.name} loading="lazy" />
                </Link>
                <Link to={`/product/${s.slug}`} className="pd-sim-name">
                  {s.name}
                </Link>
                <p className="pd-small-price">
                  {inr(s.price)}
                  {discount(s) > 0 && (
                    <>
                      {" "}
                      <s>{inr(s.mrp)}</s> <em>{discount(s)}% off</em>
                    </>
                  )}
                </p>
                <Link to={`/product/${s.slug}`} className="pd-outline-btn sm">
                  Select size
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Shown on every product, after Similar products. */}
      <section className="pd-card pd-reviews" id="reviews">
        <h2>Ratings and reviews</h2>
        {reviewCount > 0 ? (
          <div className="pd-review-sum">
            <b>
              {rating.toFixed(1)} <StarIcon />
            </b>
            <span>
              {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </span>
          </div>
        ) : (
          <div className="pd-review-empty">
            <div className="pd-review-sum">
              <b className="is-empty">
                – <StarIcon />
              </b>
              <span>No reviews yet</span>
            </div>
            <p>Bought this piece? Tell us how it fits and feels, and we’ll add your review here.</p>
            <a className="pd-outline-btn sm" href={waLink(`Hi Woven Whale, here is my review of the ${p.name}: `)} target="_blank" rel="noreferrer">
              Share your review on WhatsApp
            </a>
          </div>
        )}
          {reviews.length > 0 && (
            <>
              <div className="pd-review-head">
                <h3>Customer reviews</h3>
                {reviews.length > 3 && (
                  <button type="button" className="pd-link" onClick={() => setAllReviews((v) => !v)}>
                    {allReviews ? "Show fewer" : `View all ${reviews.length}`}
                  </button>
                )}
              </div>
              <div className="pd-review-grid">
                {(allReviews ? reviews : reviews.slice(0, 3)).map((r, k) => (
                  <article key={k} className="pd-review">
                    <header>
                      <b className="pd-review-stars" aria-label={`${Number(r.rating) || 0} out of 5`}>
                        {Number(r.rating) || 0} <StarIcon />
                      </b>
                      {r.date && <span>{r.date}</span>}
                      {r.size && <em>Size {r.size}</em>}
                    </header>
                    <p>{r.text}</p>
                    {r.name && (
                      <footer>
                        {r.verified && (
                          <span title="Verified buyer" aria-label="Verified buyer">
                            ✓
                          </span>
                        )}{" "}
                        {r.name}
                      </footer>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}
      </section>

      <div className="pd-bar">
        <div className="pd-bar-inner">
          <button type="button" className="pd-bar-buy" onClick={buyNow} disabled={!p.inStock}>
            Buy now
          </button>
          <button type="button" className="pd-bar-add" onClick={add} disabled={!p.inStock}>
            <BagIcon width={18} height={18} /> {p.inStock ? "Add to bag" : "Sold out"}
          </button>
        </div>
      </div>
    </div>
  );
}
