import {
  adminJson,
  hasSameOrigin,
  readAdminJson,
  requireAdminApi,
} from "../../../lib/admin/api";
import { parseAdminProductInput } from "../../../lib/admin/product-input";

export async function GET() {
  const guarded = await requireAdminApi();
  if (!guarded.ok) {
    return guarded.response;
  }

  const { data: products, error } = await guarded.access.supabase
    .from("products")
    .select(
      "id,slug,sku,name,brand,size_eu,condition_grade,defects,description,price_vnd,status,is_published",
    )
    .eq("is_demo", true)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error || !products) {
    return adminJson({ error: "Demo products could not be loaded." }, 502);
  }
  if (products.length === 0) {
    return adminJson({ products: [] });
  }

  const { data: images, error: imageError } = await guarded.access.supabase
    .from("product_images")
    .select("product_id,image_url,sort_order")
    .in(
      "product_id",
      products.map((product) => product.id),
    )
    .order("sort_order", { ascending: true });

  if (imageError || !images) {
    return adminJson({ error: "Demo product images could not be loaded." }, 502);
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
    return adminJson({ error: "Check the demo product fields and image URLs." }, 400);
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
      return adminJson({ error: "Check the demo product fields." }, 400);
    }
    return adminJson({ error: "The demo product could not be created." }, 502);
  }

  return adminJson({ id: productId }, 201);
}
