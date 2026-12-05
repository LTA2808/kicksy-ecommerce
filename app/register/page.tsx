import type { Metadata } from "next";
import CustomerAuthPage from "../components/customer-auth-page";

export const metadata: Metadata = {
  title: "Create your account — KICKSY.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <CustomerAuthPage
      description="Create an account with your email and a secure password. You can continue to your account as soon as registration succeeds."
      eyebrow="YOUR NEXT PAIR STARTS HERE"
      mode="register"
      title="Join the rotation."
    />
  );
}
