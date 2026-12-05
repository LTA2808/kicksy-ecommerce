import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import AccountLoading from "./loading";
import CustomerLogoutButton from "../components/customer-logout-button";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import { getCustomerAccess, type CustomerAccess } from "../lib/customer/auth";

export const metadata: Metadata = {
  title: "My Account — KICKSY.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <AccountPageContent />
    </Suspense>
  );
}

async function AccountPageContent() {
  await connection();

  let access: CustomerAccess;
  try {
    access = await getCustomerAccess();
  } catch {
    access = { status: "unavailable", user: null };
  }

  if (access.status !== "authenticated") {
    if (access.status === "unavailable") {
      return (
        <>
          <SiteHeader />
          <main className="account-page" id="main-content" tabIndex={-1}>
            <section className="account-unavailable" role="alert">
              <p className="eyebrow">ACCOUNT UNAVAILABLE</p>
              <h1>We couldn’t verify your account.</h1>
              <p>Check the Supabase Auth configuration, then try again.</p>
              <Link className="button button-lime" href="/login">
                Return to sign in <span aria-hidden="true">↗</span>
              </Link>
            </section>
          </main>
          <SiteFooter />
        </>
      );
    }

    return redirect("/login");
  }

  const email = access.user.email ?? "Email unavailable";

  return (
    <>
      <SiteHeader />
      <main className="account-page" id="main-content" tabIndex={-1}>
        <div className="account-shell">
          <header className="account-heading">
            <div>
              <p className="eyebrow">YOUR KICKSY SPACE</p>
              <h1>My Account.</h1>
              <p>Manage your sign-in details and keep your next pair in view.</p>
            </div>
            <Link className="button button-lime" href="/shop">
              Explore sneakers <span aria-hidden="true">↗</span>
            </Link>
          </header>

          <div className="account-content">
            <nav aria-label="Account navigation" className="account-nav">
              <a aria-current="page" href="#account-details">
                Account overview
              </a>
              <CustomerLogoutButton />
            </nav>

            <section
              aria-labelledby="account-details-title"
              className="account-details-card"
              id="account-details"
            >
              <div className="account-details-heading">
                <div>
                  <p className="eyebrow">ACCOUNT DETAILS</p>
                  <h2 id="account-details-title">You’re signed in.</h2>
                </div>
              </div>

              <dl className="account-detail-list">
                <div>
                  <dt>Email address</dt>
                  <dd>{email}</dd>
                </div>
                <div>
                  <dt>Access</dt>
                  <dd>Customer account</dd>
                </div>
              </dl>

              <p className="account-guest-note">
                Guest checkout stays available. Orders placed as a guest remain
                separate and are not linked to this account by email address.
              </p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
