import {
  adminJson,
  hasSameOrigin,
  readAdminJson,
  requireAdminApi,
} from "../../../../lib/admin/api";
import { parseAdminProductInput } from "../../../../lib/admin/product-input";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!hasSameOrigin(request)) {
    return adminJson({ error: "This request is not allowed." }, 403);
  }

  const guarded = await requireAdminApi();
  if (!guarded.ok) {
    return guarded.response;
  }

  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    return adminJson({ error: "The product identifier is invalid." }, 400);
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
      p_product_id: id,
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
    if (error.code === "P0002") {
      return adminJson({ error: "The demo product was not found." }, 404);
    }
    if (error.code === "22023") {
      return adminJson({ error: "Check the demo product fields." }, 400);
    }
    return adminJson({ error: "The demo product could not be updated." }, 502);
  }

  return adminJson({ id: productId });
}
