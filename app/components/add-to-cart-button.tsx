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
  const { addToCart, isHydrated, productIds } = useDemoCart();
  const [feedback, setFeedback] = useState<Feedback>(null);

  const alreadyInCart = isHydrated && productIds.includes(productId);
  const justAdded = feedback === "added" && alreadyInCart;

  function handleAdd() {
    const result = addToCart(productId, demoCartEnabled);
    setFeedback(result === "not-ready" ? null : result);
  }

  return (
    <div className="demo-cart-action">
      <div className="demo-cart-action-row">
        <button
          className={`button ${
            alreadyInCart ? "button-added" : "button-lime"
          } demo-cart-button`}
          disabled={!isHydrated || !demoCartEnabled}
          onClick={handleAdd}
          type="button"
        >
          {justAdded ? (
            <>
              Added to cart <span aria-hidden="true">✓</span>
            </>
          ) : alreadyInCart ? (
            <>
              In your cart <span aria-hidden="true">✓</span>
            </>
          ) : (
            <>
              Add to cart <span aria-hidden="true">+</span>
            </>
          )}
        </button>

        {alreadyInCart ? (
          <Link className="demo-cart-view-link" href="/cart">
            View cart <span aria-hidden="true">↗</span>
          </Link>
        ) : null}
      </div>

      {!demoCartEnabled ? (
        <p className="cart-action-feedback" role="status">
          This pair is currently unavailable.
        </p>
      ) : null}

      {feedback ? (
        <p className="cart-action-feedback" aria-live="polite" role="status">
          {feedback === "added" ? (
            <>
              Added to your cart. <Link href="/cart">Proceed to cart</Link>
            </>
          ) : feedback === "already-added" ? (
            <>
              This single-pair listing is already in your cart.{" "}
              <Link href="/cart">View cart</Link>
            </>
          ) : feedback === "unavailable" ? (
            "This sneaker is currently unavailable."
          ) : feedback === "limit-reached" ? (
            "Your cart supports up to 20 unique pairs."
          ) : (
            "This listing could not be found. Please return to the shop."
          )}
        </p>
      ) : null}
    </div>
  );
}
