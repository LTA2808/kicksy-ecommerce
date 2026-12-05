import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import CustomerAuthPage from "../components/customer-auth-page";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import {
  getCustomerAccess,
  type CustomerAccess,
} from "../lib/customer/auth";
import { hasCustomerRecoveryFlow } from "../lib/customer/recovery";

export const metadata: Metadata = {
  title: "Choose a new password — KICKSY.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <>
          <SiteHeader />
          <main className="customer-auth-page" id="main-content" tabIndex={-1}>
            <div className="account-loading-card" role="status">
              <span aria-hidden="true" className="account-loading-mark">
                ✳
              </span>
              <p>Verifying your password reset link…</p>
            </div>
          </main>
          <SiteFooter />
        </>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}

async function ResetPasswordContent() {
  await connection();

  let access: CustomerAccess;
  try {
    access = await getCustomerAccess();
  } catch {
    access = { status: "unavailable", user: null };
  }

  if (access.status !== "authenticated") {
    redirect(
      access.status === "unavailable"
        ? "/forgot-password?error=unavailable"
        : "/forgot-password?error=reset-link",
    );
  }
  if (!(await hasCustomerRecoveryFlow(access.user.id))) {
    redirect("/forgot-password?error=reset-link");
  }

  return (
    <CustomerAuthPage
      description="Choose a new password for your KICKSY account. Use a password you don’t use anywhere else."
      eyebrow="SECURE PASSWORD RECOVERY"
      mode="reset-password"
      title="Choose a new password."
    />
  );
}
