import React, { useEffect, useRef, useState } from "react";
import { Link } from "../lib/store.jsx";
import ProductCard from "./ProductCard.jsx";
import { ArrowRight, ChevronLeft, ChevronRight } from "./Icons.jsx";

// Intro text on the left, a horizontally scrolling row of product cards on the right.
export default function ProductRail({ title, text, to, items, tone }) {
  const track = useRef(null);
  // Which ends of the row are reached, so the arrow for that side can hide.
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const update = () =>
      setEdge({
        start: el.scrollLeft <= 4,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  const scroll = (dir) => {
    const el = track.current;
    // One full view of cards, plus the gap between cards.
    if (el) el.scrollBy({ left: dir * (el.clientWidth + 14), behavior: "smooth" });
  };

  return (
    <section className={`rail${tone ? ` rail-${tone}` : ""}`}>
      <div className="rail-intro">
        <h2 className="display">{title}</h2>
        {text && <p className="lede">{text}</p>}
        {to && (
          <Link to={to} className="pill-btn">
            See All <ArrowRight />
          </Link>
        )}
      </div>
      <div className="rail-viewport">
        <div className="rail-track" ref={track}>
          {items.map((p) => (
            <div className="rail-item" key={p.slug}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
        <button type="button" className={`rail-arrow prev${edge.start ? " is-hidden" : ""}`} aria-label="Scroll left" onClick={() => scroll(-1)}>
          <ChevronLeft />
        </button>
        <button type="button" className={`rail-arrow next${edge.end ? " is-hidden" : ""}`} aria-label="Scroll right" onClick={() => scroll(1)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
