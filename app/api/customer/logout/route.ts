import {
  customerJson,
  hasCustomerSameOrigin,
} from "../../../lib/customer/api";
import { clearCustomerRecoveryFlow } from "../../../lib/customer/recovery";
import { createSessionSupabaseClient } from "../../../lib/supabase/server";

export async function POST(request: Request) {
  if (!hasCustomerSameOrigin(request)) {
    return customerJson({ error: "This request is not allowed." }, 403);
  }

  try {
    const supabase = await createSessionSupabaseClient();
    if (!supabase) {
      return customerJson({ error: "Supabase Auth is not configured." }, 503);
    }

    const { error } = await supabase.auth.signOut({ scope: "local" });
    await clearCustomerRecoveryFlow();
    if (error) {
      return customerJson({ error: "Sign out could not be completed." }, 503);
    }

    return customerJson({ ok: true });
  } catch {
    return customerJson(
      { error: "Sign out could not be completed." },
      503,
    );
  }
}
