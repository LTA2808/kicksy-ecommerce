"use client";

import Link from "next/link";
import type { CartProductSummary } from "../types/product";
import type { CatalogSource } from "../types/catalog";
import { formatPriceVnd } from "../lib/format-price";
import { useDemoCart } from "./cart-provider";
import CheckoutStepper from "./checkout-stepper";
import DemoSneakerImage from "./demo-sneaker-image";

export default function CartPageContent({
  products,
  catalogSource,
  notice,
}: {
  products: CartProductSummary[];
  catalogSource: CatalogSource;
  notice?: string;
}) {
  const {
    productIds,
    isHydrated,
    storageWarning,
    recoveryNotice,
    removeFromCart,
  } = useDemoCart();
  const productsById = new Map(products.map((product) => [product.id, product]));
  const cartProducts = productIds.flatMap((id) => {
    const product = productsById.get(id);
    return product ? [product] : [];
  });
  const demoSubtotal = cartProducts.reduce(
    (sum, product) => sum + product.priceVnd,
    0,
  );

  return (
    <main className="commerce-page section-shell" id="main-content" tabIndex={-1}>
      <CheckoutStepper currentStep="cart" />
      <section className="commerce-heading" aria-labelledby="cart-title">
        <p className="eyebrow">YOUR BAG</p>
        <h1 id="cart-title">Cart.</h1>
        <p>
          Review your selected single-pair sneakers before continuing to
          checkout.
        </p>
      </section>

      {storageWarning ? (
        <p className="commerce-notice" role="status">
          Browser storage is unavailable. Your cart selection may not persist
          after refreshing.
        </p>
      ) : null}
      {recoveryNotice ? (
        <p className="commerce-notice" role="status">
          {recoveryNotice}
        </p>
      ) : null}
      {notice ? (
        <p className="commerce-notice" role="status">
          {notice}
        </p>
      ) : null}

      {!isHydrated ? (
        <p className="commerce-loading" role="status">
          Restoring your cart…
        </p>
      ) : catalogSource === "unavailable" ? (
        <section className="commerce-empty" role="alert">
          <p className="eyebrow">CATALOG UNAVAILABLE</p>
          <h2>Your saved pairs can’t be verified.</h2>
          <p>Please try again once the catalog is available.</p>
          <Link className="button button-lime" href="/shop">
            Continue shopping <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : cartProducts.length === 0 && productIds.length === 0 ? (
        <section className="commerce-empty" aria-labelledby="cart-empty-title">
          <p className="eyebrow">EMPTY BAG</p>
          <h2 id="cart-empty-title">Your cart is empty.</h2>
          <p>Explore the collection to add a pre-owned pair.</p>
          <Link className="button button-lime" href="/shop">
            Shop sneakers <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section aria-label="Items in your cart">
            <ul className="cart-items">
              {productIds.map((id) => {
                const product = productsById.get(id);
                if (!product) {
                  return (
                    <li className="cart-item cart-item-missing" key={id}>
                      <p>This saved sneaker listing is no longer available.</p>
                      <button
                        className="cart-remove-button"
                        onClick={() => removeFromCart(id)}
                        type="button"
                      >
                        Remove saved item
                      </button>
                    </li>
                  );
                }

                const image = product.image;
                const unavailable = !product.demoCartEnabled;
                return (
                  <li className="cart-item" key={product.id}>
                    <div
                      className={`cart-item-image product-image-${product.tone}`}
                    >
                      <DemoSneakerImage
                        alt={image.alt}
                        fallbackLabel={product.name}
                        src={image.src}
                      />
                    </div>
                    <div className="cart-item-info">
                      <p className="eyebrow">PRE-OWNED · SINGLE PAIR</p>
                      <h2>
                        <Link href={`/products/${product.slug}`}>
                          {product.name}
                        </Link>
                      </h2>
                      <p>
                        {product.brand} · EU {product.euSize} ·{" "}
                        {product.condition}
                      </p>
                      <p className="cart-quantity">Quantity: 1 unique pair</p>
                      {unavailable ? (
                        <p className="commerce-notice" role="status">
                          This sneaker is no longer available. Remove it before
                          checkout.
                        </p>
                      ) : null}
                    </div>
                    <div className="cart-item-price">
                      <span>SUBTOTAL</span>
                      <strong>{formatPriceVnd(product.priceVnd)}</strong>
                      <button
                        aria-label={`Remove ${product.name} from cart`}
                        className="cart-remove-button"
                        onClick={() => removeFromCart(product.id)}
                        type="button"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className="cart-summary" aria-labelledby="cart-summary-title">
            <p className="eyebrow">SUMMARY</p>
            <h2 id="cart-summary-title">Order summary</h2>
            <div className="cart-summary-row">
              <span>Items</span>
              <strong>{cartProducts.length}</strong>
            </div>
            <div className="cart-summary-row cart-summary-total">
              <span>Subtotal</span>
              <strong>{formatPriceVnd(demoSubtotal)}</strong>
            </div>
            <p>Simulated checkout only — no real payment is processed.</p>
            <Link className="button button-lime" href="/checkout">
              Proceed to checkout <span aria-hidden="true">↗</span>
            </Link>
            <Link className="cart-continue-link" href="/shop">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
