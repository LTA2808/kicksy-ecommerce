import type { Metadata } from "next";
import Link from "next/link";
import AdminLoginForm from "../../components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Admin login — KICKSY.",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="admin-login-page" id="main-content" tabIndex={-1}>
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-top">
          <Link className="admin-wordmark" href="/" aria-label="KICKSY home">
            KICKSY<span>.</span>
            <small>ADMIN</small>
          </Link>
          <Link className="admin-back-link" href="/">
            Public site <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <p className="eyebrow">PRIVATE ADMIN · KICKSY</p>
        <h1 id="admin-login-title">Sign in.</h1>
        <p className="admin-login-lead">
          Admin access is limited to authorized team accounts. There is no
          public registration.
        </p>

        <AdminLoginForm />

        <div className="admin-login-scope">
          <span>AUTH SCOPE</span>
          <p>
            Protected via Supabase Auth + server role check. Storefront checkout
            runs in simulation mode without live payment processing.
          </p>
        </div>

        <p className="admin-login-footnote">
          Use only an authorized administrator account.
        </p>
      </section>
    </main>
  );
}
