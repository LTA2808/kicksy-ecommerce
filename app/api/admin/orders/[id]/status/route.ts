import {
  adminJson,
  hasSameOrigin,
  readAdminJson,
  requireAdminApi,
} from "../../../../../lib/admin/api";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const allowedStatuses = ["reserved", "cancelled", "completed"];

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
    return adminJson({ error: "The order identifier is invalid." }, 400);
  }

  const body = await readAdminJson(request, 2_000);
  if (!body.ok) {
    return body.response;
  }
  if (
    !body.value ||
    typeof body.value !== "object" ||
    !("status" in body.value) ||
    typeof body.value.status !== "string" ||
    !allowedStatuses.includes(body.value.status)
  ) {
    return adminJson({ error: "The requested demo order status is invalid." }, 400);
  }

  const { data: status, error } = await guarded.access.supabase.rpc(
    "admin_transition_order_status",
    { p_order_id: id, p_order_status: body.value.status },
  );

  if (error) {
    if (error.code === "42501") {
      return adminJson({ error: "Admin authorization is required." }, 403);
    }
    if (error.code === "P0002") {
      return adminJson({ error: "The demo order was not found." }, 404);
    }
    if (error.code === "22023") {
      return adminJson(
        { error: "That demo order status transition is not allowed." },
        400,
      );
    }
    if (error.code === "P0001" || error.code === "23514") {
      return adminJson(
        {
          error:
            "The order’s product status is inconsistent. No changes were made.",
        },
        409,
      );
    }
    return adminJson({ error: "The demo order status could not be changed." }, 502);
  }

  return adminJson({ status });
}
