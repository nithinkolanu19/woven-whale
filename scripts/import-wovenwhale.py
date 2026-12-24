#!/usr/bin/env python3
"""Pull products, collections and page copy from the live wovenwhale.com
WooCommerce store and write them to src/data/ for the React storefront.

Run from the project root:  python3 scripts/import-wovenwhale.py
"""
import html
import json
import re
import subprocess
from pathlib import Path

BASE = "https://wovenwhale.com"
OUT = Path(__file__).resolve().parent.parent / "src" / "data"
UA = "Mozilla/5.0 (storefront-import)"


def get(path):
    # curl uses the system certificate store, which python.org builds lack.
    out = subprocess.run(["curl", "-sSfL", "-A", UA, BASE + path],
                         check=True, capture_output=True).stdout
    return json.loads(out.decode("utf-8"))


def clean(text):
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", text or "", flags=re.S)
    text = re.sub(r"<br\s*/?>", "\n", text)
    text = re.sub(r"</(p|li|h\d|div)>", "\n", text)
    text = html.unescape(re.sub(r"<[^>]+>", "", text))
    return re.sub(r"[ \t]+", " ", re.sub(r"\n\s*\n+", "\n\n", text)).strip()


def pick(srcset, target, fallback):
    """Choose the srcset candidate whose width is closest to target."""
    best, best_d = fallback, 10**9
    for part in (srcset or "").split(","):
        bits = part.strip().split(" ")
        if len(bits) == 2 and bits[1].endswith("w"):
            d = abs(int(bits[1][:-1]) - target)
            if d < best_d:
                best, best_d = bits[0], d
    return best


def blocks(rendered):
    """Turn WordPress page HTML into simple heading/paragraph/bullet blocks."""
    out = []
    body = re.sub(r"<(script|style|form)[^>]*>.*?</\1>", "", rendered, flags=re.S)
    for m in re.finditer(r"<(h[1-6]|p|li)[^>]*>(.*?)</\1>", body, flags=re.S):
        tag, inner = m.group(1), m.group(2)
        txt = clean(inner)
        if not txt:
            continue
        kind = "h" if tag.startswith("h") else ("li" if tag == "li" else "p")
        if kind == "p" and txt.startswith("•"):
            for line in txt.split("\n"):
                line = line.strip().lstrip("•").strip()
                if line:
                    out.append({"t": "li", "x": line})
            continue
        out.append({"t": kind, "x": txt})
    return out


def money(minor):
    return int(minor or 0) // 100


def main():
    raw = []
    page = 1
    while True:
        batch = get(f"/wp-json/wc/store/v1/products?per_page=100&page={page}")
        if not batch:
            break
        raw += batch
        page += 1

    products = []
    for p in raw:
        sizes, colour = [], None
        for a in p["attributes"]:
            names = [t["name"] for t in a["terms"]]
            if a["name"].lower() == "size":
                sizes = names
            elif a["name"].lower() in ("color", "colour") and names:
                colour = names[0]
        products.append({
            "id": p["id"],
            "slug": p["slug"],
            "name": html.unescape(p["name"]),
            "sku": p["sku"],
            "summary": clean(p["short_description"]),
            "description": clean(p["description"]),
            "price": money(p["prices"]["sale_price"] or p["prices"]["price"]),
            "mrp": money(p["prices"]["regular_price"]),
            "inStock": p["is_in_stock"],
            "rating": float(p["average_rating"] or 0),
            "reviews": p["review_count"],
            "sizes": sizes,
            "colour": colour,
            "categories": [c["slug"] for c in p["categories"]],
            "images": [
                {
                    "card": pick(im["srcset"], 600, im["thumbnail"]),
                    "large": pick(im["srcset"], 1200, im["src"]),
                    "alt": html.unescape(im["alt"] or p["name"]),
                }
                for im in p["images"]
            ],
            "url": p["permalink"],
        })

    # Colour variants are listed as separate R0 products ("Black Linen Trousers").
    # Attach each one to its priced parent ("Linen Trousers") and inherit its price.
    priced = {p["name"]: p for p in products if p["price"]}
    for p in products:
        if p["price"]:
            continue
        parent = next((q for n, q in sorted(priced.items(), key=lambda kv: -len(kv[0]))
                       if p["name"].endswith(" " + n)), None)
        if parent:
            p["variantOf"] = parent["slug"]
            p["price"], p["mrp"] = parent["price"], parent["mrp"]
            if not p["categories"]:
                p["categories"] = parent["categories"]
    for p in products:
        if p.get("variantOf"):
            parent = next(q for q in products if q["slug"] == p["variantOf"])
            parent.setdefault("variants", []).append(p["slug"])

    pages = {pg["slug"]: pg for pg in get("/wp-json/wp/v2/pages?per_page=100&_fields=slug,title,content")}
    by_name = {p["name"]: p["slug"] for p in products}

    def listed(slug):
        names = re.findall(r'woocommerce-LoopProduct-link[^>]*>([^<]+)<', pages[slug]["content"]["rendered"])
        seen = []
        for n in names:
            s = by_name.get(html.unescape(n.strip()))
            if s and s not in seen:
                seen.append(s)
        return seen

    curated = {s: listed(s) for s in ("best-sellers", "essentials", "premium-edit", "south-cotton-shirts", "new-arrivals")}

    policies = {}
    for slug in ("shipping-policy", "return-exchange-policy", "terms-and-conditions", "privacy-policy", "contact"):
        policies[slug] = {"title": html.unescape(pages[slug]["title"]["rendered"]),
                          "blocks": blocks(pages[slug]["content"]["rendered"])}

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "products.json").write_text(json.dumps(products, ensure_ascii=False, indent=1))
    (OUT / "curated.json").write_text(json.dumps(curated, ensure_ascii=False, indent=1))
    (OUT / "policies.json").write_text(json.dumps(policies, ensure_ascii=False, indent=1))
    print(f"{len(products)} products, {sum(1 for p in products if p.get('variantOf'))} colour variants")
    for k, v in curated.items():
        print(f"  {k}: {len(v)}")


if __name__ == "__main__":
    main()
