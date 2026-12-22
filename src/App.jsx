import React, { useEffect, useState } from "react";

const links = [
  { label: "New arrivals", href: "https://wovenwhale.com/product-category/new-arrivals/" },
  { label: "Ikat", href: "https://wovenwhale.com/ikat-shirts/" },
  { label: "Essentials", href: "https://wovenwhale.com/essentials/" },
];

const collections = [
  {
    label: "Pattern, passed down",
    title: "The Ikat Edit",
    image:
      "https://wovenwhale.com/wp-content/uploads/2026/10/woven-whale-single-ikat-collection-meta-static-v1-e1795005896935.jpg",
    alt: "Woven Whale single ikat shirt collection",
    href: "https://wovenwhale.com/ikat-shirts/",
  },
  {
    label: "For the everyday",
    title: "Essentials",
    image:
      "https://wovenwhale.com/wp-content/uploads/2026/05/IMG_1380-Large-1-600x800.jpeg",
    alt: "Everyday Woven Whale handloom essentials",
    href: "https://wovenwhale.com/essentials/",
  },
  {
    label: "Made for moments",
    title: "Celebration",
    image: "https://wovenwhale.com/wp-content/uploads/2026/11/banner-1-zari-clean.jpg",
    alt: "Handwoven shirts with gold zari details",
    href: "https://wovenwhale.com/product-category/men/shirts-men/zari-shirts/",
  },
];

const products = [
  {
    name: "Mrittika Cotton Shirt",
    weave: "Handwoven cotton",
    image:
      "https://wovenwhale.com/wp-content/uploads/2026/10/toffee-dotted-stripe-cotton-shirt-01-450x563.jpg",
    alt: "Mrittika handwoven cotton shirt",
    badge: "New arrival",
    originalPrice: "₹1,699",
    price: "₹1,299",
    href: "https://wovenwhale.com/shop/mrittika-handwoven-cotton-shirt/",
  },
  {
    name: "Shadow Weave Ikat",
    weave: "Single ikat",
    image: "https://wovenwhale.com/wp-content/uploads/2026/05/DSC6205-1-450x563.jpeg",
    alt: "Shadow Weave men's ikat shirt",
    badge: "Bestseller",
    originalPrice: "₹1,799",
    price: "₹1,399",
    href: "https://wovenwhale.com/shop/shadow-weave-mens-ikat-shirt/",
  },
  {
    name: "Akriti Sapphire",
    weave: "Handwoven cotton",
    image:
      "https://wovenwhale.com/wp-content/uploads/2026/10/slate-blue-motif-cotton-shirt-01-450x563.jpg",
    alt: "Akriti sapphire handwoven cotton shirt",
    badge: "New colour",
    originalPrice: "₹1,699",
    price: "₹1,299",
    href: "https://wovenwhale.com/shop/akriti-handwoven-cotton-shirt/",
  },
  {
    name: "Aroha Single Ikat",
    weave: "Single ikat",
    image:
      "https://wovenwhale.com/wp-content/uploads/2026/09/cocoa-single-ikat-shirt-02-450x563.jpg",
    alt: "Cocoa brown handwoven single ikat shirt",
    badge: "Handwoven",
    originalPrice: "₹1,449",
    price: "₹1,199",
    href: "https://wovenwhale.com/shop/cocoa-single-ikat-shirt/",
  },
];

const values = [
  {
    title: "Made with intention",
    description: "Thoughtful designs and enduring cotton, chosen to be part of your everyday.",
  },
  {
    title: "Rooted in craft",
    description: "Handloom traditions and distinctive weaves, carried forward by skilled makers.",
  },
  {
    title: "Here when you need us",
    description: "Questions about a piece? Visit Woven Whale and reach out to the team.",
  },
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function SectionHeading({ eyebrow, title, href, linkLabel, id }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      <a className="text-link" href={href}>
        {linkLabel} <Arrow />
      </a>
    </div>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <>
      <div className="announcement">Complimentary shipping on orders over ₹1,999</div>
      <header className="site-header">
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <nav
          className={`nav-links${menuOpen ? " is-open" : ""}`}
          id="primary-nav"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <a key={link.label} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
        <a className="brand" href="https://wovenwhale.com/" aria-label="Woven Whale home">
          <span className="brand-mark" aria-hidden="true" />
          Woven Whale
        </a>
        <div className="header-actions">
          <a className="search-link" href="https://wovenwhale.com/?s=shirt&post_type=product">
            Search
          </a>
          <a href="https://wovenwhale.com/cart/">
            Bag <Arrow />
          </a>
        </div>
      </header>
    </>
  );
}

