import "server-only";

import { cache } from "react";
import { demoProducts } from "../../data/demo-products";
import type {
  CartProductSummary,
  DemoCondition,
  DemoImage,
  DemoProduct,
  ProductStatus,
} from "../../types/product";
import type {
  CartCatalogResult,
  CatalogResult,
  CatalogSource,
} from "../../types/catalog";
import {
  filterSortPaginateCatalog,
  isValidCondition,
  sanitizeShopSearchTerm,
  SHOP_PAGE_SIZE,
  type PaginatedCatalogView,
  type ShopFilterState,
} from "../catalog-pagination";
import { selectFeaturedProducts } from "../catalog-featured";
import type { Database } from "./database.types";
import { createPublicSupabaseClient } from "./server";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductImageRow = Database["public"]["Tables"]["product_images"]["Row"];

const tones: DemoProduct["tone"][] = ["sand", "rose", "blue", "green"];
const validConditions: DemoCondition[] = ["Like New", "Good", "Fair"];
const validStatuses: ProductStatus[] = ["available", "reserved", "sold"];

function isCondition(value: string): value is DemoCondition {
  return validConditions.includes(value as DemoCondition);
}

function isProductStatus(value: string): value is ProductStatus {
  return validStatuses.includes(value as ProductStatus);
}

function isSafeImageUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function getDevelopmentFallback(notice: string, limit?: number): CatalogResult {
  if (process.env.NODE_ENV === "development") {
    const products =
      limit !== undefined ? selectFeaturedProducts(demoProducts, limit) : demoProducts;
    return {
      products,
      source: "development-fallback",
      notice: `${notice} Showing development-only sample listings.`,
    };
  }

  return {
    products: [],
    source: "unavailable",
    notice: "The product catalog is temporarily unavailable.",
  };
}

function mapProduct(
  row: ProductRow,
  imageRows: ProductImageRow[],
  index: number,
): DemoProduct | null {
  const priceVnd = Number(row.price_vnd);
  const images: DemoImage[] = imageRows
    .filter((image) => isSafeImageUrl(image.image_url))
    .map((image) => ({
      src: image.image_url,
      alt: `Illustrative demo image for ${row.name}; not a verified product photo.`,
    }));

  if (
    !row.id ||
    !row.sku ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug) ||
    !row.name.trim() ||
    !row.brand.trim() ||
    !Number.isSafeInteger(row.size_eu) ||
    row.size_eu < 1 ||
    row.size_eu > 60 ||
    !Number.isSafeInteger(priceVnd) ||
    priceVnd < 0 ||
    !isCondition(row.condition_grade) ||
    !isProductStatus(row.status) ||
    !row.description.trim() ||
    row.is_published !== true ||
    row.is_demo !== true ||
    images.length === 0
  ) {
    return null;
  }

  const stockStatus =
    row.status === "available"
      ? "Available in this demo simulation only; no real stock."
      : `Unavailable in this demo simulation (${row.status}); not a real stock status.`;

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    number: String(index + 1).padStart(2, "0"),
    name: row.name,
    brand: row.brand,
    category: `${row.condition_grade.toUpperCase()} · EU ${row.size_eu} · DEMO`,
    color: "Illustrative reference only · demo",
    euSize: row.size_eu,
    priceVnd,
    condition: row.condition_grade,
    wearDescription: row.defects,
    description: row.description,
    stockStatus,
    status: row.status,
    isPublished: row.is_published,
    isDemo: row.is_demo,
    demoCartEnabled: row.status === "available",
    details: [
      { label: "Demo SKU", value: row.sku },
      { label: "Size", value: `EU ${row.size_eu} (demo)` },
      { label: "Condition grade", value: `${row.condition_grade} (demo)` },
      { label: "Description", value: row.description },
    ],
    images,
    tone: tones[index % tones.length],
  };
}

