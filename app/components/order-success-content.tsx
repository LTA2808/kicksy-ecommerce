"use client";

import Link from "next/link";
import { useDemoCart } from "./cart-provider";
import CheckoutStepper from "./checkout-stepper";

export default function OrderSuccessContent() {
  const { isHydrated, lastDemoOrder } = useDemoCart();

  if (!isHydrated) {
    return (
      <main className="commerce-page section-shell" id="main-content" tabIndex={-1}>
        <p className="commerce-loading" role="status">
          Checking your order confirmation…
        </p>
      </main>
    );
  }

  if (!lastDemoOrder) {
    return (
      <main className="commerce-page section-shell" id="main-content" tabIndex={-1}>
        <section className="commerce-empty" aria-labelledby="confirmation-missing">
          <p className="eyebrow">ORDER STATUS</p>
          <h1 id="confirmation-missing">No recent order confirmation found.</h1>
          <p>
            Confirmations are displayed immediately after completing the
            simulated checkout in your current browser session.
          </p>
          <Link className="button button-lime" href="/shop">
            Continue shopping <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="commerce-page section-shell" id="main-content" tabIndex={-1}>
      <CheckoutStepper currentStep="done" />
      <section className="order-success-card" aria-labelledby="success-title">
        <span className="order-success-mark" aria-hidden="true">
          ✓
        </span>
        <p className="eyebrow">ORDER SIMULATION · NO PAYMENT CHARGED</p>
        <h1 id="success-title">Order recorded.</h1>
        <p>
          Your simulated order reference has been saved to the database. No
          payment was charged and no physical shipment will be dispatched.
        </p>
        <dl className="order-reference">
          <div>
            <dt>ORDER REFERENCE</dt>
            <dd>{lastDemoOrder.reference}</dd>
          </div>
          <div>
            <dt>PAYMENT</dt>
            <dd>None (Simulation only)</dd>
          </div>
          <div>
            <dt>STATUS</dt>
            <dd>Saved in database</dd>
          </div>
        </dl>
        <div className="order-success-actions">
          <Link className="button button-lime" href="/shop">
            Continue shopping <span aria-hidden="true">↗</span>
          </Link>
          <Link className="detail-back-link" href="/">
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
