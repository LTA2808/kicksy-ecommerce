import {
  adminJson,
  hasSameOrigin,
  readAdminJson,
  requireAdminApi,
} from "../../../../../lib/admin/api";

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

  const body = await readAdminJson(request, 2_000);
  if (!body.ok) {
    return body.response;
  }
  if (
    !body.value ||
    typeof body.value !== "object" ||
    !("status" in body.value) ||
    (body.value.status !== "available" && body.value.status !== "sold")
  ) {
    return adminJson(
      { error: "Reserved status is controlled by simulated order actions." },
      400,
    );
  }

  const { data: status, error } = await guarded.access.supabase.rpc(
    "admin_set_product_status",
    { p_product_id: id, p_status: body.value.status },
  );

  if (error) {
    if (error.code === "P0001") {
      return adminJson(
        { error: "This product is reserved by an active simulated order." },
        409,
      );
    }
    if (error.code === "22023") {
      return adminJson({ error: "That product status is not allowed." }, 400);
    }
    return adminJson({ error: "The product status could not be changed." }, 502);
  }

  return adminJson({ status });
}
