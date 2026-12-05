import type { Metadata } from "next";
import { Suspense } from "react";
import CustomerAuthPage from "../components/customer-auth-page";

export const metadata: Metadata = {
  title: "Reset your password — KICKSY.",
  robots: { index: false, follow: false },
};

type ForgotPasswordPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  return (
    <Suspense
      fallback={
        <CustomerAuthPage
          description="Enter the email on your account. If it exists, we’ll send a secure password reset link."
          eyebrow="ACCOUNT RECOVERY"
          mode="forgot-password"
          title="Reset your password."
        />
      }
    >
      <ForgotPasswordPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ForgotPasswordPageContent({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const notice =
    params.error === "reset-link"
      ? {
          tone: "error" as const,
          text: "That reset link is invalid or has expired. Request a fresh one.",
        }
      : params.error === "unavailable"
        ? {
            tone: "error" as const,
            text: "Password recovery is temporarily unavailable. Please try again later.",
          }
        : undefined;

  return (
    <CustomerAuthPage
      description="Enter the email on your account. If it exists, we’ll send a secure password reset link."
      eyebrow="ACCOUNT RECOVERY"
      mode="forgot-password"
      notice={notice}
      title="Reset your password."
    />
  );
}
