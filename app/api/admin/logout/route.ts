import { adminJson, hasSameOrigin } from "../../../lib/admin/api";
import { createSessionSupabaseClient } from "../../../lib/supabase/server";

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return adminJson({ error: "This request is not allowed." }, 403);
  }

  try {
    const supabase = await createSessionSupabaseClient();
    if (!supabase) {
      return adminJson({ error: "Supabase Auth is not configured." }, 503);
    }

    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) {
      return adminJson({ error: "Sign out could not be completed." }, 503);
    }

    return adminJson({ ok: true });
  } catch {
    return adminJson({ error: "Sign out could not be completed." }, 503);
  }
}
