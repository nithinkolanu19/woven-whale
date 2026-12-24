import React from "react";
import { Link } from "../lib/store.jsx";

export default function NotFound() {
  return (
    <div className="page notfound">
      <h1 className="display">
        Lost a <span className="serif accent">thread?</span>
      </h1>
      <p className="lede">We couldn’t find that page. It may have sold out or moved.</p>
      <Link to="/shop/all" className="solid-btn">
        Shop all shirts
      </Link>
    </div>
  );
}
