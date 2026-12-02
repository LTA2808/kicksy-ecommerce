import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { readBoundedBody } from "../../lib/request-body";
import { createServiceSupabaseClient } from "../../lib/supabase/server";

const MAX_BODY_BYTES = 16_000;
const MAX_ITEMS = 20;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type OrderInput = {
  customerName: string;
  phone: string;
  deliveryAddress: string;
  cityProvince: string;
  note: string | null;
  productIds: string[];
};

function jsonResponse(body: object, status: number, headers?: HeadersInit) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return false;
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol =
    request.headers.get("x-forwarded-proto") ??
    new URL(request.url).protocol.replace(":", "");

  if (!host) {
    return origin === new URL(request.url).origin;
  }

  try {
    return new URL(origin).origin === new URL(`${protocol}://${host}`).origin;
  } catch {
    return false;
  }
}

function getRateLimitKey(request: Request): string | null {
  const serviceKey =
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    return null;
  }

  const forwardedAddress = request.headers.get("x-real-ip")?.trim();
  const address =
    forwardedAddress && isIP(forwardedAddress) ? forwardedAddress : "unknown";

  return createHmac("sha256", serviceKey)
    .update(`kicksy-demo-order:${address}`)
    .digest("hex");
}

function parseOrderInput(value: unknown): OrderInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const input = value as Record<string, unknown>;
  const customerName =
    typeof input.customerName === "string" ? input.customerName.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const deliveryAddress =
    typeof input.deliveryAddress === "string"
      ? input.deliveryAddress.trim()
      : "";
  const cityProvince =
    typeof input.cityProvince === "string" ? input.cityProvince.trim() : "";
  const note =
    input.note === undefined || input.note === null
      ? null
      : typeof input.note === "string"
        ? input.note.trim() || null
        : undefined;
  const productIds = input.productIds;
  const phoneDigits = phone.replace(/\D/g, "");

  if (
    customerName.length < 1 ||
    customerName.length > 100 ||
    !/^[+\d().\s-]+$/.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    phone.length > 30 ||
    deliveryAddress.length < 1 ||
    deliveryAddress.length > 200 ||
    cityProvince.length < 1 ||
    cityProvince.length > 100 ||
    note === undefined ||
    (note !== null && note.length > 500) ||
    !Array.isArray(productIds) ||
    productIds.length < 1 ||
    productIds.length > MAX_ITEMS ||
    !productIds.every(
      (id): id is string => typeof id === "string" && UUID_PATTERN.test(id),
    ) ||
    new Set(productIds).size !== productIds.length
  ) {
    return null;
  }

  return {
    customerName,
    phone,
    deliveryAddress,
    cityProvince,
    note,
    productIds,
  };
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "This request is not allowed." }, 403);
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return jsonResponse({ error: "Send the order details as JSON." }, 415);
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    if (!/^\d+$/.test(contentLengthHeader)) {
      return jsonResponse({ error: "The request size is invalid." }, 400);
    }
    if (Number(contentLengthHeader) > MAX_BODY_BYTES) {
      return jsonResponse({ error: "The submitted order is too large." }, 413);
    }
  }

  const bodyRead = await readBoundedBody(request, MAX_BODY_BYTES);
  if (!bodyRead.ok) {
    if (bodyRead.error === "too-large") {
      return jsonResponse({ error: "The submitted order is too large." }, 413);
    }
    return jsonResponse(
      { error: "The order request could not be read." },
      400,
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyRead.body);
  } catch {
    return jsonResponse({ error: "The order details are invalid." }, 400);
  }

  const input = parseOrderInput(body);
  if (!input) {
    return jsonResponse(
      { error: "Check the required details and selected demo pairs." },
      400,
    );
  }

  let supabase: ReturnType<typeof createServiceSupabaseClient>;
  try {
    supabase = createServiceSupabaseClient();
  } catch {
    return jsonResponse(
      { error: "The server-side demo-order service is misconfigured." },
      503,
    );
  }
  if (!supabase) {
    return jsonResponse(
      {
        error:
          "Demo order saving is not configured. Add a server-only Supabase secret after completing the database setup.",
      },
      503,
    );
  }

  const rateLimitKey = getRateLimitKey(request);
  if (!rateLimitKey) {
    return jsonResponse(
      { error: "The server-side demo-order service is misconfigured." },
      503,
    );
  }

  try {
    const { data: allowed, error } = await supabase.rpc(
      "consume_demo_order_attempt",
      { p_rate_limit_key: rateLimitKey },
    );

    if (error) {
      if (error.code === "42883" || error.code === "42P01") {
        return jsonResponse(
          {
            error:
              "The demo-order database setup is incomplete. Apply the reviewed SQL migration first.",
          },
          503,
        );
      }
      return jsonResponse(
        { error: "The order rate-limit service is unavailable." },
        503,
      );
    }

    if (allowed !== true) {
      return jsonResponse(
        { error: "Too many demo order attempts. Please wait and try again." },
        429,
        { "Retry-After": "60" },
      );
    }
  } catch {
    return jsonResponse(
      { error: "The order rate-limit service is unavailable." },
      503,
    );
  }

  try {
    const { data: publicOrderCode, error } = await supabase.rpc(
      "create_demo_order",
      {
        p_customer_name: input.customerName,
        p_phone: input.phone,
        p_delivery_address: input.deliveryAddress,
        p_city_province: input.cityProvince,
        p_note: input.note,
        p_product_ids: input.productIds,
      },
    );

    if (error) {
      if (error.code === "P0001") {
        return jsonResponse(
          {
            error:
              "One or more demo pairs are no longer available. Review your cart.",
          },
          409,
        );
      }
      if (error.code === "22023") {
        return jsonResponse(
          { error: "Check the required details and selected demo pairs." },
          400,
        );
      }
      if (error.code === "42883" || error.code === "42P01") {
        return jsonResponse(
          {
            error:
              "The demo-order database setup is incomplete. Apply the reviewed SQL files in Supabase first.",
          },
          503,
        );
      }
      return jsonResponse(
        { error: "The demo order could not be saved. Please try again." },
        502,
      );
    }

    if (
      typeof publicOrderCode !== "string" ||
      !/^DEMO-[A-F0-9]{12}$/.test(publicOrderCode)
    ) {
      return jsonResponse(
        { error: "The database returned an invalid demo reference." },
        502,
      );
    }

    return jsonResponse({ publicOrderCode }, 201);
  } catch {
    return jsonResponse(
      { error: "The demo order could not be saved. Please try again." },
      502,
    );
  }
}
