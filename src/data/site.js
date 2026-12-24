// Copy and imagery taken from wovenwhale.com. Product data lives in products.json
// (regenerate with `python3 scripts/import-wovenwhale.py`).

const UP = "https://wovenwhale.com/wp-content/uploads";

export const logo = "logo.webp";
export const favicon = "favicon.webp";

// The thin bar above the header. Editable in the admin (Top Bar).
// icon: "sparkle" | "star" | "heart" | "flower" | "image" (uses iconImage) | "none"
export const announcement = {
  hidden: false,
  strong: "Buy More, Save More: up to 20% OFF",
  rest: "Free Shipping above ₹999",
  icon: "sparkle",
  iconImage: "",
  iconCount: 5,
  iconColor: "#d8a23a",
  background: "#ffffff",
  color: "#17202b",
};

// Home page hero. Slides with `hidden: true` are skipped; delete that line to show
// a slide again. With two or more visible slides the hero rotates automatically.
export const heroSlides = [
  {
    hidden: true,
    eyebrow: "New In",
    title: "Akriti Shirt",
    text: "Now in Blue — also available in Pink.",
    cta: "Shop Akriti",
    to: "/product/akriti-handwoven-cotton-shirt",
    image: `${UP}/2026/12/Two-Friends-in-Tropical-Editorial-Light.png`,
    alt: "Two men wearing Woven Whale Akriti handwoven cotton shirts in pink and blue",
    tone: "#e9dccb",
  },
  {
    hidden: true,
    eyebrow: "The Wedding Edit",
    title: "The Wedding Edit.",
    text: "Handloom shirts & kurtas finished with gold zari, for the celebrations ahead.",
    cta: "Shop the Edit",
    to: "/shop/zari",
    image: `${UP}/2026/11/banner-1-zari-clean.jpg`,
    alt: "Man in a green zari handloom kurta and white dhoti",
    tone: "#dcd6c2",
  },
  {
    eyebrow: "Fresh off the loom",
    title: "New In This Week.",
    text: "Fresh handwoven shirts, straight off the loom and ready to wear.",
    cta: "Shop New Arrivals",
    to: "/shop/new-arrivals",
    image: `${UP}/2026/11/banner-3-newarrivals-clean.jpg`,
    alt: "Woven Whale new arrival handwoven shirts",
    tone: "#d9dfe3",
  },
  {
    hidden: true,
    eyebrow: "Handloom Ikat",
    title: "Three Weaves, One Story.",
    text: "Aakasha, Shadow Weave & Kataka — handloom ikat, woven thread by thread.",
    cta: "Shop Ikat",
    to: "/shop/ikat",
    image: `${UP}/2026/11/banner-2-ikat-clean.jpg`,
    alt: "Woven Whale handloom ikat shirts",
    tone: "#e4d7cf",
  },
  {
    hidden: true,
    eyebrow: "Premium Essentials | Formal edit",
    title: "For casual outings and rich celebrations alike.",
    text: "Everyday handmade-fabric staples — easy, breathable pieces you’ll reach for again and again.",
    cta: "Shop Essentials",
    to: "/shop/essentials",
    image: `${UP}/2026/10/slate-blue-motif-cotton-shirt-07.jpg`,
    alt: "Slate blue motif handwoven cotton shirt",
    tone: "#d5dce4",
  },
];

