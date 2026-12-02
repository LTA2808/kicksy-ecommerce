import "server-only";

import type { User } from "@supabase/supabase-js";
import { createSessionSupabaseClient } from "../supabase/server";

export type SessionSupabaseClient = NonNullable<
  Awaited<ReturnType<typeof createSessionSupabaseClient>>
>;

export type AdminAccess =
  | {
      status: "admin";
      supabase: SessionSupabaseClient;
      user: User;
    }
  | {
      status: "unauthenticated" | "forbidden" | "unavailable";
      supabase: SessionSupabaseClient | null;
      user: User | null;
    };

export async function getAdminAccess(
  existingClient?: SessionSupabaseClient,
): Promise<AdminAccess> {
  const supabase = existingClient ?? (await createSessionSupabaseClient());
  if (!supabase) {
    return { status: "unavailable", supabase: null, user: null };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { status: "unauthenticated", supabase, user: null };
  }

  const { data: assignment, error: assignmentError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (assignmentError) {
    return { status: "unavailable", supabase, user };
  }
  if (!assignment) {
    return { status: "forbidden", supabase, user };
  }

  return { status: "admin", supabase, user };
}
