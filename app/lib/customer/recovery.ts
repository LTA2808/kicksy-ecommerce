import "server-only";

import { cookies } from "next/headers";

const RECOVERY_COOKIE_NAME = "kicksy_customer_recovery";
const RECOVERY_COOKIE_MAX_AGE_SECONDS = 10 * 60;

const recoveryCookieOptions = {
  httpOnly: true,
  maxAge: RECOVERY_COOKIE_MAX_AGE_SECONDS,
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

export async function hasCustomerRecoveryFlow(
  userId: string,
): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(RECOVERY_COOKIE_NAME)?.value === userId;
}

export async function markCustomerRecoveryFlow(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(RECOVERY_COOKIE_NAME, userId, recoveryCookieOptions);
}

export async function clearCustomerRecoveryFlow(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(RECOVERY_COOKIE_NAME);
}
