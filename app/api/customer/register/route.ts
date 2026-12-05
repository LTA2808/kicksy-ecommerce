import {
  customerJson,
  hasCustomerSameOrigin,
  isCustomerPassword,
  isRecord,
  normalizeCustomerEmail,
  readCustomerJson,
} from "../../../lib/customer/api";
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
    return customerJson({ error: "Enter a valid email and password." }, 400);
  }

  const email = normalizeCustomerEmail(body.value.email);
  const password = body.value.password;
  if (!email || !isCustomerPassword(password)) {
    return customerJson(
      { error: "Enter a valid email and a password of at least 8 characters." },
      400,
    );
  }

  try {
    const supabase = await createSessionSupabaseClient();
    if (!supabase) {
      return customerJson({ error: "Supabase Auth is not configured." }, 503);
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error || !data.user) {
      return customerJson(
        { error: "Registration could not be completed. Please try again." },
        503,
      );
    }

    if (!data.session) {
      return customerJson(
        {
          error:
            "Immediate sign-in is unavailable. Disable email confirmation in the approved non-production Supabase project, then retry. If you already have an account, sign in instead.",
        },
        409,
      );
    }

    return customerJson({
      ok: true,
      authenticated: true,
      message: "Your account is ready. You're signed in.",
    });
  } catch {
    return customerJson(
      { error: "Customer sign-up is temporarily unavailable." },
      503,
    );
  }
}
