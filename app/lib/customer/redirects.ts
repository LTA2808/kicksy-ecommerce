import "server-only";

export type CustomerEmailFlow = "verify" | "recovery";

export function getCustomerSiteOrigin(request: Request): string | null {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredOrigin) {
    try {
      const url = new URL(configuredOrigin);
      const normalizedValue = configuredOrigin.endsWith("/")
        ? configuredOrigin.slice(0, -1)
        : configuredOrigin;

      if (
        url.origin !== normalizedValue ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        (process.env.NODE_ENV === "production" && url.protocol !== "https:")
      ) {
        return null;
      }

      return url.origin;
    } catch {
      return null;
    }
  }

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  try {
    return new URL(request.url).origin;
  } catch {
    return null;
  }
}

export function getCustomerAuthCallbackUrl(
  request: Request,
  flow: CustomerEmailFlow,
): string | null {
  const origin = getCustomerSiteOrigin(request);
  if (!origin) {
    return null;
  }

  const callbackUrl = new URL("/auth/callback", origin);
  callbackUrl.searchParams.set("flow", flow);
  return callbackUrl.toString();
}

export function getCustomerEmailFlow(value: string | null): CustomerEmailFlow | null {
  return value === "verify" || value === "recovery" ? value : null;
}

export function getCustomerAuthCallbackDestination(
  flow: CustomerEmailFlow,
): string {
  return flow === "verify" ? "/account?verified=1" : "/reset-password";
}

export function getCustomerAuthCallbackFailure(
  flow: CustomerEmailFlow | null,
): string {
  return flow === "recovery"
    ? "/forgot-password?error=reset-link"
    : "/login?error=link";
}
