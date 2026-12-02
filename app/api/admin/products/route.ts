import {
  adminJson,
  hasSameOrigin,
  readAdminJson,
  requireAdminApi,
} from "../../../lib/admin/api";
import { parseAdminProductInput } from "../../../lib/admin/product-input";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 50;

type AdminSortKey =
  | "newest"
  | "oldest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "size-asc";

type AdminStatusFilter =
  | "all"
  | "available"
  | "reserved"
  | "sold"
  | "unpublished";

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value || !/^\d+$/.test(value)) {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : fallback;
}

function parseStatusFilter(value: string | null): AdminStatusFilter {
  if (
    value === "available" ||
    value === "reserved" ||
    value === "sold" ||
    value === "unpublished"
  ) {
    return value;
  }
  return "all";
}

function parseSortKey(value: string | null): AdminSortKey {
  if (
    value === "oldest" ||
    value === "price-asc" ||
    value === "price-desc" ||
    value === "name-asc" ||
    value === "size-asc"
  ) {
    return value;
  }
  return "newest";
}

function sanitizeSearchTerm(raw: string | null): string {
  if (!raw) {
    return "";
  }
  return raw
    .trim()
    .slice(0, 100)
    .replace(/[,().%_*\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const sortOrders: Record<
  AdminSortKey,
  { column: "created_at" | "price_vnd" | "name" | "size_eu"; ascending: boolean }
> = {
  newest: { column: "created_at", ascending: false },
  oldest: { column: "created_at", ascending: true },
  "price-asc": { column: "price_vnd", ascending: true },
  "price-desc": { column: "price_vnd", ascending: false },
  "name-asc": { column: "name", ascending: true },
  "size-asc": { column: "size_eu", ascending: true },
};

export async function GET(request: Request) {
  const guarded = await requireAdminApi();
  if (!guarded.ok) {
    return guarded.response;
  }

  const url = new URL(request.url);
  const requestedPage = parsePositiveInt(url.searchParams.get("page"), 1);
  const pageSize = Math.min(
    parsePositiveInt(url.searchParams.get("pageSize"), DEFAULT_PAGE_SIZE),
    MAX_PAGE_SIZE,
  );
  const statusFilter = parseStatusFilter(url.searchParams.get("status"));
  const sortKey = parseSortKey(url.searchParams.get("sort"));
  const searchTerm = sanitizeSearchTerm(url.searchParams.get("q"));
  const supabase = guarded.access.supabase;

  const [allCountRes, availCountRes, reservedCountRes, soldCountRes, unpubCountRes] =
    await Promise.all([
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_demo", true),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_demo", true)
        .eq("status", "available"),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_demo", true)
        .eq("status", "reserved"),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_demo", true)
        .eq("status", "sold"),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_demo", true)
        .eq("is_published", false),
    ]);

  if (
    allCountRes.error ||
    availCountRes.error ||
    reservedCountRes.error ||
    soldCountRes.error ||
    unpubCountRes.error
  ) {
    return adminJson({ error: "Products could not be loaded." }, 502);
  }

  const counts = {
    all: allCountRes.count ?? 0,
    available: availCountRes.count ?? 0,
    reserved: reservedCountRes.count ?? 0,
    sold: soldCountRes.count ?? 0,
    unpublished: unpubCountRes.count ?? 0,
  };

  let query = supabase
    .from("products")
    .select(
      "id,slug,sku,name,brand,size_eu,condition_grade,defects,description,price_vnd,status,is_published",
      { count: "exact" },
    )
    .eq("is_demo", true);

  if (statusFilter === "unpublished") {
    query = query.eq("is_published", false);
  } else if (statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  if (searchTerm) {
    const pattern = `%${searchTerm}%`;
    query = query.or(
      `name.ilike.${pattern},brand.ilike.${pattern},sku.ilike.${pattern},slug.ilike.${pattern}`,
    );
  }

  const sortConfig = sortOrders[sortKey];
  const from = (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;

  const {
    data: products,
    count: filteredRawCount,
    error,
  } = await query
    .order(sortConfig.column, { ascending: sortConfig.ascending })
    .order("id", { ascending: true })
    .range(from, to);

  if (error || !products) {
    return adminJson({ error: "Products could not be loaded." }, 502);
  }

  const filteredCount = filteredRawCount ?? products.length;
  const totalPages = Math.max(1, Math.ceil(filteredCount / pageSize));

  if (products.length === 0) {
    return adminJson({
      products: [],
      page: requestedPage,
      pageSize,
      totalCount: counts.all,
      filteredCount,
      totalPages,
      counts,
    });
  }

  const { data: images, error: imageError } = await supabase
    .from("product_images")
    .select("product_id,image_url,sort_order")
    .in(
      "product_id",
      products.map((product) => product.id),
    )
    .order("sort_order", { ascending: true });

  if (imageError || !images) {
    return adminJson({ error: "Product images could not be loaded." }, 502);
  }

  const imageUrlsByProduct = new Map<string, string[]>();
  for (const image of images) {
    const urls = imageUrlsByProduct.get(image.product_id) ?? [];
    urls.push(image.image_url);
    imageUrlsByProduct.set(image.product_id, urls);
  }

  return adminJson({
    products: products.map((product) => ({
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      brand: product.brand,
      sizeEu: product.size_eu,
      conditionGrade: product.condition_grade,
      defects: product.defects,
      description: product.description,
      priceVnd: Number(product.price_vnd),
      status: product.status,
      isPublished: product.is_published,
      imageUrls: imageUrlsByProduct.get(product.id) ?? [],
    })),
    page: requestedPage,
    pageSize,
    totalCount: counts.all,
    filteredCount,
    totalPages,
    counts,
  });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return adminJson({ error: "This request is not allowed." }, 403);
  }

  const guarded = await requireAdminApi();
  if (!guarded.ok) {
    return guarded.response;
  }

  const body = await readAdminJson(request);
  if (!body.ok) {
    return body.response;
  }

  const product = parseAdminProductInput(body.value);
  if (!product) {
    return adminJson({ error: "Check the product fields and image URLs." }, 400);
  }

  const { data: productId, error } = await guarded.access.supabase.rpc(
    "admin_save_product",
    {
      p_product_id: null,
      p_slug: product.slug,
      p_sku: product.sku,
      p_name: product.name,
      p_brand: product.brand,
      p_size_eu: product.sizeEu,
      p_condition_grade: product.conditionGrade,
      p_defects: product.defects,
      p_description: product.description,
      p_price_vnd: product.priceVnd,
      p_is_published: product.isPublished,
      p_image_urls: product.imageUrls,
    },
  );

  if (error) {
    if (error.code === "23505") {
      return adminJson({ error: "That slug or SKU is already in use." }, 409);
    }
    if (error.code === "22023") {
      return adminJson({ error: "Check the product fields." }, 400);
    }
    return adminJson({ error: "The product could not be created." }, 502);
  }

  return adminJson({ id: productId }, 201);
}
