import "server-only";

import type { User } from "@supabase/supabase-js";
import { createSessionSupabaseClient } from "../supabase/server";

export type CustomerAccess =
  | { status: "authenticated"; user: User }
  | {
      status: "unauthenticated" | "unavailable";
      user: null;
    };

export async function getCustomerAccess(): Promise<CustomerAccess> {
  const supabase = await createSessionSupabaseClient();
  if (!supabase) {
    return { status: "unavailable", user: null };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error?.name === "AuthSessionMissingError") {
    return { status: "unauthenticated", user: null };
  }
  if (error) {
    return { status: "unavailable", user: null };
  }
  if (!user) {
    return { status: "unauthenticated", user: null };
  }

  return { status: "authenticated", user };
}
