"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemoCart } from "./cart-provider";

type Feedback =
  | "added"
  | "already-added"
  | "unavailable"
  | "missing"
  | "limit-reached"
  | null;

export default function AddToCartButton({
  productId,
  demoCartEnabled,
}: {
  productId: string;
  demoCartEnabled: boolean;
}) {
  const { addToCart, isHydrated } = useDemoCart();
  const [feedback, setFeedback] = useState<Feedback>(null);

  function handleAdd() {
    const result = addToCart(productId, demoCartEnabled);
    setFeedback(
      result === "not-ready" ? null : result,
    );
  }

  return (
    <div className="demo-cart-action">
      <button
        className="button button-lime demo-cart-button"
        disabled={!isHydrated || !demoCartEnabled}
        onClick={handleAdd}
        type="button"
      >
        Add to demo cart <span aria-hidden="true">+</span>
      </button>
      {!demoCartEnabled ? (
        <p className="cart-action-feedback" role="status">
          This sample is unavailable in the demo cart. This is not a real stock
          status.
        </p>
      ) : null}
      {feedback ? (
        <p className="cart-action-feedback" aria-live="polite" role="status">
          {feedback === "added" ? (
            "Added to your demo cart."
          ) : feedback === "already-added" ? (
            <>
              This unique sample is already in your cart.{" "}
              <Link href="/cart">View cart</Link>
            </>
          ) : feedback === "unavailable" ? (
            "This sample is unavailable in the demo cart."
          ) : feedback === "limit-reached" ? (
            "The demo cart supports up to 20 unique pairs."
          ) : (
            "This demo listing could not be found. Please return to the shop."
          )}
        </p>
      ) : null}
    </div>
  );
}
