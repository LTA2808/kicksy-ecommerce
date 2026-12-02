import "server-only";

import { getAdminAccess, type AdminAccess } from "./auth";
import { readBoundedBody } from "../request-body";

export type AdminApiAccess =
  | {
      ok: true;
      access: Extract<AdminAccess, { status: "admin" }>;
    }
  | {
      ok: false;
      response: Response;
    };

export async function requireAdminApi(): Promise<AdminApiAccess> {
  let access: AdminAccess;
  try {
    access = await getAdminAccess();
  } catch {
    return {
      ok: false,
      response: Response.json(
        { error: "Admin authorization is temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  if (access.status === "admin") {
    return { ok: true, access };
  }

  const status =
    access.status === "unauthenticated"
      ? 401
      : access.status === "forbidden"
        ? 403
        : 503;
  return {
    ok: false,
    response: Response.json(
      {
        error:
          access.status === "unauthenticated"
            ? "Sign in with an authorized admin account."
            : access.status === "forbidden"
              ? "This account is not authorized for admin access."
              : "Admin authorization is temporarily unavailable.",
      },
      { status, headers: { "Cache-Control": "no-store" } },
    ),
  };
}

export function adminJson(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return false;
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol =
    request.headers.get("x-forwarded-proto") ??
    new URL(request.url).protocol.replace(":", "");

  try {
    return new URL(origin).origin ===
      new URL(`${protocol}://${host ?? new URL(request.url).host}`).origin;
  } catch {
    return false;
  }
}

export async function readAdminJson(
  request: Request,
  maxBytes = 16_000,
): Promise<
  | { ok: true; value: unknown }
  | { ok: false; response: Response }
> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return {
      ok: false,
      response: adminJson({ error: "Send request data as JSON." }, 415),
    };
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null && !/^\d+$/.test(contentLength)) {
    return {
      ok: false,
      response: adminJson({ error: "The request size is invalid." }, 400),
    };
  }
  if (contentLength !== null && Number(contentLength) > maxBytes) {
    return {
      ok: false,
      response: adminJson({ error: "The request is too large." }, 413),
    };
  }

  const body = await readBoundedBody(request, maxBytes);
  if (!body.ok) {
    return {
      ok: false,
      response: adminJson(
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
      response: adminJson({ error: "The request data is invalid." }, 400),
    };
  }
}
