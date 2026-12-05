"use client";

import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MAX_PRODUCT_IMAGES,
  PRODUCT_IMAGES_BUCKET,
} from "../../lib/admin/image-upload";
import { formatPriceVnd } from "../../lib/format-price";
import type { AdminProduct } from "../../types/admin";
import type { DemoCondition, ProductStatus } from "../../types/product";
import DemoSneakerImage from "../demo-sneaker-image";
import AdminProductImagesManager, {
  revokePendingPreviews,
  type ProductImageDraftItem,
} from "./admin-product-images-manager";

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
  imageItems: ProductImageDraftItem[];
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
  imageItems: [],
};

const PAGE_SIZE = 20;

type ProductFilter = "all" | ProductStatus | "unpublished";
type ProductSort =
  | "newest"
  | "oldest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "size-asc";

type ProductCounts = Record<ProductFilter, number>;

const emptyCounts: ProductCounts = {
  all: 0,
  available: 0,
  reserved: 0,
  sold: 0,
  unpublished: 0,
};

const productFilterLabels: Record<ProductFilter, string> = {
  all: "All",
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
  unpublished: "Unpublished",
};

const sortOptions: Array<{ value: ProductSort; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name-asc", label: "Name: A–Z" },
  { value: "size-asc", label: "EU size: low to high" },
];

function slugifyProductName(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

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

function isProductCounts(value: unknown): value is ProductCounts {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const counts = value as Record<string, unknown>;
  return (
    typeof counts.all === "number" &&
    typeof counts.available === "number" &&
    typeof counts.reserved === "number" &&
    typeof counts.sold === "number" &&
    typeof counts.unpublished === "number"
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
    imageItems: product.imageUrls.map((url, index) => ({
      id: `existing-${product.id}-${index}`,
      kind: "url",
      url,
    })),
  };
}

type PaginatedProductsSuccess = {
  products: AdminProduct[];
  page: number;
  pageSize: number;
  totalCount: number;
  filteredCount: number;
  totalPages: number;
  counts: ProductCounts;
};

type ProductsResult = PaginatedProductsSuccess | { error: string };

async function requestAdminProducts(
  params: {
    page: number;
    pageSize: number;
    q: string;
    status: ProductFilter;
    sort: ProductSort;
  },
  signal?: AbortSignal,
): Promise<ProductsResult> {
  try {
    const search = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      status: params.status,
      sort: params.sort,
    });
    if (params.q.trim()) {
      search.set("q", params.q.trim());
    }

    const response = await fetch(`/api/admin/products?${search.toString()}`, {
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
            : "Products could not be loaded.",
      };
    }

    const payload = result as Record<string, unknown>;
    if (
      !Array.isArray(payload.products) ||
      !payload.products.every(isAdminProduct)
    ) {
      return { error: "The server returned invalid product data." };
    }

    const page = typeof payload.page === "number" ? payload.page : 1;
    const pageSize =
      typeof payload.pageSize === "number" ? payload.pageSize : params.pageSize;
    const totalCount =
      typeof payload.totalCount === "number"
        ? payload.totalCount
        : payload.products.length;
    const filteredCount =
      typeof payload.filteredCount === "number"
        ? payload.filteredCount
        : payload.products.length;
    const totalPages =
      typeof payload.totalPages === "number" ? payload.totalPages : 1;
    const counts = isProductCounts(payload.counts)
      ? payload.counts
      : { ...emptyCounts, all: totalCount };

    return {
      products: payload.products,
      page,
      pageSize,
      totalCount,
      filteredCount,
      totalPages,
      counts,
    };
  } catch {
    return { error: "The product catalog service could not be reached." };
  }
}