const fetchCatalogProductsCached = cache(
  async (slugKey: string, idsKey: string): Promise<CatalogResult> => {
    const slug = slugKey || undefined;
    const ids = idsKey ? idsKey.split(",") : undefined;
    if (ids && ids.length === 0) {
      return { products: [], source: "supabase" };
    }

    let supabase: ReturnType<typeof createPublicSupabaseClient>;
    try {
      supabase = createPublicSupabaseClient();
    } catch {
      return getDevelopmentFallback(
        "Supabase configuration is invalid or unavailable.",
      );
    }

    if (!supabase) {
      return getDevelopmentFallback("Supabase is not configured.");
    }

    try {
      let productQuery = supabase
        .from("products")
        .select(
          "id,slug,sku,name,brand,size_eu,condition_grade,defects,description,price_vnd,status,is_published,is_demo,created_at,updated_at",
        )
        .eq("is_published", true)
        .eq("is_demo", true);

      if (slug) {
        productQuery = productQuery.eq("slug", slug);
      }
      if (ids) {
        productQuery = productQuery.in("id", ids);
      }

      const { data: productRows, error: productError } = await productQuery
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .limit(ids || slug ? 100 : 1000);

      if (productError || !productRows) {
        return getDevelopmentFallback(
          "The Supabase catalog could not be loaded.",
        );
      }
      if (productRows.length === 0) {
        return { products: [], source: "supabase" };
      }

      const { data: imageRows, error: imageError } = await supabase
        .from("product_images")
        .select("id,product_id,image_url,sort_order")
        .in(
          "product_id",
          productRows.map((product) => product.id),
        )
        .order("sort_order", { ascending: true });

      if (imageError || !imageRows) {
        return getDevelopmentFallback(
          "The Supabase product images could not be loaded.",
        );
      }

      const imagesByProduct = new Map<string, ProductImageRow[]>();
      for (const image of imageRows) {
        const currentImages = imagesByProduct.get(image.product_id) ?? [];
        currentImages.push(image);
        imagesByProduct.set(image.product_id, currentImages);
      }

      let invalidCount = 0;
      const products = productRows.flatMap((row, index) => {
        const product = mapProduct(
          row,
          imagesByProduct.get(row.id) ?? [],
          index,
        );
        if (!product) {
          invalidCount += 1;
          return [];
        }
        return [product];
      });

      return {
        products,
        source: "supabase",
        notice:
          invalidCount > 0
            ? `${invalidCount} invalid or incomplete listing(s) were omitted.`
            : undefined,
      };
    } catch {
      return getDevelopmentFallback(
        "The Supabase catalog could not be reached.",
      );
    }
  },
);

export async function getCatalogProducts(options?: {
  slug?: string;
  ids?: string[];
}): Promise<CatalogResult> {
  if (options?.ids && options.ids.length === 0) {
    return { products: [], source: "supabase" };
  }
  const slugKey = options?.slug ?? "";
  const idsKey = options?.ids ? [...options.ids].sort().join(",") : "";
  return fetchCatalogProductsCached(slugKey, idsKey);
}

function getCartDevelopmentFallback(notice: string): CartCatalogResult {
  if (process.env.NODE_ENV === "development") {
    return {
      products: demoProducts.map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        euSize: product.euSize,
        condition: product.condition,
        priceVnd: product.priceVnd,
        status: product.status,
        demoCartEnabled: product.demoCartEnabled,
        tone: product.tone,
        image: product.images[0],
      })),
      source: "development-fallback",
      notice: `${notice} Showing development-only sample listings.`,
    };
  }

  return {
    products: [],
    source: "unavailable",
    notice: "The product catalog is temporarily unavailable.",
  };
}