function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero-image"
          src="https://wovenwhale.com/wp-content/uploads/2026/12/Two-Friends-in-Tropical-Editorial-Light.png"
          alt="Friends wearing Woven Whale handwoven shirts in a sunlit tropical setting"
          fetchPriority="high"
        />
        <div className="hero-copy">
          <p className="eyebrow">Woven by hand · Made to be lived in</p>
          <h1 id="hero-title">
            A little more
            <br />
            meaning in
            <br />
            what you wear.
          </h1>
          <p>
            Discover handwoven cotton, considered details and easy silhouettes made for wherever the
            day takes you.
          </p>
          <a className="button" href="https://wovenwhale.com/product-category/men/">
            Explore the collection <Arrow />
          </a>
        </div>
        <span className="hero-note">Crafted slowly in India</span>
      </section>
      <div className="intro-strip">
        <span>Natural cotton · Artisanal weaves · Everyday ease</span>
        <span>Made slowly. Worn often.</span>
      </div>
    </>
  );
}

function CollectionGrid() {
  return (
    <section className="section" aria-labelledby="collections-title">
      <SectionHeading
        eyebrow="Find your weave"
        title="A world in every thread."
        id="collections-title"
        href="https://wovenwhale.com/product-category/men/"
        linkLabel="Shop all pieces"
      />
      <div className="collections">
        {collections.map((collection) => (
          <a className="collection-card" href={collection.href} key={collection.title}>
            <img src={collection.image} alt={collection.alt} loading="lazy" />
            <div className="collection-copy">
              <span>{collection.label}</span>
              <h3>{collection.title}</h3>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function ProductGrid() {
  return (
    <section className="section products-section" aria-labelledby="products-title">
      <SectionHeading
        eyebrow="Fresh from the loom"
        title="Good things, just in."
        id="products-title"
        href="https://wovenwhale.com/product-category/new-arrivals/"
        linkLabel="See everything"
      />
      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product.name}>
            <a className="product-image" href={product.href}>
              <img src={product.image} alt={product.alt} loading="lazy" />
              <span className="tag">{product.badge}</span>
            </a>
            <div className="product-info">
              <a className="product-name" href={product.href}>
                {product.name}
              </a>
              <div className="product-meta">
                <span>{product.weave}</span>
                <span className="price">
                  <del>{product.originalPrice}</del> {product.price}
                </span>
              </div>
              <a className="product-cta" href={product.href}>
                Discover the details <Arrow />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Story() {
  return (
    <section className="story" aria-labelledby="story-title">
      <div className="story-image">
        <img
          src="https://wovenwhale.com/wp-content/uploads/2026/11/banner-3-newarrivals-clean.jpg"
          alt="Woven Whale new handwoven arrivals"
          loading="lazy"
        />
      </div>
      <div className="story-copy">
        <p className="eyebrow">Good cloth has a story</p>
        <h2 id="story-title">The beauty is in the making.</h2>
        <p>
          From the first thread to the final stitch, our pieces celebrate the hands, heritage and
          imagination behind Indian handloom. Familiar craft, made for the way we live now.
        </p>
        <a className="button" href="https://wovenwhale.com/men/">
          Meet your new favourite <Arrow />
        </a>
      </div>
    </section>
  );
}

function Values() {
  return (
    <section className="values" aria-label="What makes Woven Whale">
      {values.map((value) => (
        <div className="value" key={value.title}>
          <h3>{value.title}</h3>
          <p>{value.description}</p>
        </div>
      ))}
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-intro">
        <a className="footer-brand" href="https://wovenwhale.com/">
          Woven Whale
        </a>
        <p>Handwoven stories for the everyday. Made slowly, worn often.</p>
      </div>
      <div>
        <h3>Explore</h3>
        <div className="footer-links">
          {links.map((link) => (
            <a href={link.href} key={link.label}>
              {link.label}
            </a>
          ))}
        </div>
      </div>
      <div>
        <h3>Come say hello</h3>
        <div className="footer-links">
          <a href="https://wovenwhale.com/contact/">Contact us</a>
          <a href="https://www.instagram.com/woven_whale/">Instagram</a>
          <a href="https://wovenwhale.com/">wovenwhale.com</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Woven Whale</span>
        <span>Handcrafted in India</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content">
        <Hero />
        <CollectionGrid />
        <ProductGrid />
        <Story />
        <Values />
      </main>
      <Footer />
    </>
  );
}
