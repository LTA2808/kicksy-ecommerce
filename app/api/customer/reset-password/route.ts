import {
  customerJson,
  hasCustomerSameOrigin,
  isCustomerPassword,
  isRecord,
  readCustomerJson,
} from "../../../lib/customer/api";
import {
  clearCustomerRecoveryFlow,
  hasCustomerRecoveryFlow,
} from "../../../lib/customer/recovery";
import { createSessionSupabaseClient } from "../../../lib/supabase/server";

export async function POST(request: Request) {
  if (!hasCustomerSameOrigin(request)) {
    return customerJson({ error: "This request is not allowed." }, 403);
  }

  const body = await readCustomerJson(request);
  if (!body.ok) {
    return body.response;
  }
  if (!isRecord(body.value) || !isCustomerPassword(body.value.password)) {
    return customerJson(
      { error: "Choose a password with at least 8 characters." },
      400,
    );
  }

  try {
    const supabase = await createSessionSupabaseClient();
    if (!supabase) {
      return customerJson({ error: "Supabase Auth is not configured." }, 503);
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return customerJson(
        { error: "This recovery link is invalid or has expired." },
        401,
      );
    }
    if (!(await hasCustomerRecoveryFlow(user.id))) {
      return customerJson(
        { error: "This recovery link is invalid or has expired." },
        401,
      );
    }

    const { error } = await supabase.auth.updateUser({
      password: body.value.password,
    });
    if (error) {
      return customerJson(
        { error: "The new password could not be saved. Please request a fresh link." },
        400,
      );
    }

    await clearCustomerRecoveryFlow();
    return customerJson({
      ok: true,
      message: "Password updated. Your recovery session is still active.",
    });
  } catch {
    return customerJson(
      { error: "Password recovery is temporarily unavailable." },
      503,
    );
  }
}
