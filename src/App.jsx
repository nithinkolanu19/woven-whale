import React, { Suspense, lazy, useEffect } from "react";
import { StoreProvider, useRoute } from "./lib/store.jsx";
import { getCollection, shopProduct } from "./lib/catalog.js";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import { BagDrawer, SearchModal, Toast } from "./components/Overlays.jsx";
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import Product from "./pages/Product.jsx";
import { About, Contact, Policy } from "./pages/Pages.jsx";
import NotFound from "./pages/NotFound.jsx";
import Checkout from "./pages/Checkout.jsx";
import policies from "./data/policies.json";

// The admin portal loads only when someone opens #/admin.
const AdminApp = lazy(() => import("./admin/AdminApp.jsx"));

function resolve(parts) {
  const [a, b] = parts;
  if (!a) return { page: <Home />, title: "Handwoven Ikat, Jamdani & Kalamkari Shirts and Short Kurtas for Men" };
  if (a === "shop") return { page: <Shop key={b || "all"} slug={b || "all"} />, title: getCollection(b || "all")?.title };
  if (a === "product") return { page: <Product slug={b} />, title: shopProduct(b)?.name };
  if (a === "about") return { page: <About />, title: "About Us" };
  if (a === "contact") return { page: <Contact />, title: "Contact Us" };
  if (a === "checkout") return { page: <Checkout />, title: "Checkout" };
  if (a === "policy") return { page: <Policy slug={b} />, title: policies[b]?.title };
  return { page: <NotFound />, title: "Page not found" };
}

function Shell() {
  const { path, parts, query } = useRoute();
  if (parts[0] === "admin") {
    return (
      <Suspense fallback={null}>
        <AdminApp parts={parts.slice(1)} query={query} />
      </Suspense>
    );
  }
  return <Store path={path} parts={parts} />;
}

function Store({ path, parts }) {
  const { page, title } = resolve(parts);
  const isHome = parts.length === 0;

  useEffect(() => {
    document.title = title ? `${title} | Woven Whale` : "Woven Whale";
  }, [title]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={path} overlay={isHome} />
      <main id="main" className={isHome ? "is-home" : ""}>
        {page}
      </main>
      <Footer />
      <BagDrawer />
      <SearchModal />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
