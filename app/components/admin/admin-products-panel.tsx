"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatPriceVnd } from "../../lib/format-price";
import type { AdminProduct } from "../../types/admin";
import type { DemoCondition, ProductStatus } from "../../types/product";

type ProductDraft = {
  slug: string;
  sku: string;
  name: string;
  brand: string;
  sizeEu: string;
  conditionGrade: DemoCondition;
  defects: string;
  description: string;
  priceVnd: string;
  isPublished: boolean;
  imageUrls: string;
};

const initialDraft: ProductDraft = {
  slug: "",
  sku: "",
  name: "",
  brand: "",
  sizeEu: "",
  conditionGrade: "Good",
  defects: "",
  description: "",
  priceVnd: "",
  isPublished: false,
  imageUrls: "",
};

function isAdminProduct(value: unknown): value is AdminProduct {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const product = value as Record<string, unknown>;
  return (
    typeof product.id === "string" &&
    typeof product.slug === "string" &&
    typeof product.sku === "string" &&
    typeof product.name === "string" &&
    typeof product.brand === "string" &&
    typeof product.sizeEu === "number" &&
    (product.conditionGrade === "Like New" ||
      product.conditionGrade === "Good" ||
      product.conditionGrade === "Fair") &&
    typeof product.defects === "string" &&
    typeof product.description === "string" &&
    typeof product.priceVnd === "number" &&
    Number.isSafeInteger(product.priceVnd) &&
    product.priceVnd >= 0 &&
    (product.status === "available" ||
      product.status === "reserved" ||
      product.status === "sold") &&
    typeof product.isPublished === "boolean" &&
    Array.isArray(product.imageUrls) &&
    product.imageUrls.every((url) => typeof url === "string")
  );
}

function toDraft(product: AdminProduct): ProductDraft {
  return {
    slug: product.slug,
    sku: product.sku,
    name: product.name,
    brand: product.brand,
    sizeEu: String(product.sizeEu),
    conditionGrade: product.conditionGrade,
    defects: product.defects,
    description: product.description,
    priceVnd: String(product.priceVnd),
    isPublished: product.isPublished,
    imageUrls: product.imageUrls.join("\n"),
  };
}

type ProductsResult = { products: AdminProduct[] } | { error: string };

async function requestAdminProducts(
  signal?: AbortSignal,
): Promise<ProductsResult> {
  try {
    const response = await fetch("/api/admin/products", {
      cache: "no-store",
      signal,
    });
    const result: unknown = await response.json();
    if (
      !response.ok ||
      !result ||
      typeof result !== "object" ||
      !("products" in result)
    ) {
      return {
        error:
          result &&
          typeof result === "object" &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Demo products could not be loaded.",
      };
    }

    if (
      !Array.isArray(result.products) ||
      !result.products.every(isAdminProduct)
    ) {
      return { error: "The server returned invalid product data." };
    }
    return { products: result.products };
  } catch {
    return { error: "The demo product service could not be reached." };
  }
}

