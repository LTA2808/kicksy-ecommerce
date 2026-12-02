import { adminJson, hasSameOrigin } from "../../../lib/admin/api";
import { readBoundedBody } from "../../../lib/request-body";
import { createSessionSupabaseClient } from "../../../lib/supabase/server";
import { getAdminAccess } from "../../../lib/admin/auth";

const MAX_BODY_BYTES = 4_000;

function isLoginPayload(value: unknown): value is {
  email: string;
  password: string;
} {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const input = value as Record<string, unknown>;
  return (
    typeof input.email === "string" &&
    input.email.trim().length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) &&
    typeof input.password === "string" &&
    input.password.length > 0 &&
    input.password.length <= 256
  );
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return adminJson({ error: "This request is not allowed." }, 403);
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return adminJson({ error: "Send login details as JSON." }, 415);
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null && !/^\d+$/.test(contentLength)) {
    return adminJson({ error: "The request size is invalid." }, 400);
  }
  if (contentLength !== null && Number(contentLength) > MAX_BODY_BYTES) {
    return adminJson({ error: "The login request is too large." }, 413);
  }

  const bodyRead = await readBoundedBody(request, MAX_BODY_BYTES);
  if (!bodyRead.ok) {
    return adminJson(
      {
        error:
          bodyRead.error === "too-large"
            ? "The login request is too large."
            : "The login request could not be read.",
      },
      bodyRead.error === "too-large" ? 413 : 400,
    );
  }

  let input: unknown;
  try {
    input = JSON.parse(bodyRead.body);
  } catch {
    return adminJson({ error: "The login details are invalid." }, 400);
  }
  if (!isLoginPayload(input)) {
    return adminJson({ error: "Enter a valid email and password." }, 400);
  }

  let supabase: Awaited<ReturnType<typeof createSessionSupabaseClient>>;
  try {
    supabase = await createSessionSupabaseClient();
  } catch {
    return adminJson({ error: "Admin login is temporarily unavailable." }, 503);
  }
  if (!supabase) {
    return adminJson({ error: "Supabase Auth is not configured." }, 503);
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: input.email.trim(),
      password: input.password,
    });

    if (error || !data.user) {
      return adminJson({ error: "Email or password is incorrect." }, 401);
    }

    const access = await getAdminAccess(supabase);
    if (access.status !== "admin") {
      const { error: signOutError } = await supabase.auth.signOut({
        scope: "local",
      });
      if (signOutError) {
        return adminJson(
          { error: "Admin sign-in could not be completed. Please retry." },
          503,
        );
      }

      return adminJson(
        {
          error:
            access.status === "unavailable"
              ? "Admin authorization could not be verified. Please retry."
              : "This account is not authorized for admin access.",
        },
        access.status === "unavailable" ? 503 : 403,
      );
    }

    return adminJson({ ok: true });
  } catch {
    return adminJson({ error: "Admin login is temporarily unavailable." }, 503);
  }
}
