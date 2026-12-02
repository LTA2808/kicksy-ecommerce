import type { Metadata } from "next";
import Link from "next/link";
import AdminLoginForm from "../../components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Admin login — KICKSY.",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <Link className="admin-wordmark" href="/">
          KICKSY<span>.</span>
        </Link>
        <p className="eyebrow">PRIVATE ADMIN · DEMO PROJECT</p>
        <h1 id="admin-login-title">Sign in.</h1>
        <p>
          Admin access is limited to accounts manually authorized by the
          project owner. There is no public registration.
        </p>
        <AdminLoginForm />
        <p className="admin-login-footnote">
          Use only a project-managed account. Never enter real customer data
          while testing.
        </p>
      </section>
    </main>
  );
}