export default function AdminProductsPanel() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(initialDraft);
  const [isSaving, setIsSaving] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [statusSelections, setStatusSelections] = useState<
    Record<string, ProductStatus>
  >({});

  async function loadProducts() {
    const result = await requestAdminProducts();
    if ("error" in result) {
      setLoadError(result.error);
    } else {
      setLoadError("");
      setProducts(result.products);
      setStatusSelections(
        Object.fromEntries(
          result.products.map((product) => [product.id, product.status]),
        ),
      );
    }
    setIsLoading(false);
  }

  useEffect(() => {
    const controller = new AbortController();
    void requestAdminProducts(controller.signal).then((result) => {
      if (controller.signal.aborted) {
        return;
      }
      if ("error" in result) {
        setLoadError(result.error);
      } else {
        setLoadError("");
        setProducts(result.products);
        setStatusSelections(
          Object.fromEntries(
            result.products.map((product) => [product.id, product.status]),
          ),
        );
      }
      setIsLoading(false);
    });
    return () => controller.abort();
  }, []);

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return products;
    }
    return products.filter((product) =>
      [product.name, product.brand, product.slug, product.sku].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }, [products, query]);

  function startCreate() {
    setEditingId(null);
    setIsEditorOpen(true);
    setDraft(initialDraft);
    setActionError("");
    setFeedback("");
  }

  function startEdit(product: AdminProduct) {
    setEditingId(product.id);
    setIsEditorOpen(true);
    setDraft(toDraft(product));
    setActionError("");
    setFeedback("");
  }

  function updateDraft<Key extends keyof ProductDraft>(
    key: Key,
    value: ProductDraft[Key],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionError("");
    setFeedback("");
    setIsSaving(true);

    const payload = {
      ...draft,
      sizeEu: Number(draft.sizeEu),
      priceVnd: Number(draft.priceVnd),
      imageUrls: draft.imageUrls
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean),
    };

    try {
      const response = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result: unknown = await response.json();
      if (!response.ok) {
        setActionError(
          result && typeof result === "object" && "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "The demo product could not be saved.",
        );
        return;
      }

      setFeedback(editingId ? "Demo listing updated." : "Demo listing created.");
      setEditingId(null);
      setIsEditorOpen(false);
      setDraft(initialDraft);
      await loadProducts();
    } catch {
      setActionError("The demo product service could not be reached.");
    } finally {
      setIsSaving(false);
    }
  }

  async function togglePublished(product: AdminProduct) {
    setActionError("");
    setFeedback("");
    setBusyProductId(product.id);
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...product,
          isPublished: !product.isPublished,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        setActionError(
          result && typeof result === "object" && "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "Publish status could not be changed.",
        );
        return;
      }
      setFeedback(
        product.isPublished
          ? "Listing unpublished from the public shop."
          : "Listing published to the public shop.",
      );
      await loadProducts();
    } catch {
      setActionError("The demo product service could not be reached.");
    } finally {
      setBusyProductId(null);
    }
  }

  async function updateStatus(product: AdminProduct) {
    const status = statusSelections[product.id];
    if (status === product.status || status === "reserved") {
      return;
    }
    if (
      !window.confirm(
        `Change this demo listing to "${status}"? This does not update real-world inventory.`,
      )
    ) {
      return;
    }

    setActionError("");
    setFeedback("");
    setBusyProductId(product.id);
    try {
      const response = await fetch(
        `/api/admin/products/${product.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const result: unknown = await response.json();
      if (!response.ok) {
        setActionError(
          result && typeof result === "object" && "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "Product status could not be changed.",
        );
        return;
      }
      setFeedback("Demo product status updated.");
      await loadProducts();
    } catch {
      setActionError("The demo product service could not be reached.");
    } finally {
      setBusyProductId(null);
    }
  }

  return (
    <section className="admin-page" aria-labelledby="admin-products-title">
      <div className="admin-page-heading admin-heading-row">
        <div>
          <p className="eyebrow">CATALOG · DEMO LISTINGS</p>
          <h1 id="admin-products-title">Products.</h1>
          <p>Create and manage fictional listings. No real inventory is represented.</p>
        </div>
        <button className="button button-lime" onClick={startCreate} type="button">
          Add demo listing <span aria-hidden="true">+</span>
        </button>
      </div>

      {feedback ? <p className="admin-feedback" role="status">{feedback}</p> : null}
      {actionError ? <p className="admin-form-error" role="alert">{actionError}</p> : null}

      {isEditorOpen ? (
        <form className="admin-editor" onSubmit={saveProduct}>
          <div className="admin-editor-heading">
            <h2>{editingId ? "Edit demo listing" : "New demo listing"}</h2>
            <button
              className="admin-text-button"
              onClick={() => {
                setEditingId(null);
                setIsEditorOpen(false);
                setDraft(initialDraft);
              }}
              type="button"
            >
              Close editor
            </button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label htmlFor="product-name">Name</label>
              <input id="product-name" maxLength={160} onChange={(e) => updateDraft("name", e.target.value)} required value={draft.name} />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-brand">Brand label · demo</label>
              <input id="product-brand" maxLength={100} onChange={(e) => updateDraft("brand", e.target.value)} required value={draft.brand} />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-slug">URL slug</label>
              <input id="product-slug" maxLength={160} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" onChange={(e) => updateDraft("slug", e.target.value)} required value={draft.slug} />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-sku">SKU · demo</label>
              <input id="product-sku" maxLength={80} onChange={(e) => updateDraft("sku", e.target.value)} required value={draft.sku} />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-size">EU size · demo</label>
              <input id="product-size" max="60" min="1" onChange={(e) => updateDraft("sizeEu", e.target.value)} required type="number" value={draft.sizeEu} />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-condition">Condition grade · demo</label>
              <select
                id="product-condition"
                onChange={(event) => {
                  const value = event.target.value;
                  if (
                    value === "Like New" ||
                    value === "Good" ||
                    value === "Fair"
                  ) {
                    updateDraft("conditionGrade", value);
                  }
                }}
                value={draft.conditionGrade}
              >
                <option>Like New</option>
                <option>Good</option>
                <option>Fair</option>
              </select>
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-price">Demo price · VND</label>
              <input id="product-price" min="0" onChange={(e) => updateDraft("priceVnd", e.target.value)} required type="number" value={draft.priceVnd} />
            </div>
            <div className="admin-form-field admin-field-check">
              <label>
                <input checked={draft.isPublished} onChange={(e) => updateDraft("isPublished", e.target.checked)} type="checkbox" />
                Publish this demo listing
              </label>
            </div>
            <div className="admin-form-field admin-field-wide">
              <label htmlFor="product-defects">Wear / defects · demo description</label>
              <textarea id="product-defects" maxLength={2000} onChange={(e) => updateDraft("defects", e.target.value)} rows={3} value={draft.defects} />
            </div>
            <div className="admin-form-field admin-field-wide">
              <label htmlFor="product-description">Description · fictional</label>
              <textarea id="product-description" maxLength={2000} onChange={(e) => updateDraft("description", e.target.value)} required rows={3} value={draft.description} />
            </div>
            <div className="admin-form-field admin-field-wide">
              <label htmlFor="product-images">Illustrative image URLs · HTTPS, one per line</label>
              <textarea id="product-images" onChange={(e) => updateDraft("imageUrls", e.target.value)} required rows={4} value={draft.imageUrls} />
              <small>Use only images you are permitted to display; these are not verified product photos.</small>
            </div>
          </div>
          <button className="button button-lime" disabled={isSaving} type="submit">
            {isSaving ? "Saving…" : "Save demo listing"}
          </button>
        </form>
      ) : null}

      <div className="admin-toolbar">
        <label htmlFor="admin-product-search">Search demo listings</label>
        <input
          id="admin-product-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name, brand, slug or SKU"
          type="search"
          value={query}
        />
      </div>

      {isLoading ? (
        <p className="admin-loading-text" role="status">Loading demo products…</p>
      ) : loadError ? (
        <div className="admin-empty-state" role="alert">
          <p>{loadError}</p>
          <button
            className="button button-lime"
            onClick={() => {
              setIsLoading(true);
              setLoadError("");
              void loadProducts();
            }}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="admin-empty-state" role="status">
          <h2>{products.length === 0 ? "No demo listings yet." : "No search matches."}</h2>
          <p>{products.length === 0 ? "Create a fictional listing to begin." : "Try another search."}</p>
        </div>
      ) : (
        <div className="admin-product-list">
          {visibleProducts.map((product) => (
            <article className="admin-product-card" key={product.id}>
              <div className="admin-product-main">
                <p className="eyebrow">{product.sku} · DEMO</p>
                <h2><Link href={`/products/${product.slug}`}>{product.name}</Link></h2>
                <p>{product.brand} · EU {product.sizeEu} · {product.conditionGrade}</p>
                <strong>{formatPriceVnd(product.priceVnd)} <small>DEMO PRICE</small></strong>
                <p className="admin-product-statusline">
                  {product.isPublished ? "Published" : "Unpublished"} · {product.status}
                </p>
              </div>
              <div className="admin-product-actions">
                <button className="admin-secondary-button" onClick={() => startEdit(product)} type="button">Edit</button>
                <button
                  className="admin-secondary-button"
                  disabled={busyProductId === product.id}
                  onClick={() => void togglePublished(product)}
                  type="button"
                >
                  {product.isPublished ? "Unpublish" : "Publish"}
                </button>
                {product.status === "reserved" ? (
                  <p className="admin-action-hint">Reserved status is controlled by its order.</p>
                ) : (
                  <form className="admin-status-form" onSubmit={(event) => { event.preventDefault(); void updateStatus(product); }}>
                    <label className="visually-hidden" htmlFor={`product-status-${product.id}`}>Status for {product.name}</label>
                    <select
                      id={`product-status-${product.id}`}
                      onChange={(event) => {
                        const value = event.target.value;
                        if (value === "available" || value === "sold") {
                          setStatusSelections((current) => ({
                            ...current,
                            [product.id]: value,
                          }));
                        }
                      }}
                      value={statusSelections[product.id] ?? product.status}
                    >
                      <option value="available">Available</option>
                      <option value="sold">Sold</option>
                    </select>
                    <button className="admin-secondary-button" disabled={busyProductId === product.id || statusSelections[product.id] === product.status} type="submit">Update status</button>
                  </form>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="admin-disclaimer">No product authenticity, condition, availability, or inventory is verified by this demo.</p>
    </section>
  );
}