const fetchCartCatalogProductsCached = cache(
  async (): Promise<CartCatalogResult> => {
    let supabase: ReturnType<typeof createPublicSupabaseClient>;
    try {
      supabase = createPublicSupabaseClient();
    } catch {
      return getCartDevelopmentFallback(
        "Supabase configuration is invalid or unavailable.",
      );
    }

    if (!supabase) {
      return getCartDevelopmentFallback("Supabase is not configured.");
    }

    try {
      const { data: productRows, error: productError } = await supabase
        .from("products")
        .select(
          "id,slug,sku,name,brand,size_eu,condition_grade,price_vnd,status,is_published,is_demo",
        )
        .eq("is_published", true)
        .eq("is_demo", true)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .limit(1000);

      if (productError || !productRows) {
        return getCartDevelopmentFallback(
          "The Supabase catalog could not be loaded.",
        );
      }
      if (productRows.length === 0) {
        return { products: [], source: "supabase" };
      }

      const { data: imageRows, error: imageError } = await supabase
        .from("product_images")
        .select("product_id,image_url,sort_order")
        .in(
          "product_id",
          productRows.map((product) => product.id),
        )
        .order("sort_order", { ascending: true });

      if (imageError || !imageRows) {
        return getCartDevelopmentFallback(
          "The Supabase product images could not be loaded.",
        );
      }

      const coverByProduct = new Map<string, string>();
      for (const image of imageRows) {
        if (!coverByProduct.has(image.product_id) && isSafeImageUrl(image.image_url)) {
          coverByProduct.set(image.product_id, image.image_url);
        }
      }

      let invalidCount = 0;
      const products: CartProductSummary[] = productRows.flatMap((row, index) => {
        const priceVnd = Number(row.price_vnd);
        const coverUrl = coverByProduct.get(row.id);
        if (
          !row.id ||
          !row.sku ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug) ||
          !row.name.trim() ||
          !row.brand.trim() ||
          !Number.isSafeInteger(row.size_eu) ||
          row.size_eu < 1 ||
          row.size_eu > 60 ||
          !Number.isSafeInteger(priceVnd) ||
          priceVnd < 0 ||
          !isCondition(row.condition_grade) ||
          !isProductStatus(row.status) ||
          row.is_published !== true ||
          row.is_demo !== true ||
          !coverUrl
        ) {
          invalidCount += 1;
          return [];
        }

        return [
          {
            id: row.id,
            slug: row.slug,
            name: row.name,
            brand: row.brand,
            euSize: row.size_eu,
            condition: row.condition_grade,
            priceVnd,
            status: row.status,
            demoCartEnabled: row.status === "available",
            tone: tones[index % tones.length],
            image: {
              src: coverUrl,
              alt: `Product image for ${row.name}`,
            },
          },
        ];
      });

      return {
        products,
        source: "supabase",
        notice:
          invalidCount > 0
            ? `${invalidCount} invalid or incomplete listing(s) were omitted.`
            : undefined,
      };
    } catch {
      return getCartDevelopmentFallback(
        "The Supabase catalog could not be reached.",
      );
    }
  },
);

export async function getCartCatalogProducts(): Promise<CartCatalogResult> {
  return fetchCartCatalogProductsCached();
}

const fetchFeaturedCatalogProductsCached = cache(
  async (limit: number): Promise<CatalogResult> => {
    if (limit <= 0) {
      return { products: [], source: "supabase" };
    }

    let supabase: ReturnType<typeof createPublicSupabaseClient>;
    try {
      supabase = createPublicSupabaseClient();
    } catch {
      return getDevelopmentFallback(
        "Supabase configuration is invalid or unavailable.",
        limit,
      );
    }

    if (!supabase) {
      return getDevelopmentFallback("Supabase is not configured.", limit);
    }

    try {
      const { data: productRows, error: productError } = await supabase
        .from("products")
        .select(
          "id,slug,sku,name,brand,size_eu,condition_grade,defects,description,price_vnd,status,is_published,is_demo,created_at,updated_at",
        )
        .eq("is_published", true)
        .eq("is_demo", true)
        .order("status", { ascending: true })
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .limit(limit);

      if (productError || !productRows) {
        return getDevelopmentFallback(
          "The Supabase catalog could not be loaded.",
          limit,
        );
      }
      if (productRows.length === 0) {
        return { products: [], source: "supabase" };
      }

      const { data: imageRows, error: imageError } = await supabase
        .from("product_images")
        .select("id,product_id,image_url,sort_order")
        .in(
          "product_id",
          productRows.map((product) => product.id),
        )
        .order("sort_order", { ascending: true });

      if (imageError || !imageRows) {
        return getDevelopmentFallback(
          "The Supabase product images could not be loaded.",
          limit,
        );
      }

      const imagesByProduct = new Map<string, ProductImageRow[]>();
      for (const image of imageRows) {
        const currentImages = imagesByProduct.get(image.product_id) ?? [];
        currentImages.push(image);
        imagesByProduct.set(image.product_id, currentImages);
      }

      const products = productRows.flatMap((row, index) => {
        const product = mapProduct(
          row,
          imagesByProduct.get(row.id) ?? [],
          index,
        );
        return product ? [product] : [];
      });

      return {
        products,
        source: "supabase",
      };
    } catch {
      return getDevelopmentFallback(
        "The Supabase catalog could not be reached.",
        limit,
      );
    }
  },
);

