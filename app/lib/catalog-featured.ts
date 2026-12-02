import type { DemoProduct } from "../types/product";

/**
 * Selects published catalog products deterministically, prioritizing available inventory
 * while preserving the existing catalog order (created_at ascending from Supabase).
 */
export function selectFeaturedProducts(
  products: DemoProduct[],
  limit = 4,
): DemoProduct[] {
  if (limit <= 0) {
    return [];
  }

  const published = products.filter((product) => product.isPublished);
  const available = published.filter(
    (product) => product.status === "available",
  );
  const unavailable = published.filter(
    (product) => product.status !== "available",
  );

  return [...available, ...unavailable].slice(0, limit);
}

/**
 * Selects a single deterministic spotlight product from published catalog items,
 * preferring available inventory when present.
 */
export function selectCampaignFeaturedProduct(
  products: DemoProduct[],
): DemoProduct | null {
  return selectFeaturedProducts(products, 1)[0] ?? null;
}
