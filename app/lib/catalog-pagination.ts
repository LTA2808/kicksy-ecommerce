import type { DemoCondition, DemoProduct } from "../types/product";

export const SHOP_PAGE_SIZE = 24;

export type ShopSortOrder = "featured" | "price-asc" | "price-desc";

export type ShopFilterState = {
  q: string;
  brand: string;
  size: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
  sort: ShopSortOrder;
  page: number;
};

export type PaginatedCatalogView = {
  products: DemoProduct[];
  page: number;
  pageSize: number;
  totalCatalogCount: number;
  filteredCount: number;
  totalPages: number;
  availableBrands: string[];
  availableSizes: number[];
};

const validConditions: DemoCondition[] = ["Like New", "Good", "Fair"];

export function isValidCondition(value: string): value is DemoCondition {
  return validConditions.includes(value as DemoCondition);
}

export function sanitizeShopSearchTerm(raw: string): string {
  return raw
    .trim()
    .slice(0, 100)
    .replace(/[,().%_*\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function readSingleParam(
  value: string | string[] | undefined,
): string {
  if (Array.isArray(value)) {
    return typeof value[0] === "string" ? value[0] : "";
  }
  return typeof value === "string" ? value : "";
}

export function parseShopSearchParams(
  raw: Record<string, string | string[] | undefined>,
): ShopFilterState {
  const q = readSingleParam(raw.q).trim().slice(0, 100);
  const brand = readSingleParam(raw.brand).trim().slice(0, 100);
  const rawSize = readSingleParam(raw.size).trim();
  const size =
    /^\d+$/.test(rawSize) && Number(rawSize) >= 1 && Number(rawSize) <= 60
      ? rawSize
      : "";
  const rawCondition = readSingleParam(raw.condition).trim();
  const condition = isValidCondition(rawCondition) ? rawCondition : "";
  const rawMin = readSingleParam(raw.minPrice).trim();
  const minPrice =
    /^\d+$/.test(rawMin) && Number.isSafeInteger(Number(rawMin))
      ? rawMin
      : "";
  const rawMax = readSingleParam(raw.maxPrice).trim();
  const maxPrice =
    /^\d+$/.test(rawMax) && Number.isSafeInteger(Number(rawMax))
      ? rawMax
      : "";
  const rawSort = readSingleParam(raw.sort).trim();
  const sort: ShopSortOrder =
    rawSort === "price-asc" || rawSort === "price-desc" ? rawSort : "featured";
  const rawPage = readSingleParam(raw.page).trim();
  const parsedPage = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  return {
    q,
    brand,
    size,
    condition,
    minPrice,
    maxPrice,
    sort,
    page,
  };
}

/**
 * Pure filtering/sorting/pagination helper shared for development fallback
 * and large-catalog verification tests.
 */
export function filterSortPaginateCatalog(
  products: DemoProduct[],
  filters: ShopFilterState,
  pageSize = SHOP_PAGE_SIZE,
): PaginatedCatalogView {
  const published = products.filter((product) => product.isPublished);
  const availableBrands = [
    ...new Set(published.map((product) => product.brand)),
  ].sort();
  const availableSizes = [
    ...new Set(published.map((product) => product.euSize)),
  ].sort((a, b) => a - b);

  const query = filters.q.trim().toLowerCase();
  const min =
    filters.minPrice === "" ? undefined : Number(filters.minPrice);
  const max =
    filters.maxPrice === "" ? undefined : Number(filters.maxPrice);
  const targetSize =
    filters.size === "" ? undefined : Number(filters.size);

  const filtered = published.filter((product) => {
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query);
    const matchesBrand =
      filters.brand === "" || product.brand === filters.brand;
    const matchesSize =
      targetSize === undefined || product.euSize === targetSize;
    const matchesCondition =
      filters.condition === "" || product.condition === filters.condition;
    const matchesMin = min === undefined || product.priceVnd >= min;
    const matchesMax = max === undefined || product.priceVnd <= max;

    return (
      matchesQuery &&
      matchesBrand &&
      matchesSize &&
      matchesCondition &&
      matchesMin &&
      matchesMax
    );
  });

  const sorted = [...filtered];
  if (filters.sort === "price-asc") {
    sorted.sort((a, b) => a.priceVnd - b.priceVnd);
  } else if (filters.sort === "price-desc") {
    sorted.sort((a, b) => b.priceVnd - a.priceVnd);
  } else {
    // Featured order: available first, then reserved/sold, preserving catalog order
    sorted.sort((a, b) => {
      const aAvail = a.status === "available" ? 0 : 1;
      const bAvail = b.status === "available" ? 0 : 1;
      return aAvail - bAvail;
    });
  }

  const filteredCount = sorted.length;
  const totalPages = Math.max(1, Math.ceil(filteredCount / pageSize));
  const page = Math.min(Math.max(1, filters.page), totalPages);
  const start = (page - 1) * pageSize;
  const pageItems = sorted.slice(start, start + pageSize).map((item, idx) => ({
    ...item,
    number: String(start + idx + 1).padStart(2, "0"),
  }));

  return {
    products: pageItems,
    page,
    pageSize,
    totalCatalogCount: published.length,
    filteredCount,
    totalPages,
    availableBrands,
    availableSizes,
  };
}
