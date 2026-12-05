import Link from "next/link";
import { selectFeaturedProducts } from "../lib/catalog-featured";
import { getFeaturedCatalogProducts } from "../lib/supabase/catalog";
import ProductCard from "./product-card";
import SectionHeading from "./section-heading";

export function FeaturedRotationFallback() {
  return (
    <div aria-busy="true" role="status">
      <span className="visually-hidden">Loading featured sneakers…</span>
      <div className="section-topline">
        <SectionHeading
          eyebrow="FEATURED ROTATION"
          title="A fresh take on familiar favorites."
          description="Standout single-pair picks from the live collection, ordered by availability, EU size and condition grade."
        />
        <span className="section-count">01 — 04</span>
      </div>
      <div aria-hidden="true" className="product-grid">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="skeleton-card" key={index}>
            <span className="skeleton-block skeleton-card-media" />
            <div className="skeleton-card-body">
              <span className="skeleton-block skeleton-line-short" />
              <span className="skeleton-block skeleton-line-med" />
              <span className="skeleton-block skeleton-line-long" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function FeaturedRotation() {
  const catalog = await getFeaturedCatalogProducts(4);
  const featuredProducts = selectFeaturedProducts(catalog.products, 4);
  const isUnavailable = catalog.source === "unavailable";

  return (
    <>
      <div className="section-topline">
        <SectionHeading
          eyebrow="FEATURED ROTATION"
          title="A fresh take on familiar favorites."
          description="Standout single-pair picks from the live collection, ordered by availability, EU size and condition grade."
        />
        <span className="section-count">
          {featuredProducts.length > 0
            ? `01 — ${String(featuredProducts.length).padStart(2, "0")}`
            : "00"}
        </span>
      </div>

      {catalog.notice && featuredProducts.length > 0 ? (
        <p className="catalog-notice" role="status">
          {catalog.notice}
        </p>
      ) : null}

      {featuredProducts.length > 0 ? (
        <>
          <div className="product-grid">
            {featuredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                priority={index < 2}
                product={product}
              />
            ))}
          </div>
          <Link className="featured-shop-link" href="/shop">
            Shop all sneakers <span aria-hidden="true">↗</span>
          </Link>
        </>
      ) : (
        <div
          className="shop-empty-state"
          role={isUnavailable ? "alert" : "status"}
        >
          <p className="eyebrow">
            {isUnavailable ? "CATALOG UNAVAILABLE" : "CURATED ROTATION"}
          </p>
          <h2>
            {isUnavailable
              ? "Featured sneakers unavailable right now."
              : "No published sneakers right now."}
          </h2>
          <p>
            {isUnavailable
              ? catalog.notice ??
                "The live sneaker catalog could not be reached. Please try again shortly."
              : "New single-pair sneakers will appear here as soon as they are published in the catalog."}
          </p>
          <Link className="button button-lime" href="/shop">
            {isUnavailable ? "Visit shop" : "Browse shop"}{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      )}
    </>
  );
}
