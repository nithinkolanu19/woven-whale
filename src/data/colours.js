// Colour families for "Shop by colour". Each product is listed under the
// dominant colour of the garment itself, checked against its product photo
// (the `colour` field in products.json is mostly empty or wrong).
// `swatch` is the dot shown on the homepage; keep it close to the real shirts.
export const colourFamilies = [
  {
    slug: "black",
    name: "Black",
    swatch: "#1f1f22",
    intro: "Deep black handwoven and printed shirts — jamdani, ikat and Jaipuri prints for evenings out.",
    products: ["nakshatra-jamdani-shirt", "black-single-ikat-shirt", "shulah", "shadow-weave-mens-ikat-shirt", "classic-paisley", "ebony-black"],
  },
  {
    slug: "grey",
    name: "Grey",
    swatch: "#7d8085",
    intro: "Charcoal, slate and ash — quiet greys in handwoven cotton that go with everything.",
    products: ["charcoal-slub-cotton-shirt", "stone-grey-ikat-handwoven-shirt", "dhaara-handwoven-cotton-shirt", "ash-grey-handwoven-cotton-shirt", "slate-jamdani-handwoven-shirt", "grey-canvas-printed-kurta"],
  },
  {
    slug: "brown",
    name: "Brown",
    swatch: "#6b4632",
    intro: "Earthy browns, from cocoa ikat to mocha handwoven cotton and a festive zari kurta.",
    products: ["mrittika-handwoven-cotton-shirt", "cocoa-single-ikat-shirt", "mocha-handwoven-cotton-shirt", "brown-zari-stripe-kurta"],
  },
  {
    slug: "green",
    name: "Green",
    swatch: "#4f6b58",
    intro: "Forest, olive and sage — greens in handwoven jamdani, slub cotton and mirror-work kurtas.",
    products: ["vana-jamdani-shirt", "olive-slub-cotton-shirt", "sage-green-handwoven-jamdani-shirt", "sage-mirror-embroidered-kurta"],
  },
  {
    slug: "blue",
    name: "Blue",
    swatch: "#2e4a7a",
    intro: "Sapphire, slate and indigo blues — ikat, zari butta and hand-block kalamkari prints.",
    products: ["sky-blue-single-ikat-shirt", "akriti-handwoven-cotton-shirt", "slate-blue-zari-butta-shirt", "midnight-blue-kalamkari-printed-shirt", "flora-blue", "abstract-blue"],
  },
  {
    slug: "sky-blue",
    name: "Sky Blue",
    swatch: "#9fbedf",
    intro: "Powder, sky and mint blues — light, breathable shirts and kurtas for warm days.",
    products: ["sky-jamdani-handwoven-shirt", "sky-blue-linen-shirt", "neelima-handwoven-cotton-stripe-shirt", "azure-kantha-thread-short-kurta", "green-linen-blend-mandarin-collar-shirt"],
  },
  {
    slug: "red",
    name: "Red",
    swatch: "#9b2533",
    intro: "Crimson, ruby, merlot and maroon — rich reds for festive days and evenings.",
    products: ["crimson-suvidha-south-cotton-shirt", "ruby-jamdani-handwoven-shirt", "merlot-jacquard-cotton-shirt", "maroon-linen-mandarin-collar-shirt", "ikat-kataka-classic-shirt", "red-kalamkari-shirt-men", "pattachitra-red"],
  },
  {
    slug: "pink",
    name: "Pink",
    swatch: "#d48a98",
    intro: "Flamingo, rosewood, blush and mauve — soft pinks in handwoven cotton stripes and ikat.",
    products: ["kamalika-handwoven-cotton-shirt", "rosewood-ikat-shirt", "blush-horizon-handwoven-shirt", "mauve-stripe-handwoven-shirt"],
  },
  {
    slug: "beige",
    name: "Beige",
    swatch: "#d9c4a0",
    intro: "Sand, oat and peach neutrals — easy handwoven shirts and kurtas in warm natural tones.",
    products: ["swara-handwoven-cotton-shirt", "sand-butta-handwoven-shirt", "sandstone-handwoven-cotton-shirt", "box-kalamkari-shirt-men", "peach-noor-mirror-work-kurta"],
  },
  {
    slug: "ivory",
    name: "Ivory & White",
    swatch: "#f1ebdd",
    intro: "Ivory and white — crisp jacquard, ikat, linen and kantha pieces, plain or printed.",
    products: ["ivory-jacquard-handwoven-shirt", "ivory-dash-ikat-shirt", "white-linen-blend-mandarin-collar-shirt", "white-kantha-thread-short-kurta", "chitrika-warli-print-shirt", "ivory-blue-kalamkari-shirt", "grey-kalamkari-shirt-men"],
  },
];

// Each family also works as a shop page at /shop/colour-<slug>.
export const colourCollections = colourFamilies.map((f) => ({
  slug: `colour-${f.slug}`,
  title: `${f.name} Shirts`,
  intro: f.intro,
  products: f.products,
}));