export async function getFeaturedCatalogProducts(
  limit = 4,
): Promise<CatalogResult> {
  return fetchFeaturedCatalogProductsCached(limit);
}

export type PaginatedCatalogResult = PaginatedCatalogView & {
  source: CatalogSource;
  notice?: string;
};

function getPaginatedFallback(
  filters: ShopFilterState,
  pageSize: number,
  notice: string,
): PaginatedCatalogResult {
  if (process.env.NODE_ENV === "development") {
    return {
      ...filterSortPaginateCatalog(demoProducts, filters, pageSize),
      source: "development-fallback",
      notice: `${notice} Showing development-only sample listings.`,
    };
  }

  return {
    products: [],
    page: 1,
    pageSize,
    totalCatalogCount: 0,
    filteredCount: 0,
    totalPages: 1,
    availableBrands: [],
    availableSizes: [],
    source: "unavailable",
    notice: "The product catalog is temporarily unavailable.",
  };
}

const fetchPaginatedCatalogProductsCached = cache(
  async (
    q: string,
    brand: string,
    size: string,
    condition: string,
    minPrice: string,
    maxPrice: string,
    sort: ShopFilterState["sort"],
    page: number,
    pageSize: number,
  ): Promise<PaginatedCatalogResult> => {
    const filters: ShopFilterState = {
      q,
      brand,
      size,
      condition,
      minPrice,
      maxPrice,
      sort,
      page,
    };
    return loadPaginatedCatalogProductsImpl(filters, pageSize);
  },
);

export async function getPaginatedCatalogProducts(
  filters: ShopFilterState,
  pageSize = SHOP_PAGE_SIZE,
): Promise<PaginatedCatalogResult> {
  return fetchPaginatedCatalogProductsCached(
    filters.q,
    filters.brand,
    filters.size,
    filters.condition,
    filters.minPrice,
    filters.maxPrice,
    filters.sort,
    filters.page,
    pageSize,
  );
}

