import React from "react";
import { announcement } from "../data/site.js";
import { HeartIcon, Sparkle, StarIcon } from "./Icons.jsx";

const Flower = (p) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12 2a3.5 3.5 0 0 1 3.4 4.3A3.5 3.5 0 1 1 17.7 12a3.5 3.5 0 1 1-2.3 5.7A3.5 3.5 0 1 1 8.6 17.7 3.5 3.5 0 1 1 6.3 12a3.5 3.5 0 1 1 2.3-5.7A3.5 3.5 0 0 1 12 2Zm0 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
  </svg>
);

// Symbols the admin can pick for the sides of the top bar.
export const announceIcons = {
  sparkle: { label: "Sparkle", Icon: Sparkle },
  star: { label: "Star", Icon: StarIcon },
  heart: { label: "Heart", Icon: (p) => <HeartIcon filled {...p} /> },
  flower: { label: "Flower", Icon: Flower },
};

function Side({ bar }) {
  const n = Math.max(0, Math.min(8, Number(bar.iconCount) || 0));
  if (bar.icon === "none" || !n) return <span className="announce-stars" aria-hidden="true" />;
  const Pick = announceIcons[bar.icon]?.Icon;
  return (
    <span className="announce-stars" aria-hidden="true" style={{ color: bar.iconColor || undefined }}>
      {Array.from({ length: n }, (_, i) =>
        bar.icon === "image" ? (
          bar.iconImage ? <img key={i} src={bar.iconImage} alt="" className="announce-img" /> : null
        ) : Pick ? (
          <Pick key={i} />
        ) : (
          <Sparkle key={i} />
        )
      )}
    </span>
  );
}

// The thin bar above the header. `bar` lets the admin preview unsaved changes.
export default function AnnounceBar({ bar = announcement, className = "" }) {
  if (bar.hidden) return null;
  return (
    <div className={`announce${className ? ` ${className}` : ""}`} style={{ background: bar.background || undefined, color: bar.color || undefined }}>
      <Side bar={bar} />
      <p>
        {bar.strong && <strong>{bar.strong}</strong>}
        {bar.strong && bar.rest && <span className="sep"> | </span>}
        {bar.rest}
      </p>
      <Side bar={bar} />
    </div>
  );
}
