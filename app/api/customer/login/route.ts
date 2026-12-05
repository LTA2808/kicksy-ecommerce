import {
  customerJson,
  hasCustomerSameOrigin,
  isRecord,
  normalizeCustomerEmail,
  readCustomerJson,
} from "../../../lib/customer/api";
import { clearCustomerRecoveryFlow } from "../../../lib/customer/recovery";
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
    return customerJson({ error: "Enter your email and password." }, 400);
  }

  const email = normalizeCustomerEmail(body.value.email);
  const password = body.value.password;
  if (
    !email ||
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 72
  ) {
    return customerJson({ error: "Enter a valid email and password." }, 400);
  }

  try {
    const supabase = await createSessionSupabaseClient();
    if (!supabase) {
      return customerJson({ error: "Supabase Auth is not configured." }, 503);
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return customerJson(
        { error: "Email or password is incorrect." },
        401,
      );
    }

    await clearCustomerRecoveryFlow();
    return customerJson({ ok: true });
  } catch {
    return customerJson(
      { error: "Customer sign-in is temporarily unavailable." },
      503,
    );
  }
}