async function loadPaginatedCatalogProductsImpl(
  filters: ShopFilterState,
  pageSize: number,
): Promise<PaginatedCatalogResult> {
  let supabase: ReturnType<typeof createPublicSupabaseClient>;
  try {
    supabase = createPublicSupabaseClient();
  } catch {
    return getPaginatedFallback(
      filters,
      pageSize,
      "Supabase configuration is invalid or unavailable.",
    );
  }

  if (!supabase) {
    return getPaginatedFallback(
      filters,
      pageSize,
      "Supabase is not configured.",
    );
  }

  const client = supabase;
  const searchTerm = sanitizeShopSearchTerm(filters.q);

  function buildFilteredQuery(from: number, to: number) {
    let query = client
      .from("products")
      .select(
        "id,slug,sku,name,brand,size_eu,condition_grade,defects,description,price_vnd,status,is_published,is_demo,created_at,updated_at",
        { count: "exact" },
      )
      .eq("is_published", true)
      .eq("is_demo", true);

    if (searchTerm) {
      const pattern = `%${searchTerm}%`;
      query = query.or(`name.ilike.${pattern},brand.ilike.${pattern}`);
    }
    if (filters.brand) {
      query = query.eq("brand", filters.brand);
    }
    if (filters.size) {
      query = query.eq("size_eu", Number(filters.size));
    }
    if (isValidCondition(filters.condition)) {
      query = query.eq("condition_grade", filters.condition);
    }
    if (filters.minPrice !== "") {
      query = query.gte("price_vnd", Number(filters.minPrice));
    }
    if (filters.maxPrice !== "") {
      query = query.lte("price_vnd", Number(filters.maxPrice));
    }

    if (filters.sort === "price-asc") {
      query = query
        .order("price_vnd", { ascending: true })
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
    } else if (filters.sort === "price-desc") {
      query = query
        .order("price_vnd", { ascending: false })
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
    } else {
      query = query
        .order("status", { ascending: true })
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
    }

    return query.range(from, to);
  }

  try {
    const startOffset = (filters.page - 1) * pageSize;
    const [facetsRes, pageRes] = await Promise.all([
      client
        .from("products")
        .select("brand,size_eu")
        .eq("is_published", true)
        .eq("is_demo", true)
        .range(0, 999),
      buildFilteredQuery(startOffset, startOffset + pageSize - 1),
    ]);

    if (facetsRes.error || pageRes.error || !facetsRes.data || !pageRes.data) {
      return getPaginatedFallback(
        filters,
        pageSize,
        "The Supabase catalog could not be loaded.",
      );
    }

    const availableBrands = [
      ...new Set(facetsRes.data.map((row) => row.brand.trim()).filter(Boolean)),
    ].sort();
    const availableSizes = [
      ...new Set(
        facetsRes.data
          .map((row) => row.size_eu)
          .filter((size) => Number.isSafeInteger(size) && size >= 1 && size <= 60),
      ),
    ].sort((a, b) => a - b);

    const totalCatalogCount = facetsRes.data.length;
    const filteredCount = pageRes.count ?? pageRes.data.length;
    const totalPages = Math.max(1, Math.ceil(filteredCount / pageSize));
    const effectivePage = Math.min(filters.page, totalPages);

    let productRows = pageRes.data;
    if (effectivePage !== filters.page && filteredCount > 0) {
      const clampedStart = (effectivePage - 1) * pageSize;
      const clampedRes = await buildFilteredQuery(
        clampedStart,
        clampedStart + pageSize - 1,
      );
      if (clampedRes.error || !clampedRes.data) {
        return getPaginatedFallback(
          filters,
          pageSize,
          "The Supabase catalog could not be loaded.",
        );
      }
      productRows = clampedRes.data;
    }

    if (productRows.length === 0) {
      return {
        products: [],
        page: effectivePage,
        pageSize,
        totalCatalogCount,
        filteredCount,
        totalPages,
        availableBrands,
        availableSizes,
        source: "supabase",
      };
    }

    const { data: imageRows, error: imageError } = await client
      .from("product_images")
      .select("id,product_id,image_url,sort_order")
      .in(
        "product_id",
        productRows.map((product) => product.id),
      )
      .order("sort_order", { ascending: true });

    if (imageError || !imageRows) {
      return getPaginatedFallback(
        filters,
        pageSize,
        "The Supabase product images could not be loaded.",
      );
    }

    const imagesByProduct = new Map<string, ProductImageRow[]>();
    for (const image of imageRows) {
      const currentImages = imagesByProduct.get(image.product_id) ?? [];
      currentImages.push(image);
      imagesByProduct.set(image.product_id, currentImages);
    }

    const rowOffset = (effectivePage - 1) * pageSize;
    let invalidCount = 0;
    const products = productRows.flatMap((row, index) => {
      const product = mapProduct(
        row,
        imagesByProduct.get(row.id) ?? [],
        rowOffset + index,
      );
      if (!product) {
        invalidCount += 1;
        return [];
      }
      return [product];
    });

    return {
      products,
      page: effectivePage,
      pageSize,
      totalCatalogCount,
      filteredCount,
      totalPages,
      availableBrands,
      availableSizes,
      source: "supabase",
      notice:
        invalidCount > 0
          ? `${invalidCount} invalid or incomplete listing(s) were omitted.`
          : undefined,
    };
  } catch {
    return getPaginatedFallback(
      filters,
      pageSize,
      "The Supabase catalog could not be reached.",
    );
  }
}
