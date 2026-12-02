"use client";

import { useMemo, useState } from "react";
import ProductCard from "./product-card";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";
import type { DemoCondition, DemoProduct } from "../types/product";
import type { CatalogSource } from "../types/catalog";

const conditions: DemoCondition[] = ["Like New", "Good", "Fair"];

export default function ShopBrowser({
  products,
  catalogSource,
  notice,
}: {
  products: DemoProduct[];
  catalogSource: CatalogSource;
  notice?: string;
}) {
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("");
  const [size, setSize] = useState("");
  const [condition, setCondition] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortOrder, setSortOrder] = useState("featured");

  const brands = useMemo(
    () => [...new Set(products.map((product) => product.brand))].sort(),
    [products],
  );
  const sizes = useMemo(
    () => [...new Set(products.map((product) => product.euSize))].sort(
      (a, b) => a - b,
    ),
    [products],
  );
  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const min = minPrice === "" ? undefined : Number(minPrice);
    const max = maxPrice === "" ? undefined : Number(maxPrice);

    const filtered = products.filter((product) => {
      const matchesName = product.name.toLowerCase().includes(query);
      const matchesBrand = brand === "" || product.brand === brand;
      const matchesSize = size === "" || product.euSize === Number(size);
      const matchesCondition =
        condition === "" || product.condition === condition;
      const matchesMin = min === undefined || product.priceVnd >= min;
      const matchesMax = max === undefined || product.priceVnd <= max;

      return (
        matchesName &&
        matchesBrand &&
        matchesSize &&
        matchesCondition &&
        matchesMin &&
        matchesMax
      );
    });

    if (sortOrder === "price-asc") {
      filtered.sort((a, b) => a.priceVnd - b.priceVnd);
    } else if (sortOrder === "price-desc") {
      filtered.sort((a, b) => b.priceVnd - a.priceVnd);
    }

    return filtered;
  }, [brand, condition, maxPrice, minPrice, products, search, size, sortOrder]);

  function resetFilters() {
    setSearch("");
    setBrand("");
    setSize("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    setSortOrder("featured");
  }

  return (
    <>
      <SiteHeader />
      <main className="shop-page section-shell">
        <section className="shop-intro" aria-labelledby="shop-title">
          <div>
            <p className="eyebrow">THE KICKSY SAMPLE SHOP</p>
            <h1 id="shop-title">
              Find your next pair.
              <br />
              <span>Explore the edit.</span>
            </h1>
            <p className="shop-intro-copy">
              Search and filter fictional sneaker listings. Sample brands,
              prices, sizes, grades, descriptions and images are for a
              university demo only—not verified items or real stock.
            </p>
          </div>
          <span className="shop-demo-stamp">DEMO<br />ONLY</span>
        </section>

        <section className="shop-catalog" aria-label="Demo sneaker catalog">
          {notice ? (
            <p className="catalog-notice" role="status">
              {notice}
            </p>
          ) : null}
          <div className="shop-controls">
            <div className="shop-field shop-search-field">
              <label htmlFor="shop-search">Search by name</label>
              <input
                autoComplete="off"
                id="shop-search"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Try “Court Shift”"
                type="search"
                value={search}
              />
            </div>

            <div className="shop-field">
              <label htmlFor="shop-brand">Brand (demo label)</label>
              <select
                id="shop-brand"
                onChange={(event) => setBrand(event.target.value)}
                value={brand}
              >
                <option value="">All demo brands</option>
                {brands.map((brandName) => (
                  <option key={brandName} value={brandName}>
                    {brandName}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-field">
              <label htmlFor="shop-size">EU size (demo)</label>
              <select
                id="shop-size"
                onChange={(event) => setSize(event.target.value)}
                value={size}
              >
                <option value="">All sizes</option>
                {sizes.map((euSize) => (
                  <option key={euSize} value={euSize}>
                    EU {euSize}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-field">
              <label htmlFor="shop-condition">Condition (demo)</label>
              <select
                id="shop-condition"
                onChange={(event) => setCondition(event.target.value)}
                value={condition}
              >
                <option value="">All grades</option>
                {conditions.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </div>

            <fieldset className="shop-field shop-price-fields">
              <legend>Demo price range (VND)</legend>
              <label className="visually-hidden" htmlFor="min-price">
                Minimum demo price in Vietnamese dong
              </label>
              <input
                id="min-price"
                inputMode="numeric"
                min="0"
                step="100000"
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="Min"
                type="number"
                value={minPrice}
              />
              <span aria-hidden="true">–</span>
              <label className="visually-hidden" htmlFor="max-price">
                Maximum demo price in Vietnamese dong
              </label>
              <input
                id="max-price"
                inputMode="numeric"
                min="0"
                step="100000"
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Max"
                type="number"
                value={maxPrice}
              />
            </fieldset>
          </div>

          <div className="shop-results-bar">
            <p aria-live="polite">
              <strong>{visibleProducts.length}</strong>{" "}
              {visibleProducts.length === 1 ? "demo listing" : "demo listings"}
            </p>
            <div className="shop-sort">
              <label htmlFor="shop-sort">Sort by</label>
              <select
                id="shop-sort"
                onChange={(event) => setSortOrder(event.target.value)}
                value={sortOrder}
              >
                <option value="featured">Featured samples</option>
                <option value="price-asc">Demo price: low to high</option>
                <option value="price-desc">Demo price: high to low</option>
              </select>
            </div>
          </div>

          {catalogSource === "unavailable" ? (
            <div className="shop-empty-state" role="alert">
              <p className="eyebrow">CATALOG UNAVAILABLE</p>
              <h2>We can’t verify demo listings right now.</h2>
              <p>
                No fallback products are shown outside development. Please try
                again later.
              </p>
            </div>
          ) : visibleProducts.length > 0 ? (
            <div className="shop-grid">
              {visibleProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="shop-empty-state" role="status">
              <p className="eyebrow">NO SAMPLE MATCHES</p>
              <h2>Nothing in this edit just yet.</h2>
              <p>Try a different search or clear the selected filters.</p>
              <button className="button button-lime" onClick={resetFilters} type="button">
                Clear filters <span aria-hidden="true">↻</span>
              </button>
            </div>
          )}

          <p className="shop-disclaimer">
            All listings, brand labels, prices, sizes, condition grades, wear
            notes and images are fictional examples. No products are verified,
            in stock or available for purchase.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
