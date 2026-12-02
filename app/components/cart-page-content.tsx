"use client";

import Link from "next/link";
import type { DemoProduct } from "../types/product";
import type { CatalogSource } from "../types/catalog";
import { formatPriceVnd } from "../lib/format-price";
import { useDemoCart } from "./cart-provider";

export default function CartPageContent({
  products,
  catalogSource,
  notice,
}: {
  products: DemoProduct[];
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
    <main className="commerce-page section-shell">
      <section className="commerce-heading" aria-labelledby="cart-title">
        <p className="eyebrow">YOUR KICKSY EDIT</p>
        <h1 id="cart-title">Demo cart.</h1>
        <p>
          A client-side shopping-cart simulation for this student project.
          Nothing here represents real stock or a purchase.
        </p>
      </section>

      {storageWarning ? (
        <p className="commerce-notice" role="status">
          Browser storage is unavailable. This demo cart may be lost when you
          refresh the page.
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
          Restoring your demo cart…
        </p>
      ) : catalogSource === "unavailable" ? (
        <section className="commerce-empty" role="alert">
          <p className="eyebrow">CATALOG UNAVAILABLE</p>
          <h2>Your saved pairs can’t be verified.</h2>
          <p>Try again when the demo catalog is available.</p>
          <Link className="button button-lime" href="/shop">
            Return to the demo shop <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : cartProducts.length === 0 && productIds.length === 0 ? (
        <section className="commerce-empty" aria-labelledby="cart-empty-title">
          <p className="eyebrow">NO DEMO PAIRS YET</p>
          <h2 id="cart-empty-title">Your cart is taking a breather.</h2>
          <p>Explore the sample listings and add an available demo pair.</p>
          <Link className="button button-lime" href="/shop">
            Browse demo pairs <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section aria-label="Items in your demo cart">
            <ul className="cart-items">
              {productIds.map((id) => {
                const product = productsById.get(id);
                if (!product) {
                  return (
                    <li className="cart-item cart-item-missing" key={id}>
                      <p>This saved demo listing is no longer available.</p>
                      <button
                        className="cart-remove-button"
                        onClick={() => removeFromCart(id)}
                        type="button"
                      >
                        Remove saved entry
                      </button>
                    </li>
                  );
                }

                const image = product.images[0];
                const unavailable = !product.demoCartEnabled;
                return (
                  <li className="cart-item" key={product.id}>
                    <div
                      className={`cart-item-image product-image-${product.tone}`}
                      role="img"
                      aria-label={image.alt}
                      style={{ backgroundImage: `url("${image.src}")` }}
                    >
                      <span className="demo-label">DEMO IMAGE</span>
                    </div>
                    <div className="cart-item-info">
                      <p className="eyebrow">DEMO LISTING · NOT FOR SALE</p>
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
                          This demo pair is no longer available. Remove it
                          before checkout.
                        </p>
                      ) : null}
                    </div>
                    <div className="cart-item-price">
                      <span>DEMO PRICE · SUBTOTAL</span>
                      <strong>{formatPriceVnd(product.priceVnd)}</strong>
                      <button
                        aria-label={`Remove ${product.name} from the demo cart`}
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
            <p className="eyebrow">DEMO ONLY</p>
            <h2 id="cart-summary-title">Cart summary</h2>
            <div className="cart-summary-row">
              <span>Unique demo pairs</span>
              <strong>{cartProducts.length}</strong>
            </div>
            <div className="cart-summary-row cart-summary-total">
              <span>Demo subtotal</span>
              <strong>{formatPriceVnd(demoSubtotal)}</strong>
            </div>
            <p>No payment is collected. No real order will be placed.</p>
            <Link className="button button-lime" href="/checkout">
              Continue to demo checkout <span aria-hidden="true">↗</span>
            </Link>
            <Link className="cart-continue-link" href="/shop">
              Continue browsing
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