// Collections shown in the nav, the shop filters and the "Shop by weave" tabs.
// `match` decides membership from the product's categories and name;
// `curated` uses the product order from the matching wovenwhale.com page.
export const collections = [
  // `everything` pages list every product; `chips` are the collections shown as photo
  // cards above the grid. A card uses the collection's `tagline` and the first photo
  // of its first product.
  {
    slug: "all",
    title: "Shop All",
    short: "Shop All",
    tagline: "Everything we weave",
    intro: "Every handwoven shirt, kurta and linen piece we make: ikat, jamdani, kalamkari and zari, woven thread by thread by artisans across India.",
    everything: true,
  },
  { slug: "weaves", title: "Shop All Weaves", short: "Shop All", tagline: "Woven by hand", intro: "Pick a weave, or browse every piece below.", everything: true, chips: ["ikat", "jamdani", "kalamkari", "zari", "printed"] },
  {
    slug: "new-arrivals",
    title: "New Arrivals",
    intro: "Fresh handwoven shirts, straight off the loom and ready to wear.",
    curated: "new-arrivals",
  },
  {
    slug: "best-sellers",
    title: "Best Sellers",
    intro: "Our most-loved handwoven pieces — picked by our customers.",
    curated: "best-sellers",
  },
  {
    slug: "essentials",
    title: "Essentials",
    intro: "Everyday handmade-fabric staples — easy, breathable pieces you’ll reach for again and again.",
    curated: "essentials",
  },
  // Occasion pages, linked from the "Crafted for every part of your day" tiles on the home page.
  {
    slug: "work",
    title: "Work",
    tagline: "For the workday",
    intro: "Handwoven cotton and linen in calm colours and fine stripes, breathing through long days at the desk.",
    products: [
      "charcoal-slub-cotton-shirt",
      "ash-grey-handwoven-cotton-shirt",
      "mocha-handwoven-cotton-shirt",
      "neelima-handwoven-cotton-stripe-shirt",
      "mauve-stripe-handwoven-shirt",
      "swara-handwoven-cotton-shirt",
      "dhaara-handwoven-cotton-shirt",
      "olive-slub-cotton-shirt",
      "sky-jamdani-handwoven-shirt",
      "slate-jamdani-handwoven-shirt",
      "sand-butta-handwoven-shirt",
      "sandstone-handwoven-cotton-shirt",
      "ivory-jacquard-handwoven-shirt",
      "ivory-dash-ikat-shirt",
      "ikat-kataka-classic-shirt",
      "sky-blue-linen-shirt",
      "white-linen-blend-mandarin-collar-shirt",
      "mrittika-handwoven-cotton-shirt",
      "blush-horizon-handwoven-shirt",
      "akriti-handwoven-cotton-shirt",
      "natural-ivory-linen-trousers",
    ],
  },
  {
    slug: "weekend",
    title: "Weekend",
    tagline: "For cafés, lunches and dates",
    intro: "Bold ikats, hand-drawn kalamkari and easy prints for slow mornings, long lunches and nights out.",
    products: [
      "cocoa-single-ikat-shirt",
      "sky-blue-single-ikat-shirt",
      "black-single-ikat-shirt",
      "shadow-weave-mens-ikat-shirt",
      "rosewood-ikat-shirt",
      "stone-grey-ikat-handwoven-shirt",
      "kamalika-handwoven-cotton-shirt",
      "chitrika-warli-print-shirt",
      "classic-paisley",
      "midnight-blue-kalamkari-printed-shirt",
      "ivory-blue-kalamkari-shirt",
      "red-kalamkari-shirt-men",
      "grey-kalamkari-shirt-men",
      "box-kalamkari-shirt-men",
      "flora-blue",
      "ebony-black",
      "abstract-blue",
      "pattachitra-red",
      "maroon-linen-mandarin-collar-shirt",
      "green-linen-blend-mandarin-collar-shirt",
      "crimson-suvidha-south-cotton-shirt",
      "merlot-jacquard-cotton-shirt",
      "nakshatra-jamdani-shirt",
      "vana-jamdani-shirt",
      "ruby-jamdani-handwoven-shirt",
      "sage-green-handwoven-jamdani-shirt",
      "shulah",
    ],
  },
  {
    slug: "festive",
    title: "Festive",
    tagline: "For every celebration",
    intro: "Kurtas, short kurtas and zari for weddings, pujas and every celebration on the calendar.",
    products: [
      "sage-mirror-embroidered-kurta",
      "peach-noor-mirror-work-kurta",
      "brown-zari-stripe-kurta",
      "azure-kantha-thread-short-kurta",
      "white-kantha-thread-short-kurta",
      "grey-canvas-printed-kurta",
      "slate-blue-zari-butta-shirt",
    ],
  },
  {
    slug: "premium-edit",
    title: "The Premium Edit",
    intro: "Premium ikat shirts and linen styles that blend traditional craftsmanship with clean modern silhouettes.",
    curated: "premium-edit",
  },
  {
    slug: "ikat",
    tagline: "Woven thread by thread",
    title: "Ikat Shirts",
    short: "Ikat",
    intro: "Aakasha, Shadow Weave & Kataka — handloom ikat, woven thread by thread.",
    match: { cats: ["ikat"], name: /ikat/i },
  },
  {
    slug: "jamdani",
    tagline: "Motifs woven by hand",
    title: "Jamdani Shirts",
    short: "Jamdani",
    intro: "Authentic Jamdani motifs woven into 100% handwoven cotton — breathable comfort and timeless craftsmanship.",
    match: { cats: ["jamdani"], name: /jamdani/i },
  },
  {
    slug: "kalamkari",
    tagline: "Stories drawn by hand",
    title: "Kalamkari Shirts",
    short: "Kalamkari",
    intro: "Kalamkari shirts in natural dyes on premium cotton — a relaxed fit and breathable fabric for casual outings.",
    match: { cats: ["kalamkari"], name: /kalamkari/i },
  },
  {
    slug: "zari",
    tagline: "Touched with gold",
    title: "Zari Shirts and Kurtas",
    short: "Zari",
    intro: "Handloom shirts & kurtas finished with gold zari, for the celebrations ahead.",
    match: { cats: ["zari-shirts"], name: /zari/i },
  },
  {
    slug: "shirts",
    tagline: "For every day, every weave",
    title: "Shirts",
    short: "Shirts",
    intro: "Every shirt we make, from handwoven ikat and jamdani to linen and printed cotton.",
    exclude: ["kurtas", "linen-pants"],
  },
  {
    slug: "kurtas",
    tagline: "For festive evenings",
    title: "Kurtas",
    short: "Kurtas",
    intro: "Designed to stand out at weddings and festive occasions, our kurtas combine timeless embroidery with contemporary style.",
    match: { cats: ["kurtas", "kurthas", "ethnic-wear"], name: /kurta/i },
  },
  {
    slug: "linen-shirts",
    tagline: "For warm, easy days",
    title: "Linen Shirts",
    short: "Linen Shirts",
    intro: "Stylish linen shirts for men: summer essentials.",
    match: { cats: ["linen-shirts", "linen-shirts-shirts-men"], name: /linen.*shirt/i },
  },
  {
    slug: "linen-pants",
    tagline: "For unhurried comfort",
    title: "Linen Pants",
    short: "Linen Pants",
    intro:
      "Discover Woven Whale linen trousers for men — easy, relaxed styles in versatile natural and earthy shades. Designed for everyday comfort, these full-length trousers pair well with linen shirts, cotton shirts and casual layers.",
    match: { cats: ["linen-pants", "trousers"], name: /trousers/i },
  },
  {
    slug: "printed",
    tagline: "Artisan prints, everyday ease",
    title: "Printed Shirts",
    short: "Printed",
    intro: "Artisan-inspired Jaipuri prints on breathable cotton, for casual, festive and evening wear.",
    match: { cats: ["printed-shirt"] },
  },
  {
    slug: "south-cotton",
    title: "South Cotton Shirts",
    short: "South Cotton",
    curated: "south-cotton-shirts",
  },
  {
    slug: "clearance",
    title: "Clearance",
    match: { cats: ["sale"] },
  },
];

