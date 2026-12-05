"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import type {
  ShopFilterState,
  ShopSortOrder,
} from "../lib/catalog-pagination";
import { formatPriceVnd } from "../lib/format-price";
import type { CatalogSource } from "../types/catalog";
import type { DemoCondition, DemoProduct } from "../types/product";
import ProductCard from "./product-card";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

const conditions: DemoCondition[] = ["Like New", "Good", "Fair"];

type ActiveFilterKey =
  | "search"
  | "brand"
  | "size"
  | "condition"
  | "minPrice"
  | "maxPrice";

type ActiveFilterChip = {
  key: ActiveFilterKey;
  label: string;
};

type FilterDraft = {
  base: string;
  value: string;
};

function buildShopUrl(next: ShopFilterState): string {
  const params = new URLSearchParams();
  if (next.q.trim()) params.set("q", next.q.trim());
  if (next.brand) params.set("brand", next.brand);
  if (next.size) params.set("size", next.size);
  if (next.condition) params.set("condition", next.condition);
  if (next.minPrice.trim()) params.set("minPrice", next.minPrice.trim());
  if (next.maxPrice.trim()) params.set("maxPrice", next.maxPrice.trim());
  if (next.sort !== "featured") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));
  const queryString = params.toString();
  return queryString ? `/shop?${queryString}` : "/shop";
}

function getVisiblePageNumbers(
  currentPage: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    pages.push("ellipsis");
  }
  for (let p = windowStart; p <= windowEnd; p++) {
    pages.push(p);
  }
  if (windowEnd < totalPages - 1) {
    pages.push("ellipsis");
  }
  pages.push(totalPages);
  return pages;
}

