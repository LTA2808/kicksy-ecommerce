import type { Metadata } from "next";
import { Suspense } from "react";
import CustomerAuthPage from "../components/customer-auth-page";

export const metadata: Metadata = {
  title: "Customer sign in — KICKSY.",
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    logged_out?: string;
  }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <CustomerAuthPage
          description="Sign in to your customer account and keep your KICKSY details close."
          eyebrow="CUSTOMER SIGN IN"
          mode="login"
          title="Welcome back."
        />
      }
    >
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const notice =
    params.logged_out === "1"
      ? { tone: "success" as const, text: "You’ve signed out safely." }
      : params.error === "link"
        ? {
            tone: "error" as const,
            text: "That sign-in link is invalid or has expired.",
          }
        : undefined;

  return (
    <CustomerAuthPage
      description="Sign in to your customer account and keep your KICKSY details close."
      eyebrow="CUSTOMER SIGN IN"
      mode="login"
      notice={notice}
      title="Welcome back."
    />
  );
}