// Desktop "Shop All" photo menu. false = Shop All is a plain link to the Shop All
// page and no menu opens; set back to true to bring the menu back.
export const showShopMenu = false;

export const navLinks = [
  { label: "New Arrivals", to: "/shop/new-arrivals" },
  { label: "Best Sellers", to: "/shop/best-sellers" },
  { label: "Festive Special", to: "/shop/zari", accent: "rust" },
  { label: "Essentials", to: "/shop/essentials", accent: "indigo" },
];

export const shopMenu = [
  {
    heading: "Categories",
    links: ["all", "shirts", "kurtas", "linen-shirts", "linen-pants"],
  },
  {
    heading: "Weaves",
    links: ["weaves", "ikat", "jamdani", "kalamkari", "zari", "printed"],
  },
];

// Colours shown, in order, in the home page "Shop by colour" section (slugs from
// src/data/colours.js). Editable in the admin. An empty list hides the section.
export const homeColours = ["black", "blue", "grey", "red", "ivory"];

export const categoryTiles = [
  {
    title: "Work",
    text: "Handwoven cotton that breathes through long days at the desk.",
    cta: "Workday Shirts",
    to: "/shop/work",
    image: "tiles/work.jpg",
    alt: "Man in a sky blue Skyloom handwoven jamdani shirt",
  },
  {
    title: "Weekend",
    text: "Bold ikats and easy prints for cafés, long lunches and dates.",
    cta: "Weekend Edit",
    to: "/shop/weekend",
    image: "tiles/weekend.jpg",
    alt: "Man in a cocoa single ikat shirt holding a coffee",
  },
  {
    title: "Festive",
    text: "Kurtas, short kurtas and zari for every celebration on the calendar.",
    cta: "Festive Wear",
    to: "/shop/festive",
    image: "tiles/festive-wide.jpg",
    alt: "Man in a sage mirror-embroidered kurta in front of a carved wooden door",
  },
];

