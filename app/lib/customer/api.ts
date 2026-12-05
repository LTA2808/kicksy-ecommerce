import "server-only";

import { readBoundedBody } from "../request-body";

const MAX_AUTH_REQUEST_BYTES = 4_000;

export function customerJson(body: object, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function hasCustomerSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return false;
  }

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function readCustomerJson(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; response: Response }> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return {
      ok: false,
      response: customerJson({ error: "Send request data as JSON." }, 415),
    };
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null && !/^\d+$/.test(contentLength)) {
    return {
      ok: false,
      response: customerJson({ error: "The request size is invalid." }, 400),
    };
  }
  if (
    contentLength !== null &&
    Number(contentLength) > MAX_AUTH_REQUEST_BYTES
  ) {
    return {
      ok: false,
      response: customerJson({ error: "The request is too large." }, 413),
    };
  }

  const body = await readBoundedBody(request, MAX_AUTH_REQUEST_BYTES);
  if (!body.ok) {
    return {
      ok: false,
      response: customerJson(
        {
          error:
            body.error === "too-large"
              ? "The request is too large."
              : "The request could not be read.",
        },
        body.error === "too-large" ? 413 : 400,
      ),
    };
  }

  try {
    return { ok: true, value: JSON.parse(body.body) };
  } catch {
    return {
      ok: false,
      response: customerJson({ error: "The request data is invalid." }, 400),
    };
  }
}

export function normalizeCustomerEmail(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const email = value.trim().toLowerCase();
  return email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : null;
}

export function isCustomerPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 8 && value.length <= 72;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
