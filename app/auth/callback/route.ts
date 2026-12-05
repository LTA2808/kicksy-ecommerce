import { NextResponse, type NextRequest } from "next/server";
import {
  getCustomerAuthCallbackDestination,
  getCustomerAuthCallbackFailure,
  getCustomerEmailFlow,
  getCustomerSiteOrigin,
} from "../../lib/customer/redirects";
import {
  clearCustomerRecoveryFlow,
  markCustomerRecoveryFlow,
} from "../../lib/customer/recovery";
import { createSessionSupabaseClient } from "../../lib/supabase/server";

function redirectTo(path: string, origin: string) {
  const response = NextResponse.redirect(new URL(path, origin), 303);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET(request: NextRequest) {
  const origin = getCustomerSiteOrigin(request);
  if (!origin) {
    return Response.json(
      { error: "Authentication redirects are not configured for this site." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const flow = getCustomerEmailFlow(request.nextUrl.searchParams.get("flow"));
  const failurePath = getCustomerAuthCallbackFailure(flow);
  if (!flow) {
    return redirectTo(failurePath, origin);
  }

  if (flow === "verify") {
    try {
      await clearCustomerRecoveryFlow();
    } catch {
      return redirectTo(failurePath, origin);
    }
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code || code.length > 4_096) {
    return redirectTo(failurePath, origin);
  }

  try {
    const supabase = await createSessionSupabaseClient();
    if (!supabase) {
      return redirectTo(failurePath, origin);
    }

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) {
      return redirectTo(failurePath, origin);
    }

    if (flow === "recovery") {
      await markCustomerRecoveryFlow(data.user.id);
    }

    return redirectTo(
      getCustomerAuthCallbackDestination(flow),
      origin,
    );
  } catch {
    return redirectTo(failurePath, origin);
  }
}