export const promises = [
  {
    title: "Made for Celebrations",
    text: "Designed to stand out at weddings and festive occasions, our kurtas combine timeless embroidery with contemporary style.",
  },
  {
    title: "Amazing customer service",
    text: "Get in touch with us on our Instagram profile woven_whale and if you have any queries, WhatsApp your query to our number 8977717201.",
  },
  {
    title: "Handcrafted With Heritage",
    text: "Each piece is thoughtfully designed and crafted by skilled artisans, blending tradition with modern silhouettes for today’s celebrations.",
  },
];

export const marquee = [
  "Free shipping above ₹999",
  "Easy exchange within 3 days of delivery",
  "Authenticity guaranteed",
  "Buy More, Save More: up to 20% OFF",
  "Handcrafted With Heritage",
];

// Home page sections that can be switched off from the admin (Overview page).
export const homeSections = {
  voices: false, // "Voices we carry with us": customer quotes
  promises: false, // the three cards: Made for Celebrations, customer service, heritage
};

export const testimonials = [
  {
    quote:
      "I was looking for something different from regular fast-fashion shirts, and WovenWhale exceeded expectations. The fabric feels premium, the fit is comfortable, and the craftsmanship is visible in every detail.",
    name: "Sai Kumar",
    place: "Andhra Pradesh",
  },
  {
    quote:
      "The moment I wore my first WovenWhale shirt, people started asking where it was from. It feels unique without being loud, and the quality is genuinely impressive.",
    name: "Karthik",
    place: "Hyderabad",
  },
];

export const aboutImages = {
  hero: `${UP}/2026/05/DSC6192-1366x2048.jpeg`,
  wide: `${UP}/2025/03/DSC8615-Large-1200x800.jpeg`,
  a: `${UP}/2026/05/DSC6362-534x800.jpeg`,
  b: `${UP}/2026/05/IMG_1402-Large-600x800.jpeg`,
  c: `${UP}/2026/05/DSC6302-534x800.jpeg`,
  ikatCampaign: `${UP}/2026/10/woven-whale-single-ikat-collection-meta-static-v1-e1795005896935.jpg`,
  lookbook: [
    `${UP}/2026/05/DSC6205-1-450x563.jpeg`,
    `${UP}/2026/05/DSC6191-450x563.jpeg`,
    `${UP}/2026/05/DSC6284-450x563.jpeg`,
    `${UP}/2026/05/DSC6300-450x563.jpeg`,
  ],
};

