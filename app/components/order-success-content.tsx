"use client";

import Link from "next/link";
import { useDemoCart } from "./cart-provider";

export default function OrderSuccessContent() {
  const { isHydrated, lastDemoOrder } = useDemoCart();

  if (!isHydrated) {
    return (
      <main className="commerce-page section-shell">
        <p className="commerce-loading" role="status">
          Checking this session’s demo confirmation…
        </p>
      </main>
    );
  }

  if (!lastDemoOrder) {
    return (
      <main className="commerce-page section-shell">
        <section className="commerce-empty" aria-labelledby="confirmation-missing">
          <p className="eyebrow">SESSION-ONLY DEMO</p>
          <h1 id="confirmation-missing">No demo confirmation found.</h1>
          <p>
            Confirmations exist only in the current page session and are not
            saved to a backend.
          </p>
          <Link className="button button-lime" href="/shop">
            Return to the demo shop <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="commerce-page section-shell">
      <section className="order-success-card" aria-labelledby="success-title">
        <span className="order-success-mark" aria-hidden="true">
          ✓
        </span>
        <p className="eyebrow">SIMULATED · NO PAYMENT TAKEN</p>
        <h1 id="success-title">Demo flow complete.</h1>
        <p>
          A demo order record was saved to the configured Supabase database.
          This is not a real commercial order: no payment was requested or
          collected.
        </p>
        <dl className="order-reference">
          <div>
            <dt>DEMO REFERENCE</dt>
            <dd>{lastDemoOrder.reference}</dd>
          </div>
        </dl>
        <div className="order-success-actions">
          <Link className="button button-lime" href="/shop">
            Explore more demo pairs <span aria-hidden="true">↗</span>
          </Link>
          <Link className="detail-back-link" href="/">
            Back to KICKSY home
          </Link>
        </div>
      </section>
    </main>
  );
}
