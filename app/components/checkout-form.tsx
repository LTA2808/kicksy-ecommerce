"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DemoProduct } from "../types/product";
import type { CatalogSource } from "../types/catalog";
import { formatPriceVnd } from "../lib/format-price";
import { useDemoCart } from "./cart-provider";

type CheckoutField = "name" | "phone" | "address" | "city" | "note";
type CheckoutValues = Record<CheckoutField, string>;
type CheckoutErrors = Partial<Record<CheckoutField, string>>;

const initialValues: CheckoutValues = {
  name: "",
  phone: "",
  address: "",
  city: "",
  note: "",
};

function validate(values: CheckoutValues): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!values.name.trim()) {
    errors.name = "Enter your name.";
  }

  const phone = values.phone.trim();
  const phoneDigits = phone.replace(/\D/g, "");
  if (!phone) {
    errors.phone = "Enter a phone number.";
  } else if (!/^[+\d().\s-]+$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = "Enter a valid phone number with 7–15 digits.";
  }

  if (!values.address.trim()) {
    errors.address = "Enter a delivery address.";
  }
  if (!values.city.trim()) {
    errors.city = "Enter a city or province.";
  }
  return errors;
}

export default function CheckoutForm({
  products,
  catalogSource,
  notice,
}: {
  products: DemoProduct[];
  catalogSource: CatalogSource;
  notice?: string;
}) {
  const router = useRouter();
  const {
    productIds,
    isHydrated,
    storageWarning,
    recoveryNotice,
    completeDemoOrder,
  } = useDemoCart();
  const [values, setValues] = useState<CheckoutValues>(initialValues);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const productsById = new Map(products.map((product) => [product.id, product]));
  const cartProducts = productIds.flatMap((id) => {
    const product = productsById.get(id);
    return product ? [product] : [];
  });
  const missingProductIds = productIds.filter((id) => !productsById.has(id));
  const unavailableProducts = cartProducts.filter(
    (product) => !product.demoCartEnabled,
  );
  const demoSubtotal = cartProducts.reduce(
    (sum, product) => sum + product.priceVnd,
    0,
  );

  function updateField(field: CheckoutField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalidField = Object.keys(nextErrors)[0] as CheckoutField | undefined;
    if (firstInvalidField) {
      document.getElementById(`checkout-${firstInvalidField}`)?.focus();
      return;
    }

    if (
      catalogSource === "unavailable" ||
      missingProductIds.length > 0 ||
      unavailableProducts.length > 0
    ) {
      setSubmitError(
        "One or more demo pairs cannot be verified or are unavailable. Review your cart before continuing.",
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/demo-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: values.name,
          phone: values.phone,
          deliveryAddress: values.address,
          cityProvince: values.city,
          note: values.note,
          productIds,
        }),
      });
      const result: unknown = await response.json();
      const publicOrderCode =
        result &&
        typeof result === "object" &&
        "publicOrderCode" in result &&
        typeof result.publicOrderCode === "string"
          ? result.publicOrderCode
          : null;
      const apiError =
        result &&
        typeof result === "object" &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : null;

      if (!response.ok || !publicOrderCode) {
        setSubmitError(
          apiError ??
            "The demo order could not be confirmed. Your cart has been kept.",
        );
        return;
      }

      if (!completeDemoOrder(publicOrderCode)) {
        setSubmitError(
          "The database confirmed the order, but the demo reference was invalid. Keep this page open and contact the project team.",
        );
        return;
      }

      router.push("/order-success");
    } catch {
      setSubmitError(
        "The demo order service could not be reached. Your cart has been kept; please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isHydrated) {
    return (
      <main className="commerce-page section-shell">
        <p className="commerce-loading" role="status">
          Restoring your demo cart…
        </p>
      </main>
    );
  }

  if (catalogSource === "unavailable") {
    return (
      <main className="commerce-page section-shell">
        <section className="commerce-empty" role="alert">
          <p className="eyebrow">CATALOG UNAVAILABLE</p>
          <h1>Checkout is paused.</h1>
          <p>{notice ?? "The demo catalog could not be verified."}</p>
          <Link className="button button-lime" href="/cart">
            Return to your cart <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
    );
  }

  if (productIds.length === 0) {
    return (
      <main className="commerce-page section-shell">
        <section className="commerce-empty" aria-labelledby="checkout-empty-title">
          <p className="eyebrow">DEMO CHECKOUT</p>
          <h1 id="checkout-empty-title">Your cart is empty.</h1>
          <p>Add an available sample pair before continuing.</p>
          <Link className="button button-lime" href="/shop">
            Browse demo pairs <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="commerce-page section-shell">
      <section className="commerce-heading" aria-labelledby="checkout-title">
        <p className="eyebrow">EDUCATIONAL SIMULATION · NO PAYMENT</p>
        <h1 id="checkout-title">Demo checkout.</h1>
        <p>
          The form is for a front-end demonstration only. Do not enter real
          personal information; submitted details are saved to the configured
          demo database.
        </p>
      </section>

      {storageWarning ? (
        <p className="commerce-notice" role="status">
          Browser storage is unavailable. Your demo cart may be lost after a
          refresh.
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
      {missingProductIds.length > 0 || unavailableProducts.length > 0 ? (
        <p className="commerce-notice" role="alert">
          Some saved demo pairs are missing or unavailable. Remove them from
          your <Link href="/cart">cart</Link> before submitting.
        </p>
      ) : null}

      <div className="checkout-layout">
        <form
          autoComplete="off"
          className="checkout-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <h2>Delivery details · demo only</h2>
          <p className="checkout-form-note">
            Required fields are checked in your browser. Avoid using real
            contact or address information. Demo details are saved to Supabase
            only when the database confirms a successful demo order.
          </p>

          {Object.keys(errors).length > 0 || submitError ? (
            <div className="checkout-error-summary" role="alert">
              {submitError ||
                "Please review the highlighted fields and correct the errors."}
            </div>
          ) : null}

          <div className="checkout-fields">
            <div className="checkout-field">
              <label htmlFor="checkout-name">Customer name *</label>
              <input
                autoComplete="off"
                id="checkout-name"
                maxLength={100}
                name="name"
                onChange={(event) => updateField("name", event.target.value)}
                aria-describedby={errors.name ? "checkout-name-error" : undefined}
                aria-invalid={Boolean(errors.name)}
                required
                value={values.name}
              />
              {errors.name ? (
                <p className="checkout-field-error" id="checkout-name-error">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="checkout-field">
              <label htmlFor="checkout-phone">Phone number *</label>
              <input
                autoComplete="off"
                id="checkout-phone"
                maxLength={30}
                name="phone"
                onChange={(event) => updateField("phone", event.target.value)}
                aria-describedby={
                  errors.phone ? "checkout-phone-error" : "checkout-phone-help"
                }
                aria-invalid={Boolean(errors.phone)}
                required
                type="tel"
                value={values.phone}
              />
              {errors.phone ? (
                <p className="checkout-field-error" id="checkout-phone-error">
                  {errors.phone}
                </p>
              ) : (
                <p className="checkout-field-help" id="checkout-phone-help">
                  International formats are accepted.
                </p>
              )}
            </div>

            <div className="checkout-field checkout-field-wide">
              <label htmlFor="checkout-address">Delivery address *</label>
              <input
                autoComplete="off"
                id="checkout-address"
                maxLength={200}
                name="address"
                onChange={(event) => updateField("address", event.target.value)}
                aria-describedby={
                  errors.address ? "checkout-address-error" : undefined
                }
                aria-invalid={Boolean(errors.address)}
                required
                value={values.address}
              />
              {errors.address ? (
                <p className="checkout-field-error" id="checkout-address-error">
                  {errors.address}
                </p>
              ) : null}
            </div>

            <div className="checkout-field checkout-field-wide">
              <label htmlFor="checkout-city">City / province *</label>
              <input
                autoComplete="off"
                id="checkout-city"
                maxLength={100}
                name="city"
                onChange={(event) => updateField("city", event.target.value)}
                aria-describedby={errors.city ? "checkout-city-error" : undefined}
                aria-invalid={Boolean(errors.city)}
                required
                value={values.city}
              />
              {errors.city ? (
                <p className="checkout-field-error" id="checkout-city-error">
                  {errors.city}
                </p>
              ) : null}
            </div>

            <div className="checkout-field checkout-field-wide">
              <label htmlFor="checkout-note">Optional note</label>
              <textarea
                id="checkout-note"
                autoComplete="off"
                maxLength={500}
                name="note"
                onChange={(event) => updateField("note", event.target.value)}
                rows={4}
                value={values.note}
              />
            </div>
          </div>

          <p className="checkout-demo-warning">
            No card or payment details are requested. Submitting saves a
            fictional demo order record in Supabase; it does not place a
            commercial order or collect payment.
          </p>
          <button
            className="button button-lime checkout-submit"
            disabled={
              isSubmitting ||
              missingProductIds.length > 0 ||
              unavailableProducts.length > 0
            }
            type="submit"
          >
            {isSubmitting ? "Creating demo confirmation…" : "Simulate demo order"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <aside
          className="checkout-summary"
          aria-labelledby="checkout-summary-title"
        >
          <p className="eyebrow">DEMO PRICES · NO AMOUNT DUE</p>
          <h2 id="checkout-summary-title">Order summary</h2>
          <ul className="checkout-summary-items">
            {cartProducts.map((product) => (
              <li key={product.id}>
                <span>
                  {product.name}
                  <small>
                    EU {product.euSize} · {product.condition} · demo pair
                  </small>
                </span>
                <strong>{formatPriceVnd(product.priceVnd)}</strong>
              </li>
            ))}
          </ul>
          <div className="checkout-summary-total">
            <span>DEMO SUBTOTAL</span>
            <strong>{formatPriceVnd(demoSubtotal)}</strong>
          </div>
          <p>Sample prices only. No shipping charge or payment is calculated.</p>
        </aside>
      </div>
    </main>
  );
}
