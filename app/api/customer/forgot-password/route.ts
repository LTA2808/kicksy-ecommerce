import {
  customerJson,
  hasCustomerSameOrigin,
  isRecord,
  normalizeCustomerEmail,
  readCustomerJson,
} from "../../../lib/customer/api";
import { getCustomerAuthCallbackUrl } from "../../../lib/customer/redirects";
import { createSessionSupabaseClient } from "../../../lib/supabase/server";

export async function POST(request: Request) {
  if (!hasCustomerSameOrigin(request)) {
    return customerJson({ error: "This request is not allowed." }, 403);
  }

  const body = await readCustomerJson(request);
  if (!body.ok) {
    return body.response;
  }
  if (!isRecord(body.value)) {
    return customerJson({ error: "Enter a valid email address." }, 400);
  }

  const email = normalizeCustomerEmail(body.value.email);
  if (!email) {
    return customerJson({ error: "Enter a valid email address." }, 400);
  }

  const redirectTo = getCustomerAuthCallbackUrl(request, "recovery");
  if (!redirectTo) {
    return customerJson(
      { error: "Password recovery is not configured for this site." },
      503,
    );
  }

  try {
    const supabase = await createSessionSupabaseClient();
    if (!supabase) {
      return customerJson({ error: "Supabase Auth is not configured." }, 503);
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) {
      return customerJson(
        { error: "Password recovery is temporarily unavailable." },
        503,
      );
    }

    return customerJson({
      ok: true,
      message:
        "If an account exists for this address, a password reset email will arrive shortly.",
    });
  } catch {
    return customerJson(
      { error: "Password recovery is temporarily unavailable." },
      503,
    );
  }
}
