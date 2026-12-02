import "server-only";

import { demoProducts } from "../../data/demo-products";
import type {
  DemoCondition,
  DemoImage,
  DemoProduct,
  ProductStatus,
} from "../../types/product";
import type { CatalogResult } from "../../types/catalog";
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

function getDevelopmentFallback(notice: string): CatalogResult {
  if (process.env.NODE_ENV === "development") {
    return {
      products: demoProducts,
      source: "development-fallback",
      notice: `${notice} Showing fictional development-only demo listings.`,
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

export async function getCatalogProducts(options?: {
  slug?: string;
  ids?: string[];
}): Promise<CatalogResult> {
  if (options?.ids && options.ids.length === 0) {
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

    if (options?.slug) {
      productQuery = productQuery.eq("slug", options.slug);
    }
    if (options?.ids) {
      productQuery = productQuery.in("id", options.ids);
    }

    const { data: productRows, error: productError } = await productQuery
      .order("created_at", { ascending: true })
      .limit(100);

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
          ? `${invalidCount} invalid or incomplete demo listing(s) were omitted.`
          : undefined,
    };
  } catch {
    return getDevelopmentFallback(
      "The Supabase catalog could not be reached.",
    );
  }
}
