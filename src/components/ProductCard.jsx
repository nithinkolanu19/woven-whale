import React from "react";
import { Link } from "../lib/store.jsx";
import { badgeOf, discount, inr } from "../lib/catalog.js";
import { StarIcon } from "./Icons.jsx";

export default function ProductCard({ product: p, eager = false }) {
  const badge = badgeOf(p);
  const [front, back] = p.images;
  const off = discount(p);

  return (
    <article className={`card${p.inStock ? "" : " is-soldout"}`}>
      <div className="card-media">
        <Link to={`/product/${p.slug}`} className="card-img" aria-label={p.name}>
          {front && <img src={front.card} alt={front.alt} loading={eager ? "eager" : "lazy"} />}
          {back && <img className="card-img-alt" src={back.card} alt="" loading="lazy" />}
        </Link>
        {badge && <span className={`badge badge-${badge.tone}`}>{badge.text}</span>}
        {p.reviews > 0 && (
          <span className="rating-pill">
            <StarIcon /> {p.rating.toFixed(1)} <i /> {p.reviews}
          </span>
        )}
      </div>
      <div className="card-body">
        <div>
          <h3 className="card-title">
            <Link to={`/product/${p.slug}`}>{p.name}</Link>
          </h3>
        </div>
        <div className="card-price">
          <strong>{inr(p.price)}</strong>
          {off > 0 && (
            <span>
              <s>{inr(p.mrp)}</s> <em>{off}% off</em>
            </span>
          )}
        </div>
      </div>
      <div className="card-actions">
        <Link to={`/product/${p.slug}`} className="card-btn">
          Select options
        </Link>
      </div>
    </article>
  );
}