export default function ShopBrowser({
  products,
  catalogSource,
  notice,
  initialFilters,
  page,
  pageSize,
  totalCatalogCount,
  filteredCount,
  totalPages,
  availableBrands,
  availableSizes,
}: {
  products: DemoProduct[];
  catalogSource: CatalogSource;
  notice?: string;
  initialFilters: ShopFilterState;
  page: number;
  pageSize: number;
  totalCatalogCount: number;
  filteredCount: number;
  totalPages: number;
  availableBrands: string[];
  availableSizes: number[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchDraft, setSearchDraft] = useState<FilterDraft | null>(null);
  const [minPriceDraft, setMinPriceDraft] = useState<FilterDraft | null>(null);
  const [maxPriceDraft, setMaxPriceDraft] = useState<FilterDraft | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const resultsAnchorRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const searchInput =
    searchDraft?.base === initialFilters.q
      ? searchDraft.value
      : initialFilters.q;
  const minPriceInput =
    minPriceDraft?.base === initialFilters.minPrice
      ? minPriceDraft.value
      : initialFilters.minPrice;
  const maxPriceInput =
    maxPriceDraft?.base === initialFilters.maxPrice
      ? maxPriceDraft.value
      : initialFilters.maxPrice;

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const navigateWithFilters = useCallback(
    (next: ShopFilterState) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      const targetUrl = buildShopUrl(next);
      startTransition(() => {
        router.replace(targetUrl, { scroll: false });
      });
    },
    [router],
  );

  function commitTextFilters(overrides?: {
    q?: string;
    minPrice?: string;
    maxPrice?: string;
  }) {
    const nextQ = (overrides?.q ?? searchInput).trim();
    const nextMin = (overrides?.minPrice ?? minPriceInput).trim();
    const nextMax = (overrides?.maxPrice ?? maxPriceInput).trim();
    navigateWithFilters({
      ...initialFilters,
      q: nextQ,
      minPrice: nextMin,
      maxPrice: nextMax,
      page: 1,
    });
  }

  function scheduleTextFilterUpdate(overrides: {
    q?: string;
    minPrice?: string;
    maxPrice?: string;
  }) {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      commitTextFilters(overrides);
    }, 250);
  }

  function handlePageChange(nextPage: number) {
    navigateWithFilters({ ...initialFilters, page: nextPage });
    if (resultsAnchorRef.current) {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      resultsAnchorRef.current.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  function resetFilters() {
    setSearchDraft(null);
    setMinPriceDraft(null);
    setMaxPriceDraft(null);
    navigateWithFilters({
      q: "",
      brand: "",
      size: "",
      condition: "",
      minPrice: "",
      maxPrice: "",
      sort: "featured",
      page: 1,
    });
  }

  function removeActiveFilter(key: ActiveFilterKey) {
    if (key === "search") {
      setSearchDraft(null);
      navigateWithFilters({ ...initialFilters, q: "", page: 1 });
    } else if (key === "brand") {
      navigateWithFilters({ ...initialFilters, brand: "", page: 1 });
    } else if (key === "size") {
      navigateWithFilters({ ...initialFilters, size: "", page: 1 });
    } else if (key === "condition") {
      navigateWithFilters({ ...initialFilters, condition: "", page: 1 });
    } else if (key === "minPrice") {
      setMinPriceDraft(null);
      navigateWithFilters({ ...initialFilters, minPrice: "", page: 1 });
    } else {
      setMaxPriceDraft(null);
      navigateWithFilters({ ...initialFilters, maxPrice: "", page: 1 });
    }
  }

  const activeFilters: ActiveFilterChip[] = [];
  if (initialFilters.q) {
    activeFilters.push({
      key: "search",
      label: `Search: “${initialFilters.q}”`,
    });
  }
  if (initialFilters.brand) {
    activeFilters.push({
      key: "brand",
      label: `Brand: ${initialFilters.brand}`,
    });
  }
  if (initialFilters.size) {
    activeFilters.push({
      key: "size",
      label: `Size: EU ${initialFilters.size}`,
    });
  }
  if (initialFilters.condition) {
    activeFilters.push({
      key: "condition",
      label: `Grade: ${initialFilters.condition}`,
    });
  }
  if (
    initialFilters.minPrice !== "" &&
    Number.isFinite(Number(initialFilters.minPrice))
  ) {
    activeFilters.push({
      key: "minPrice",
      label: `Min: ${formatPriceVnd(Number(initialFilters.minPrice))}`,
    });
  }
  if (
    initialFilters.maxPrice !== "" &&
    Number.isFinite(Number(initialFilters.maxPrice))
  ) {
    activeFilters.push({
      key: "maxPrice",
      label: `Max: ${formatPriceVnd(Number(initialFilters.maxPrice))}`,
    });
  }

  const hasActiveState =
    activeFilters.length > 0 || initialFilters.sort !== "featured";
  const rangeStart = filteredCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, filteredCount);
  const pageNumbers = getVisiblePageNumbers(page, totalPages);

  return (
    <>
      <SiteHeader />
      <main className="shop-page section-shell" id="main-content" tabIndex={-1}>
        <section className="shop-intro" aria-labelledby="shop-title">
          <div>
            <p className="eyebrow">THE KICKSY COLLECTION</p>
            <h1 id="shop-title">
              Find your next pair.
              <br />
              <span>Explore the edit.</span>
            </h1>
            <p className="shop-intro-copy">
              Curated secondhand sneakers listed individually with EU sizing,
              condition grades and transparent pricing.
            </p>
          </div>
          <span className="shop-demo-stamp">
            PRE-LOVED
            <br />
            KICKS
          </span>
        </section>

        <section className="shop-catalog" aria-label="Sneaker catalog">
          {notice ? (
            <p className="catalog-notice" role="status">
              {notice}
            </p>
          ) : null}

          <div className="shop-mobile-filter-bar">
            <button
              aria-controls="shop-filter-panel"
              aria-expanded={mobileFiltersOpen}
              className="shop-filter-toggle"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              type="button"
            >
              <span>
                {mobileFiltersOpen ? "Hide filters" : "Filter sneakers"}
              </span>
              <span className="shop-filter-badge">
                {activeFilters.length > 0 ? activeFilters.length : "0"}
              </span>
            </button>
            {hasActiveState ? (
              <button
                className="shop-clear-inline"
                onClick={resetFilters}
                type="button"
              >
                Reset all
              </button>
            ) : null}
          </div>

          <div
            className={`shop-controls${mobileFiltersOpen ? " is-open" : ""}`}
            id="shop-filter-panel"
          >
            <div className="shop-field shop-search-field">
              <label htmlFor="shop-search">Search</label>
              <input
                autoComplete="off"
                id="shop-search"
                onChange={(event) => {
                  const next = event.target.value;
                  setSearchDraft({ base: initialFilters.q, value: next });
                  scheduleTextFilterUpdate({ q: next });
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitTextFilters({ q: event.currentTarget.value });
                  }
                }}
                placeholder="Search sneaker or brand"
                type="search"
                value={searchInput}
              />
            </div>

            <div className="shop-field">
              <label htmlFor="shop-brand">Brand</label>
              <select
                id="shop-brand"
                onChange={(event) =>
                  navigateWithFilters({
                    ...initialFilters,
                    brand: event.target.value,
                    page: 1,
                  })
                }
                value={initialFilters.brand}
              >
                <option value="">All brands</option>
                {availableBrands.map((brandName) => (
                  <option key={brandName} value={brandName}>
                    {brandName}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-field">
              <label htmlFor="shop-size">EU size</label>
              <select
                id="shop-size"
                onChange={(event) =>
                  navigateWithFilters({
                    ...initialFilters,
                    size: event.target.value,
                    page: 1,
                  })
                }
                value={initialFilters.size}
              >
                <option value="">All sizes</option>
                {availableSizes.map((euSize) => (
                  <option key={euSize} value={euSize}>
                    EU {euSize}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-field">
              <label htmlFor="shop-condition">Condition</label>
              <select
                id="shop-condition"
                onChange={(event) =>
                  navigateWithFilters({
                    ...initialFilters,
                    condition: event.target.value,
                    page: 1,
                  })
                }
                value={initialFilters.condition}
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
              <legend>Price range (VND)</legend>
              <label className="visually-hidden" htmlFor="min-price">
                Minimum price in Vietnamese dong
              </label>
              <input
                id="min-price"
                inputMode="numeric"
                min="0"
                onChange={(event) => {
                  const next = event.target.value;
                  setMinPriceDraft({
                    base: initialFilters.minPrice,
                    value: next,
                  });
                  scheduleTextFilterUpdate({ minPrice: next });
                }}
                placeholder="Min"
                step="100000"
                type="number"
                value={minPriceInput}
              />
              <span aria-hidden="true">–</span>
              <label className="visually-hidden" htmlFor="max-price">
                Maximum price in Vietnamese dong
              </label>
              <input
                id="max-price"
                inputMode="numeric"
                min="0"
                onChange={(event) => {
                  const next = event.target.value;
                  setMaxPriceDraft({
                    base: initialFilters.maxPrice,
                    value: next,
                  });
                  scheduleTextFilterUpdate({ maxPrice: next });
                }}
                placeholder="Max"
                step="100000"
                type="number"
                value={maxPriceInput}
              />
            </fieldset>
          </div>

          {activeFilters.length > 0 ? (
            <div className="shop-active-filters" aria-label="Active filters">
              <div className="shop-filter-chips">
                {activeFilters.map((chip) => (
                  <button
                    aria-label={`Remove filter ${chip.label}`}
                    className="shop-filter-chip"
                    key={chip.key}
                    onClick={() => removeActiveFilter(chip.key)}
                    type="button"
                  >
                    <span>{chip.label}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
              <button
                className="shop-clear-button"
                onClick={resetFilters}
                type="button"
              >
                Clear all filters ↻
              </button>
            </div>
          ) : null}

          <div className="shop-results-bar" ref={resultsAnchorRef}>
            <p aria-live="polite">
              {totalPages > 1 && filteredCount > 0 ? (
                <>
                  Showing{" "}
                  <strong>
                    {rangeStart}–{rangeEnd}
                  </strong>{" "}
                  of <strong>{filteredCount}</strong> products
                </>
              ) : (
                <>
                  <strong>{filteredCount}</strong>{" "}
                  {filteredCount === 1 ? "product" : "products"}
                  {hasActiveState && totalCatalogCount > filteredCount
                    ? ` (of ${totalCatalogCount} total)`
                    : ""}
                </>
              )}
              {isPending ? " · Updating…" : ""}
            </p>
            <div className="shop-sort">
              <label htmlFor="shop-sort">Sort by</label>
              <select
                id="shop-sort"
                onChange={(event) =>
                  navigateWithFilters({
                    ...initialFilters,
                    sort: event.target.value as ShopSortOrder,
                    page: 1,
                  })
                }
                value={initialFilters.sort}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </div>
          </div>

          {catalogSource === "unavailable" ? (
            <div className="shop-empty-state" role="alert">
              <p className="eyebrow">CATALOG UNAVAILABLE</p>
              <h2>The catalog is temporarily unavailable.</h2>
              <p>
                Listings could not be loaded right now. Please try again
                shortly.
              </p>
            </div>
          ) : products.length > 0 ? (
            <>
              <div aria-busy={isPending} className="shop-grid">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    priority={page === 1 && index < 3}
                    product={product}
                  />
                ))}
              </div>

              {totalPages > 1 ? (
                <nav
                  aria-label="Shop pagination"
                  className="catalog-pagination shop-pagination"
                >
                  <button
                    className="shop-page-button"
                    disabled={page <= 1 || isPending}
                    onClick={() => handlePageChange(page - 1)}
                    type="button"
                  >
                    ← Previous
                  </button>

                  <div className="shop-page-numbers">
                    {pageNumbers.map((item, idx) =>
                      item === "ellipsis" ? (
                        <span
                          aria-hidden="true"
                          className="shop-page-ellipsis"
                          key={`ellipsis-${idx}`}
                        >
                          …
                        </span>
                      ) : (
                        <button
                          aria-current={item === page ? "page" : undefined}
                          className={`shop-page-button${
                            item === page ? " is-active" : ""
                          }`}
                          disabled={isPending}
                          key={item}
                          onClick={() => {
                            if (item !== page) {
                              handlePageChange(item);
                            }
                          }}
                          type="button"
                        >
                          {item}
                        </button>
                      ),
                    )}
                  </div>

                  <button
                    className="shop-page-button"
                    disabled={page >= totalPages || isPending}
                    onClick={() => handlePageChange(page + 1)}
                    type="button"
                  >
                    Next →
                  </button>
                </nav>
              ) : null}
            </>
          ) : (
            <div className="shop-empty-state" role="status">
              <p className="eyebrow">
                {totalCatalogCount === 0 ? "CATALOG EMPTY" : "NO MATCHES"}
              </p>
              <h2>
                {totalCatalogCount === 0
                  ? "No sneakers published right now."
                  : "No sneakers match these filters."}
              </h2>
              <p>
                {totalCatalogCount === 0
                  ? "New single-pair sneakers will appear here once published."
                  : "Try a different search or clear the selected filters."}
              </p>
              {totalCatalogCount > 0 ? (
                <button
                  className="button button-lime"
                  onClick={resetFilters}
                  type="button"
                >
                  Clear filters <span aria-hidden="true">↻</span>
                </button>
              ) : null}
            </div>
          )}

          <p className="shop-disclaimer">
            Every sneaker is listed as an individual pre-owned pair with wear
            notes and EU sizing. Preview checkout runs in simulation mode without
            real payment processing.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
