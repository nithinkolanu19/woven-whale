import React, { useEffect, useRef, useState } from "react";
import { Link } from "../lib/store.jsx";
import { defaultGramPhotos, getCollection, inCollection, products } from "../lib/catalog.js";
import { colourFamilies } from "../data/colours.js";
import { aboutImages, about, categoryTiles, contact, gram, heroSlides, homeColours, homeSections, marquee, promises, testimonials } from "../data/site.js";
import ProductRail from "../components/ProductRail.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { ArrowRight, Sparkle } from "../components/Icons.jsx";

function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = heroSlides.filter((s) => !s.hidden);
  const n = slides.length;

  useEffect(() => {
    if (paused || n < 2) return undefined;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, paused, n]);

  return (
    <section className="hero" aria-roledescription={n > 1 ? "carousel" : undefined} aria-label="Featured" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {slides.map((s, k) => (
        <div key={k} className={`hero-slide${k === i ? " is-on" : ""}`} style={{ "--tone": s.tone }} aria-hidden={k !== i}>
          <div className="hero-copy">
            <p className="eyebrow">{s.eyebrow}</p>
            <h1>{s.title}</h1>
            <p className="hero-text">{s.text}</p>
            <Link to={s.to} className="outline-btn" tabIndex={k === i ? 0 : -1}>
              {s.cta} <ArrowRight />
            </Link>
          </div>
          <div className="hero-media">
            <img src={s.image} alt={s.alt} loading={k === 0 ? "eager" : "lazy"} fetchpriority={k === 0 ? "high" : "auto"} />
          </div>
        </div>
      ))}
      {n > 1 && (
      <div className="hero-dots" role="tablist">
        {slides.map((s, k) => (
          <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}: ${s.title}`} className={k === i ? "is-on" : ""} onClick={() => setI(k)} />
        ))}
      </div>
      )}
    </section>
  );
}

// The five weaves as round photos, right under the hero.
const weaveSlugs = ["ikat", "jamdani", "kalamkari", "zari", "printed"];

function WeaveStrip() {
  return (
    <section className="weave-strip" aria-label="Shop by weave">
      <div className="weave-strip-head">
        <p className="eyebrow">Shop by weave</p>
        <p className="weave-strip-lede">Each weave is its own collection. Tap one to see every piece made in it.</p>
      </div>
      <div className="weave-strip-row">
        {weaveSlugs.map((slug) => {
          const c = getCollection(slug);
          const items = inCollection(slug);
          const photo = items[0]?.images[0];
          if (!c) return null;
          return (
            <Link key={slug} to={`/shop/${slug}`} className="weave-chip">
              <span className="weave-chip-img">
                {photo && <img src={photo.card || photo.large} alt="" loading="lazy" />}
                <span className="weave-chip-count">{items.length} {items.length === 1 ? "piece" : "pieces"}</span>
              </span>
              <span className="weave-chip-name">{c.short || c.title}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function CategoryTiles() {
  return (
    <section className="tiles">
      <div className="tiles-head">
        <p className="ghost-word" aria-hidden="true">
          Find Your Rhythm
        </p>
        <h2>
          <span className="serif">Crafted</span> for every part of your day.
        </h2>
      </div>
      <div className="tiles-grid">
        {categoryTiles.map((t) => {
          // The photo is the main photo of the first product in that section, so
          // reordering Work / Weekend / Festive in the admin changes it.
          const first = inCollection(t.to.replace("/shop/", ""))[0];
          const photo = first?.images[0];
          return (
          <Link key={t.title} to={t.to} className="tile">
            <img src={photo ? photo.large || photo.card : t.image} alt={first ? first.name : t.alt} loading="lazy" />
            <div className="tile-copy">
              <h3>{t.title}</h3>
              <p>{t.text}</p>
              <span className="pill-btn light">
                {t.cta} <ArrowRight />
              </span>
            </div>
          </Link>
          );
        })}
      </div>
    </section>
  );
}

function Voices() {
  const [i, setI] = useState(0);
  const t = testimonials[i];
  const featured = products.find((p) => p.slug === "shadow-weave-mens-ikat-shirt") || products[0];
  return (
    <section className="voices">
      <div className="voices-copy">
        <h2 className="display">
          Voices we
          <br />
          carry <span className="serif accent">with us</span>
        </h2>
        <blockquote key={i}>
          <p>“{t.quote}”</p>
          <footer>
            <cite>{t.name}</cite>
            <span>{t.place}</span>
          </footer>
        </blockquote>
        <div className="voices-nav">
          {testimonials.map((x, k) => (
            <button key={x.name} type="button" className={k === i ? "is-on" : ""} aria-label={`Show review by ${x.name}`} onClick={() => setI(k)} />
          ))}
        </div>
      </div>
      <div className="voices-media">
        <img src={aboutImages.hero} alt="Woven Whale handwoven shirt worn outdoors" loading="lazy" />
        <Link to={`/product/${featured.slug}`} className="voices-product">
          <img src={featured.images[0]?.card} alt="" />
          <span>
            <strong>{featured.name}</strong>
            <em>₹{featured.price.toLocaleString("en-IN")}</em>
          </span>
        </Link>
      </div>
    </section>
  );
}

function StoryBanner() {
  return (
    <section className="story">
      <img src={aboutImages.wide} alt="Woven Whale handloom shirts" loading="lazy" />
      <div className="story-copy">
        <p className="eyebrow light">{about.eyebrow}</p>
        <h2>
          {about.title[0]}
          <br />
          <span className="serif">{about.title[1]}</span>
        </h2>
        <Link to="/about" className="white-btn">
          About Woven Whale
        </Link>
      </div>
    </section>
  );
}

// Colours offered in "Shop by colour" on the home page, in this order. Every
// colour in src/data/colours.js still has its own page.
function ShopByColour() {
  const shownColours = homeColours.map((s) => colourFamilies.find((c) => c.slug === s)).filter(Boolean);
  const [pick, setTab] = useState(null);
  const tab = shownColours.find((c) => c.slug === pick?.slug) || shownColours[0];
  if (!tab) return null;
  const items = inCollection(`colour-${tab.slug}`).slice(0, 6);
  return (
    <section className="weave">
      <p className="ghost-word big" aria-hidden="true">
        Shop by colour
      </p>
      <div className="weave-grid">
        <div className="weave-copy">
          <div className="swatches" role="tablist" aria-label="Colours">
            {shownColours.map((c) => (
              <button
                key={c.slug}
                type="button"
                role="tab"
                aria-selected={c.slug === tab.slug}
                className={c.slug === tab.slug ? "is-on" : ""}
                style={{ "--sw": c.swatch }}
                onClick={() => setTab(c)}
                title={c.name}
              >
                <span className="sr-only">{c.name}</span>
              </button>
            ))}
          </div>
          <div className="weave-text">
          <span className="weave-bar" style={{ background: tab.swatch }} />
          <h2>{tab.name}</h2>
          <Link to={`/shop/colour-${tab.slug}`} className="pill-btn">
            Shop {tab.name} <ArrowRight />
          </Link>
          </div>
        </div>
        <div className="weave-cards">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const row = [...marquee, ...marquee];
  return (
    <div className="marquee" aria-label={marquee.join(", ")}>
      <div className="marquee-track" aria-hidden="true">
        {[0, 1].map((k) => (
          <span key={k}>
            {row.map((m, j) => (
              <React.Fragment key={j}>
                {m}
                <Sparkle />
              </React.Fragment>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

function Lookbook() {
  // Lifestyle photography from the site, laid out as a mosaic.
  const picks = ["mrittika-handwoven-cotton-shirt", "charcoal-slub-cotton-shirt", "vana-jamdani-shirt", "black-single-ikat-shirt", "merlot-jacquard-cotton-shirt", "dhaara-handwoven-cotton-shirt", "swara-handwoven-cotton-shirt", "sky-blue-single-ikat-shirt", "rosewood-ikat-shirt"];
  const life = picks
    .map((s) => products.find((p) => p.slug === s))
    .filter(Boolean)
    .map((p) => {
      const im = p.images[1] || p.images[0];
      return { src: im.card, large: im.large, alt: im.alt || p.name, to: `/product/${p.slug}` };
    });
  // Enlarged tiles get the full-size photo so they stay sharp.
  const grow = (t, cls) => t && { ...t, src: t.large, cls };
  // Jumbled 6×3 collage. `area` is row-start / col-start / row-end / col-end on desktop;
  // smaller screens drop the fixed placement and pack tiles in order.
  const tiles = [
    { video: "video1", alt: "Woven Whale shirts: the details and the fit", to: "/shop/new-arrivals", cls: "big", area: "1 / 1 / 3 / 3" },
    { ...life[0], area: "1 / 3 / 2 / 4" },
    { ...grow(life[3], "tall"), area: "1 / 4 / 3 / 5" },
    { ...life[2], area: "1 / 5 / 2 / 6" },
    { src: aboutImages.lookbook[1], alt: "Shadow Weave ikat shirt detail", to: "/product/shadow-weave-mens-ikat-shirt", area: "1 / 6 / 2 / 7" },
    { video: "zari", alt: "Zari shirts for Indian weddings", to: "/shop/zari", cls: "tall", area: "2 / 3 / 4 / 4" },
    { ...grow(life[7], "big"), area: "2 / 5 / 4 / 7" },
    { ...life[4], area: "3 / 1 / 4 / 2" },
    { ...life[8], area: "3 / 2 / 4 / 3" },
    { ...life[6], area: "3 / 4 / 4 / 5" },
  ].filter(Boolean);
  return (
    <section className="lookbook">
      <div className="center-head">
        <h2>
          This season, <span className="serif accent">dress like it matters.</span>
        </h2>
        <p>
          Wear it your way. Tag{" "}
          <a href={contact.instagram} target="_blank" rel="noreferrer">
            <strong>{contact.instagramHandle}</strong>
          </a>{" "}
          to get featured here.
        </p>
      </div>
      <div className="mosaic">
        {tiles.map((t, k) =>
          t.motif ? (
            <div key={k} className={`motif motif-${t.motif}`} aria-hidden="true">
              <IkatMotif />
            </div>
          ) : (
            <Link key={k} to={t.to} className={`mosaic-item ${t.cls || ""}`} style={{ "--area": t.area }}>
              {t.video ? <LookbookVideo name={t.video} label={t.alt} /> : <img src={t.src} alt={t.alt} decoding="async" />}
            </Link>
          ),
        )}
      </div>
    </section>
  );
}

// Muted looping clip from public/videos/<name>.mp4 (poster: <name>.jpg).
// Plays only while on screen, and stays on the poster for reduced-motion users.
function LookbookVideo({ name, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <video ref={ref} src={`videos/${name}.mp4`} poster={`videos/${name}.jpg`} muted loop playsInline preload="none" aria-label={label} />
      <span className="video-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </>
  );
}

function IkatMotif() {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M60 8 92 60 60 112 28 60Z" />
      <path d="M60 28 78 60 60 92 42 60Z" />
      <path d="M60 46 68 60 60 74 52 60Z" />
      <path d="M8 60h20M92 60h20M60 8V0M60 112v8" strokeDasharray="3 5" />
    </svg>
  );
}

function OfferBanner() {
  return (
    <section className="offer">
      <div>
        <p className="offer-big">
          Up to 20% <span>OFF</span>
        </p>
        <p className="offer-sub">Buy More, Save More</p>
        <Link to="/shop/all" className="ghost-btn">
          Shop now <ArrowRight />
        </Link>
      </div>
      <ul>
        {about.closing.perks.map((p) => (
          <li key={p}>
            <Sparkle /> {p}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Gram() {
  if (gram.hidden) return null;
  const shots = gram.photos.length ? gram.photos : defaultGramPhotos();
  return (
    <section className="gram">
      <div>
        <h2>{gram.title}</h2>
        {gram.text && <p>{gram.text}</p>}
        {gram.button && (
          <a href={gram.link || contact.instagram} target="_blank" rel="noreferrer" className="pill-btn">
            {gram.button}
          </a>
        )}
      </div>
      <div className="polaroids" aria-hidden="true">
        {shots.map((s, k) => (
          <img key={k} src={s} alt="" style={{ "--r": `${[-6, 4, -3, 6, -5, 3][k % 6]}deg` }} />
        ))}
      </div>
    </section>
  );
}

function Promises() {
  return (
    <section className="promises">
      {promises.map((p) => (
        <div key={p.title}>
          <h3>{p.title}</h3>
          <p>{p.text}</p>
        </div>
      ))}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <WeaveStrip />
      <ProductRail
        title={
          <>
            <span className="serif accent">Fresh</span>{" "}
            <br />
            Off the Loom
          </>
        }
        text="New In This Week. Fresh handwoven shirts, straight off the loom and ready to wear."
        to="/shop/new-arrivals"
        items={inCollection("new-arrivals").slice(0, 12)}
      />
      <CategoryTiles />
      <ProductRail
        title={
          <>
            Most{" "}
            <br />
            <span className="serif accent">Loved</span>{" "}
            <br />
            Designs
          </>
        }
        text="Our most-loved handwoven pieces — picked by our customers."
        to="/shop/best-sellers"
        items={inCollection("best-sellers")}
      />
      {homeSections.voices && <Voices />}
      <StoryBanner />
      <ShopByColour />
      <Marquee />
      <Lookbook />
      <OfferBanner />
      {homeSections.promises && <Promises />}
      <Gram />
    </>
  );
}