export const about = {
  eyebrow: "Est. 2019 · Handwoven with Heart",
  title: ["Where every thread", "holds a memory."],
  lead: "At WovenWhale, we believe clothing should tell a story.",
  body: [
    "In a world of mass-produced fashion, we set out to create something different—something rooted in craftsmanship, culture, and conscious living.",
    "WovenWhale was born from a simple idea: to bring India’s rich textile heritage into everyday wardrobes through thoughtfully designed shirts that feel timeless, comfortable, and unique.",
    "Every fabric we choose carries a legacy. From intricate Ikat weaves to handcrafted Jamdani and traditional Kalamkari-inspired patterns, our collections celebrate the artistry of skilled Indian artisans while adapting these age-old crafts for the modern lifestyle.",
  ],
  stats: [
    { value: "12K+", label: "Pieces woven" },
    { value: "38", label: "Artisan families" },
    { value: "6", label: "Years of craft" },
    { value: "4.9★", label: "Avg. rating" },
  ],
  philosophy: {
    title: "Our Philosophy",
    lines: ["We don’t chase trends.", "We create pieces that can be worn repeatedly, styled effortlessly, and appreciated for years."],
    focus: [
      "Authentic Indian textiles",
      "Comfortable everyday wear",
      "Thoughtful craftsmanship",
      "Small-batch production",
      "Timeless designs over fast fashion",
    ],
  },
  belief: {
    eyebrow: "What we believe",
    quote: ["The best clothes don’t ask for attention.", "They earn it."],
    text: "At WovenWhale, we believe clothing should feel personal. Not something consumed quickly, but something lived in. We choose craftsmanship over mass production, substance over trends, and timeless design over seasonal noise. Every piece is created to be worn often, loved deeply, and remembered long after the moment it was purchased.",
  },
  pillars: [
    {
      icon: "🧵",
      title: "Authentic Textiles",
      text: "We work with fabrics that carry a story—traditional weaves, artisanal techniques, and textiles rooted in India’s rich heritage.",
    },
    {
      icon: "✨",
      title: "Timeless Design",
      text: "We don’t chase trends. Every piece is designed to remain relevant season after season, becoming a staple in your wardrobe.",
    },
    {
      icon: "🤍",
      title: "Made to Last",
      text: "Thoughtfully crafted, comfortably wearable, and built for repeated use—clothing that feels better the more you live in it.",
    },
  ],
  process: {
    eyebrow: "Behind the weave",
    title: "Every garment carries more than fabric.",
    steps: [
      {
        title: "Rooted in Tradition",
        text: "Our journey begins with India’s rich textile heritage, drawing inspiration from weaving traditions that have been preserved for generations.",
      },
      {
        title: "Designed for Today",
        text: "Traditional fabrics are reimagined into contemporary silhouettes that feel effortless, versatile, and comfortable for everyday wear.",
      },
      {
        title: "Made to Stay",
        text: "Every piece is created with longevity in mind—timeless clothing designed to be worn often, loved deeply, and kept for years.",
      },
    ],
  },
  closing: {
    eyebrow: "Begin here",
    title: "Find the piece that was made for you.",
    text: "Every product in our collection is made in small batches. When it’s gone, it’s gone. Discover what’s available today.",
    perks: ["Free shipping above ₹999", "Easy exchange within 3 days of delivery", "Authenticity guaranteed"],
  },
};

export const footerAbout =
  "WovenWhale is a handloom menswear brand reviving India's ikat, jamdani and kalamkari weaving traditions through thoughtfully designed shirts and short kurtas. Working with artisan families across India, we turn centuries-old handloom techniques into timeless, everyday clothing — handcrafted with heritage, made for modern life.";

export const contact = {
  phone: "+91 8977717201",
  whatsapp: "https://wa.me/918977717201",
  email: "wovenwhaleclothing@gmail.com",
  instagram: "https://www.instagram.com/woven_whale/",
  instagramHandle: "@woven_whale",
  facebook: "https://www.facebook.com/wovenwhaleclothing/",
  hours: ["Monday to Saturday", "10:00 AM – 6:00 PM IST"],
  responseTime: "We strive to respond to all customer queries within 24 business hours.",
  legal: [
    ["Legal Name", "JILLA NIKHIL KUMAR"],
    ["Trade Name", "WovenWhale"],
    ["GSTIN", "36BUGPJ4605K1ZJ"],
  ],
  address: ["H.NO 11-14-436/2,", "SIRI NAGAR COLONY, LB NAGAR, SAROORNAGAR,", "Hyderabad, Telangana, 500074"],
};