export default function AdminProductsPanel() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [counts, setCounts] = useState<ProductCounts>(emptyCounts);
  const [totalCount, setTotalCount] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [queryInput, setQueryInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProductFilter>("all");
  const [sortOrder, setSortOrder] = useState<ProductSort>("newest");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(initialDraft);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    completed: number;
    total: number;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [statusSelections, setStatusSelections] = useState<
    Record<string, ProductStatus>
  >({});
  const [reloadNonce, setReloadNonce] = useState(0);
  const editorTitleRef = useRef<HTMLHeadingElement>(null);
  const imageItemsRef = useRef<ProductImageDraftItem[]>(draft.imageItems);

  useEffect(() => {
    imageItemsRef.current = draft.imageItems;
  }, [draft.imageItems]);

  useEffect(() => {
    return () => {
      revokePendingPreviews(imageItemsRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery((current) => {
        if (current !== queryInput.trim()) {
          setPage(1);
        }
        return queryInput.trim();
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [queryInput]);

  useEffect(() => {
    if (isEditorOpen) {
      editorTitleRef.current?.focus();
    }
  }, [isEditorOpen, editingId]);

  const applySuccess = useCallback((result: PaginatedProductsSuccess) => {
    setLoadError("");
    setProducts(result.products);
    setCounts(result.counts);
    setTotalCount(result.totalCount);
    setFilteredCount(result.filteredCount);
    setTotalPages(result.totalPages);
    setStatusSelections(
      Object.fromEntries(
        result.products.map((product) => [product.id, product.status]),
      ),
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void requestAdminProducts(
      {
        page,
        pageSize: PAGE_SIZE,
        q: debouncedQuery,
        status: statusFilter,
        sort: sortOrder,
      },
      controller.signal,
    ).then((result) => {
      if (controller.signal.aborted) {
        return;
      }
      if ("error" in result) {
        setLoadError(result.error);
      } else {
        applySuccess(result);
        if (page > result.totalPages) {
          setPage(result.totalPages);
        }
      }
      setIsLoading(false);
      setIsRefreshing(false);
    });
    return () => controller.abort();
  }, [applySuccess, debouncedQuery, page, reloadNonce, sortOrder, statusFilter]);

  function refreshProducts() {
    setIsRefreshing(true);
    setReloadNonce((current) => current + 1);
  }

  function closeEditor() {
    revokePendingPreviews(draft.imageItems);
    setEditingId(null);
    setIsEditorOpen(false);
    setDraft(initialDraft);
  }

  function startCreate() {
    revokePendingPreviews(draft.imageItems);
    setEditingId(null);
    setIsEditorOpen(true);
    setDraft(initialDraft);
    setActionError("");
    setFeedback("");
  }

  function startEdit(product: AdminProduct) {
    revokePendingPreviews(draft.imageItems);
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

  async function uploadPendingFiles(
    items: ProductImageDraftItem[],
  ): Promise<ProductImageDraftItem[] | null> {
    const pendingEntries = items
      .map((item, index) => ({ item, index }))
      .filter(
        (
          entry,
        ): entry is {
          item: Extract<ProductImageDraftItem, { kind: "file" }>;
          index: number;
        } => entry.item.kind === "file",
      );

    if (pendingEntries.length === 0) {
      return items;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !publishableKey) {
      setActionError(
        "Supabase Storage configuration is missing in this environment. Paste HTTPS image URLs instead.",
      );
      return null;
    }

    setIsUploadingImages(true);
    setUploadProgress({ completed: 0, total: pendingEntries.length });
    try {
      const prepareResponse = await fetch("/api/admin/product-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: pendingEntries.map((entry) => ({
            mimeType: entry.item.mimeType,
            sizeBytes: entry.item.sizeBytes,
            headerHex: entry.item.headerHex,
          })),
        }),
      });

      const prepareResult: unknown = await prepareResponse.json();
      if (
        !prepareResponse.ok ||
        !prepareResult ||
        typeof prepareResult !== "object" ||
        !("uploads" in prepareResult) ||
        !Array.isArray(prepareResult.uploads) ||
        prepareResult.uploads.length !== pendingEntries.length
      ) {
        setActionError(
          prepareResult &&
            typeof prepareResult === "object" &&
            "error" in prepareResult &&
            typeof prepareResult.error === "string"
            ? prepareResult.error
            : "Selected photos could not be prepared for upload.",
        );
        return null;
      }

      const storageClient = createClient(supabaseUrl, publishableKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }).storage.from(PRODUCT_IMAGES_BUCKET);

      const resolved = [...items];
      let uploadedCount = 0;

      for (let i = 0; i < pendingEntries.length; i++) {
        const entry = pendingEntries[i];
        const target = prepareResult.uploads[i] as
          | {
              path?: unknown;
              token?: unknown;
              publicUrl?: unknown;
              mimeType?: unknown;
            }
          | undefined;

        if (
          !target ||
          typeof target.path !== "string" ||
          typeof target.token !== "string" ||
          typeof target.publicUrl !== "string" ||
          typeof target.mimeType !== "string"
        ) {
          setDraft((current) => ({ ...current, imageItems: resolved }));
          setActionError("The upload service returned an invalid upload token.");
          return null;
        }

        const typedBlob = entry.item.file.slice(
          0,
          entry.item.file.size,
          target.mimeType,
        );
        const { error: uploadError } = await storageClient.uploadToSignedUrl(
          target.path,
          target.token,
          typedBlob,
          {
            contentType: target.mimeType,
            cacheControl: "31536000",
          },
        );

        if (uploadError) {
          setDraft((current) => ({ ...current, imageItems: resolved }));
          const message = uploadError.message.toLowerCase();
          const bucketHint =
            message.includes("bucket") ||
            message.includes("not found") ||
            message.includes("policy") ||
            message.includes("row-level security");
          const partialPrefix =
            uploadedCount > 0
              ? `Uploaded ${uploadedCount} of ${pendingEntries.length} photos, but "${entry.item.file.name}" failed: `
              : `"${entry.item.file.name}" failed to upload: `;
          setActionError(
            bucketHint
              ? `${partialPrefix}Storage bucket or upload policy is not active yet. Apply the proposed Supabase Storage migration or paste HTTPS image URLs.`
              : `${partialPrefix}${uploadError.message}. Retry or remove the failed photo.`,
          );
          return null;
        }

        URL.revokeObjectURL(entry.item.previewUrl);
        resolved[entry.index] = {
          id: `uploaded-${crypto.randomUUID()}`,
          kind: "url",
          url: target.publicUrl,
        };
        uploadedCount += 1;
        setUploadProgress({ completed: uploadedCount, total: pendingEntries.length });
      }

      setDraft((current) => ({ ...current, imageItems: resolved }));
      return resolved;
    } catch {
      setActionError("The image upload service could not be reached.");
      return null;
    } finally {
      setIsUploadingImages(false);
      setUploadProgress(null);
    }
  }

  async function handleManualUploadPending() {
    setActionError("");
    setFeedback("");
    const uploaded = await uploadPendingFiles(draft.imageItems);
    if (uploaded) {
      setFeedback("Pending photos uploaded and ready to save.");
    }
  }

  function validateProductDraft(
    currentDraft: ProductDraft,
    imageCount: number,
  ): string | null {
    if (!currentDraft.name.trim()) {
      return "Enter a product name.";
    }
    if (!currentDraft.brand.trim()) {
      return "Enter a brand name.";
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(currentDraft.slug.trim())) {
      return "URL slug must use lowercase letters, numbers, and hyphens only.";
    }
    if (!currentDraft.sku.trim()) {
      return "Enter a unique SKU.";
    }
    const sizeEu = Number(currentDraft.sizeEu);
    if (!Number.isSafeInteger(sizeEu) || sizeEu < 1 || sizeEu > 60) {
      return "EU size must be a whole number between 1 and 60.";
    }
    const priceVnd = Number(currentDraft.priceVnd);
    if (!Number.isSafeInteger(priceVnd) || priceVnd < 0) {
      return "Price (VND) must be a whole number of 0 or greater.";
    }
    if (!currentDraft.description.trim()) {
      return "Enter a product description.";
    }
    if (imageCount < 1 || imageCount > MAX_PRODUCT_IMAGES) {
      return `Add between 1 and ${MAX_PRODUCT_IMAGES} product images.`;
    }
    return null;
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionError("");
    setFeedback("");

    const validationError = validateProductDraft(
      draft,
      draft.imageItems.length,
    );
    if (validationError) {
      setActionError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      const resolvedItems = await uploadPendingFiles(draft.imageItems);
      if (!resolvedItems) {
        return;
      }

      const imageUrls = resolvedItems
        .filter(
          (item): item is Extract<ProductImageDraftItem, { kind: "url" }> =>
            item.kind === "url",
        )
        .map((item) => item.url);

      const payload = {
        slug: draft.slug.trim(),
        sku: draft.sku.trim(),
        name: draft.name.trim(),
        brand: draft.brand.trim(),
        sizeEu: Number(draft.sizeEu),
        conditionGrade: draft.conditionGrade,
        defects: draft.defects.trim(),
        description: draft.description.trim(),
        priceVnd: Number(draft.priceVnd),
        isPublished: draft.isPublished,
        imageUrls,
      };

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
          result &&
            typeof result === "object" &&
            "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "The product could not be saved.",
        );
        return;
      }

      setFeedback(editingId ? "Product updated." : "Product created.");
      closeEditor();
      refreshProducts();
    } catch {
      setActionError("The product service could not be reached.");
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
          result &&
            typeof result === "object" &&
            "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "Publish status could not be changed.",
        );
        return;
      }
      setFeedback(
        product.isPublished
          ? `${product.name} unpublished from the storefront.`
          : `${product.name} published to the storefront.`,
      );
      refreshProducts();
    } catch {
      setActionError("The product service could not be reached.");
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
        `Change "${product.name}" status to "${status}"?`,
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
          result &&
            typeof result === "object" &&
            "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "Product status could not be changed.",
        );
        return;
      }
      setFeedback(`${product.name} status updated to ${status}.`);
      refreshProducts();
    } catch {
      setActionError("The product service could not be reached.");
    } finally {
      setBusyProductId(null);
    }
  }

  const rangeStart = filteredCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, filteredCount);

  return (
    <section className="admin-page" aria-labelledby="admin-products-title">
      <div className="admin-page-heading admin-heading-row">
        <div>
          <p className="eyebrow">CATALOG · INVENTORY MANAGEMENT</p>
          <h1 id="admin-products-title">Products.</h1>
          <p>Create, edit, photograph and publish single-pair sneakers.</p>
        </div>
        <button className="button button-lime" onClick={startCreate} type="button">
          Add product <span aria-hidden="true">+</span>
        </button>
      </div>

      {feedback ? (
        <p className="admin-feedback" role="status">
          {feedback}
        </p>
      ) : null}
      {actionError ? (
        <p className="admin-form-error" role="alert">
          {actionError}
        </p>
      ) : null}

      {isEditorOpen ? (
        <form className="admin-editor" noValidate onSubmit={saveProduct}>
          <div className="admin-editor-heading">
            <h2 ref={editorTitleRef} tabIndex={-1}>
              {editingId ? "Edit product" : "New product"}
            </h2>
            <button
              className="admin-text-button"
              onClick={closeEditor}
              type="button"
            >
              Close editor
            </button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label htmlFor="product-name">
                Name <span aria-hidden="true">*</span>
              </label>
              <input
                disabled={isSaving}
                id="product-name"
                maxLength={160}
                onChange={(e) => updateDraft("name", e.target.value)}
                required
                value={draft.name}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-brand">
                Brand <span aria-hidden="true">*</span>
              </label>
              <input
                disabled={isSaving}
                id="product-brand"
                maxLength={100}
                onChange={(e) => updateDraft("brand", e.target.value)}
                required
                value={draft.brand}
              />
            </div>
            <div className="admin-form-field">
              <div className="admin-label-row">
                <label htmlFor="product-slug">
                  URL slug <span aria-hidden="true">*</span>
                </label>
                {!editingId ? (
                  <button
                    className="admin-text-button"
                    disabled={isSaving || !draft.name.trim()}
                    onClick={() =>
                      updateDraft("slug", slugifyProductName(draft.name))
                    }
                    type="button"
                  >
                    Generate from name
                  </button>
                ) : null}
              </div>
              <input
                disabled={isSaving}
                id="product-slug"
                maxLength={160}
                onChange={(e) => updateDraft("slug", e.target.value)}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                placeholder="e.g. nike-air-yeezy-2-sp-red-october"
                required
                value={draft.slug}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-sku">
                SKU <span aria-hidden="true">*</span>
              </label>
              <input
                disabled={isSaving}
                id="product-sku"
                maxLength={80}
                onChange={(e) => updateDraft("sku", e.target.value)}
                placeholder="e.g. KICKSY-REAL-002"
                required
                value={draft.sku}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-size">
                EU size <span aria-hidden="true">*</span>
              </label>
              <input
                disabled={isSaving}
                id="product-size"
                max="60"
                min="1"
                onChange={(e) => updateDraft("sizeEu", e.target.value)}
                required
                type="number"
                value={draft.sizeEu}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-condition">
                Condition grade <span aria-hidden="true">*</span>
              </label>
              <select
                disabled={isSaving}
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
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
            <div className="admin-form-field">
              <label htmlFor="product-price">
                Price (VND) <span aria-hidden="true">*</span>
              </label>
              <input
                disabled={isSaving}
                id="product-price"
                min="0"
                onChange={(e) => updateDraft("priceVnd", e.target.value)}
                required
                type="number"
                value={draft.priceVnd}
              />
            </div>
            <div className="admin-form-field admin-field-check">
              <label>
                <input
                  checked={draft.isPublished}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("isPublished", e.target.checked)}
                  type="checkbox"
                />
                Publish product to storefront
              </label>
            </div>
            <div className="admin-form-field admin-field-wide">
              <label htmlFor="product-defects">Condition &amp; wear notes</label>
              <textarea
                disabled={isSaving}
                id="product-defects"
                maxLength={2000}
                onChange={(e) => updateDraft("defects", e.target.value)}
                placeholder="Creasing, outsole wear, box/accessories notes…"
                rows={3}
                value={draft.defects}
              />
            </div>
            <div className="admin-form-field admin-field-wide">
              <label htmlFor="product-description">
                Description <span aria-hidden="true">*</span>
              </label>
              <textarea
                disabled={isSaving}
                id="product-description"
                maxLength={2000}
                onChange={(e) => updateDraft("description", e.target.value)}
                placeholder="Plain text product description (paragraphs supported)."
                required
                rows={4}
                value={draft.description}
              />
            </div>
            <div className="admin-form-field admin-field-wide">
              <AdminProductImagesManager
                isBusy={isSaving || isUploadingImages}
                isUploading={isUploadingImages}
                items={draft.imageItems}
                onChange={(nextItems) => updateDraft("imageItems", nextItems)}
                onUploadPending={handleManualUploadPending}
                uploadProgress={uploadProgress}
              />
            </div>
          </div>
          <div className="admin-editor-submit-row">
            <button
              aria-busy={isSaving}
              className="button button-lime"
              disabled={isSaving || isUploadingImages}
              type="submit"
            >
              {isUploadingImages
                ? uploadProgress
                  ? `Uploading ${Math.min(uploadProgress.completed + 1, uploadProgress.total)} / ${uploadProgress.total}…`
                  : "Uploading photos…"
                : isSaving
                  ? "Saving…"
                  : "Save product"}
            </button>
            <button
              className="admin-secondary-button"
              disabled={isSaving || isUploadingImages}
              onClick={closeEditor}
              type="button"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <div className="admin-controls-bar">
        <div className="admin-toolbar-grid">
          <div className="admin-toolbar">
            <label htmlFor="admin-product-search">Search products</label>
            <div className="admin-search-row">
              <input
                id="admin-product-search"
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder="Name, brand, slug or SKU"
                type="search"
                value={queryInput}
              />
              {queryInput ? (
                <button
                  className="admin-secondary-button admin-clear-btn"
                  onClick={() => {
                    setQueryInput("");
                    setDebouncedQuery("");
                    setPage(1);
                  }}
                  type="button"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          <div className="admin-toolbar admin-sort-field">
            <label htmlFor="admin-product-sort">Sort products</label>
            <select
              id="admin-product-sort"
              onChange={(event) => {
                setSortOrder(event.target.value as ProductSort);
                setPage(1);
              }}
              value={sortOrder}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className="admin-filter-group"
          role="group"
          aria-label="Filter products by status"
        >
          {(Object.keys(productFilterLabels) as ProductFilter[]).map((key) => {
            const active = statusFilter === key;
            return (
              <button
                aria-pressed={active}
                className={`admin-filter-pill ${active ? "is-active" : ""}`}
                key={key}
                onClick={() => {
                  setStatusFilter(key);
                  setPage(1);
                }}
                type="button"
              >
                <span>{productFilterLabels[key]}</span>
                <span className="admin-filter-count">{counts[key]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!isLoading && !loadError && totalCount > 0 ? (
        <p className="admin-results-count" aria-live="polite">
          {filteredCount === 0
            ? `0 matching products (${totalCount} total in catalog)`
            : `Showing ${rangeStart}–${rangeEnd} of ${filteredCount} ${
                filteredCount === 1 ? "product" : "products"
              }${isRefreshing ? " · Updating…" : ""}`}
        </p>
      ) : null}

      {isLoading ? (
        <div aria-busy="true" className="admin-skeleton-list" role="status">
          <span className="visually-hidden">Loading products…</span>
          {Array.from({ length: 3 }, (_, index) => (
            <div className="admin-product-card admin-product-skeleton" key={index}>
              <span className="skeleton-block admin-skeleton-thumb" />
              <div className="admin-skeleton-lines">
                <span className="skeleton-block skeleton-eyebrow" />
                <span className="skeleton-block skeleton-title" />
                <span className="skeleton-block skeleton-subtitle" />
              </div>
              <span className="skeleton-block admin-skeleton-actions" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="admin-empty-state" role="alert">
          <p>{loadError}</p>
          <button
            className="button button-lime"
            onClick={() => {
              setIsLoading(true);
              setLoadError("");
              refreshProducts();
            }}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="admin-empty-state" role="status">
          <h2>
            {totalCount === 0
              ? "No products yet."
              : "No products match the current filters."}
          </h2>
          <p>
            {totalCount === 0
              ? "Add your first sneaker listing to get started."
              : "Try clearing the search query or switching status filter."}
          </p>
          {totalCount === 0 ? (
            <button
              className="button button-lime"
              onClick={startCreate}
              type="button"
            >
              Add product <span aria-hidden="true">+</span>
            </button>
          ) : (
            <button
              className="admin-secondary-button"
              onClick={() => {
                setQueryInput("");
                setDebouncedQuery("");
                setStatusFilter("all");
                setSortOrder("newest");
                setPage(1);
              }}
              type="button"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="admin-product-list" aria-busy={isRefreshing}>
            {products.map((product) => (
              <article className="admin-product-card" key={product.id}>
                <div className="admin-product-media-wrap">
                  {product.imageUrls[0] ? (
                    <div className="admin-product-thumb">
                      <DemoSneakerImage
                        alt={`${product.name} preview`}
                        fallbackLabel={product.sku}
                        src={product.imageUrls[0]}
                      />
                    </div>
                  ) : (
                    <div
                      className="admin-product-thumb admin-product-thumb-empty"
                      aria-hidden="true"
                    >
                      <span>NO IMAGE</span>
                      <small>{product.sku}</small>
                    </div>
                  )}

                  <div className="admin-product-main">
                    <div className="admin-product-toprow">
                      <p className="eyebrow">
                        {product.sku} · {product.imageUrls.length}{" "}
                        {product.imageUrls.length === 1 ? "photo" : "photos"}
                      </p>
                      <div className="admin-product-badges">
                        <span
                          className={`admin-status-pill ${
                            product.isPublished
                              ? "admin-pill-published"
                              : "admin-pill-draft"
                          }`}
                        >
                          {product.isPublished ? "Published" : "Unpublished"}
                        </span>
                        <span
                          className={`admin-status-pill admin-pill-status-${product.status}`}
                        >
                          {product.status === "available"
                            ? "Available"
                            : product.status === "reserved"
                              ? "Reserved"
                              : "Sold"}
                        </span>
                      </div>
                    </div>
                    <h2>
                      {product.isPublished ? (
                        <Link href={`/products/${product.slug}`}>
                          {product.name}
                        </Link>
                      ) : (
                        <span>{product.name}</span>
                      )}
                    </h2>
                    <p>
                      {product.brand} · EU {product.sizeEu} ·{" "}
                      {product.conditionGrade}
                    </p>
                    <strong>{formatPriceVnd(product.priceVnd)}</strong>
                  </div>
                </div>

                <div className="admin-product-actions">
                  <div className="admin-product-action-buttons">
                    <button
                      className="admin-secondary-button admin-edit-button"
                      onClick={() => startEdit(product)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      aria-busy={busyProductId === product.id}
                      className={`admin-secondary-button ${
                        product.isPublished
                          ? "admin-unpublish-button"
                          : "admin-publish-button"
                      }`}
                      disabled={busyProductId === product.id}
                      onClick={() => void togglePublished(product)}
                      type="button"
                    >
                      {busyProductId === product.id
                        ? "Updating…"
                        : product.isPublished
                          ? "Unpublish"
                          : "Publish"}
                    </button>
                  </div>
                  {product.status === "reserved" ? (
                    <p className="admin-action-hint">
                      Reserved status is controlled by its order.
                    </p>
                  ) : (
                    <form
                      className="admin-status-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        void updateStatus(product);
                      }}
                    >
                      <label
                        className="visually-hidden"
                        htmlFor={`product-status-${product.id}`}
                      >
                        Status for {product.name}
                      </label>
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
                      <button
                        className="admin-secondary-button"
                        disabled={
                          busyProductId === product.id ||
                          statusSelections[product.id] === product.status
                        }
                        type="submit"
                      >
                        Update status
                      </button>
                    </form>
                  )}
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="Admin product pagination"
              className="catalog-pagination admin-pagination"
            >
              <button
                className="admin-secondary-button"
                disabled={page <= 1 || isRefreshing}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                type="button"
              >
                ← Previous
              </button>
              <span className="pagination-status">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                className="admin-secondary-button"
                disabled={page >= totalPages || isRefreshing}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                type="button"
              >
                Next →
              </button>
            </nav>
          ) : null}
        </>
      )}

      <p className="admin-disclaimer">
        Storefront checkout runs in simulation mode — no real payments or
        commercial fulfillment take place.
      </p>
    </section>
  );
}