// "We're on the Gram" section near the bottom of the home page. Editable in the admin.
// With no photos listed, it shows photos of the first six products.
export const gram = {
  hidden: false,
  title: "We're on the Gram",
  text: "Get in touch with us on our Instagram profile woven_whale.",
  button: "Follow Us",
  link: contact.instagram,
  photos: [],
};

export const policyLinks = [
  { slug: "shipping-policy", label: "Shipping Policy" },
  { slug: "return-exchange-policy", label: "Exchange and Return Policy" },
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "terms-and-conditions", label: "Terms & Conditions" },
];

// Checkout settings: delivery charges and coupons. Edited in the admin portal
// (Coupons page). The backend must check the same rules again before taking payment.
export const checkout = {
  freeShippingFrom: 999, // orders at or above this (after coupons) ship free; 0 = always free
  shippingFee: 79, // delivery charge below that
  coupons: [
    {
      id: "c-woven10",
      code: "WOVEN10",
      active: true,
      text: "10% off on orders from ₹1,999",
      type: "percent", // percent | flat | freeship
      value: 10, // % for percent, ₹ for flat
      maxDiscount: 0, // largest ₹ off for percent coupons; 0 = no cap
      minOrder: 1999, // ₹ of eligible items needed
      minItems: 0, // pieces of eligible items needed; 0 = any
      appliesTo: "all", // all | collections | products
      collections: [], // collection slugs when appliesTo = collections
      products: [], // product slugs when appliesTo = products
      startsAt: "", // "YYYY-MM-DDTHH:mm" local time; "" = from now
      endsAt: "", // "" = never ends
      usageLimit: 0, // total uses across all shoppers; 0 = unlimited
      perCustomer: 0, // uses per shopper (checked by the backend); 0 = unlimited
      firstOrderOnly: false, // only a shopper's first order (checked by the backend)
      showAtCheckout: true, // listed as an offer on the checkout page
      used: 0, // times used so far (filled in by the backend)
    },
  ],
};

// "How it's made" panel on product pages, one per weave. A product shows the
// panel for its weave (see weaveKey in src/pages/Product.jsx); other products
// don't show it. Keep every line true for every product of that weave.
export const weaveStories = {
  ikat: {
    title: "The pattern is in the yarn",
    text: "A printed shirt starts as plain cloth, and the design is pressed on top. Ikat starts earlier. Bundles of yarn are tied and dyed by hand before they reach the loom, and the pattern appears only as the cloth is woven. The soft, feathered edges on every motif are the mark of that hand-tying.",
    check: "Turn the shirt inside out. A print sits on one side; ikat shows on both, because the colour is in every thread.",
  },
  jamdani: {
    title: "Every motif is woven in by hand",
    text: "Jamdani motifs aren’t printed or stitched on. While the cloth is on the loom, the weaver lays an extra thread through the warp by hand, one motif and one row at a time. It is slow work, and it is why no two pieces are exactly alike.",
    check: "Turn the cloth over. The motifs show on the back too, because they are part of the weave.",
  },
  kalamkari: {
    title: "Drawn from an old art",
    text: "Kalamkari takes its name from the kalam, the pen artisans have used for centuries to draw flowing motifs of vines, birds and stories onto cloth. Our Kalamkari pieces carry patterns inspired by that tradition, set on soft cotton for everyday wear.",
    check: "Look closely at the motifs: the lines curve and vary the way a hand-drawn line does.",
  },
  zari: {
    title: "The shine is woven in",
    text: "Zari is a fine metallic thread woven into the cloth on the loom, the way it has been for festive Indian wear for generations. The sheen isn’t painted or glued on, so it stays part of the fabric wash after wash.",
    check: "Turn it over: you’ll see the zari threads running through the back of the weave.",
  },
};
