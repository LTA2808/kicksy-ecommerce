import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import AddToCartButton from "../../components/add-to-cart-button";
import ProductGallery from "../../components/product-gallery";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { formatPriceVnd } from "../../lib/format-price";
import { formatPlainProductText } from "../../lib/format-product-text";
import { getCatalogProducts } from "../../lib/supabase/catalog";

function PlainTextBlocks({
  text,
  emptyFallback,
}: {
  text: string;
  emptyFallback?: string;
}) {
  const paragraphs = formatPlainProductText(text);
  if (paragraphs.length === 0) {
    return emptyFallback ? <p>{emptyFallback}</p> : null;
  }

  return (
    <div className="detail-prose">
      {paragraphs.map((lines, paragraphIndex) => (
        <p key={paragraphIndex}>
          {lines.map((line, lineIndex) => (
            <Fragment key={lineIndex}>
              {lineIndex > 0 ? <br /> : null}
              {line}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalogProducts({ slug });
  const product = catalog.products.find((item) => item.slug === slug);

  return {
    title: product ? `${product.name} — KICKSY.` : "Sneaker — KICKSY.",
    description: product
      ? `${product.name} (${product.brand}, EU ${product.euSize}, ${product.condition}) pre-owned sneaker at KICKSY.`
      : "Pre-owned sneaker listing at KICKSY.",
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalogProducts({ slug });
  const product = catalog.products.find((item) => item.slug === slug);

  if (!product && catalog.source !== "unavailable") {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="product-detail-page section-shell" id="main-content" tabIndex={-1}>
        {product ? (
          <>
            <nav className="product-breadcrumb" aria-label="Breadcrumb">
              <Link href="/shop">Shop</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{product.name}</span>
            </nav>

            {catalog.notice ? (
              <p className="catalog-notice" role="status">
                {catalog.notice}
              </p>
            ) : null}

            <div className="product-detail-grid">
              <ProductGallery images={product.images} />

              <section className="product-detail-info" aria-labelledby="product-name">
                <p className="eyebrow">PRE-OWNED · SINGLE PAIR</p>
                <p className="detail-brand">{product.brand}</p>
                <h1 id="product-name">{product.name}</h1>
                <p className="detail-category">
                  {product.condition.toUpperCase()} · EU {product.euSize}
                </p>

                <div className="detail-price">
                  <span>PRICE</span>
                  <strong>{formatPriceVnd(product.priceVnd)}</strong>
                </div>

                <div className="detail-facts">
                  <div>
                    <span>Brand</span>
                    <strong>{product.brand}</strong>
                  </div>
                  <div>
                    <span>Size</span>
                    <strong>EU {product.euSize}</strong>
                  </div>
                  <div>
                    <span>Condition</span>
                    <strong>{product.condition}</strong>
                  </div>
                  <div>
                    <span>Availability</span>
                    <strong>
                      {product.demoCartEnabled
                        ? "Available (single pair)"
                        : "Unavailable"}
                    </strong>
                  </div>
                </div>

                <section className="detail-description" aria-labelledby="description-title">
                  <h2 id="description-title">Product Description</h2>
                  <PlainTextBlocks text={product.description} />
                </section>

                <section className="detail-description" aria-labelledby="wear-title">
                  <h2 id="wear-title">Condition &amp; Wear Notes</h2>
                  <PlainTextBlocks
                    emptyFallback="No additional wear notes recorded."
                    text={product.wearDescription}
                  />
                </section>

                <section className="detail-description" aria-labelledby="details-title">
                  <h2 id="details-title">Specifications</h2>
                  <dl className="detail-list">
                    <div>
                      <dt>SKU</dt>
                      <dd>{product.sku}</dd>
                    </div>
                    <div>
                      <dt>Brand</dt>
                      <dd>{product.brand}</dd>
                    </div>
                    <div>
                      <dt>EU size</dt>
                      <dd>EU {product.euSize}</dd>
                    </div>
                    <div>
                      <dt>Condition</dt>
                      <dd>{product.condition}</dd>
                    </div>
                    <div>
                      <dt>Availability</dt>
                      <dd>
                        {product.status === "available"
                          ? "Available (single pair)"
                          : product.status === "reserved"
                            ? "Reserved"
                            : "Sold"}
                      </dd>
                    </div>
                  </dl>
                </section>

                <div
                  className={`detail-cart-status ${
                    product.demoCartEnabled ? "is-enabled" : "is-disabled"
                  }`}
                >
                  <span aria-hidden="true" className="detail-cart-status-dot" />
                  <span>
                    Status:{" "}
                    <strong>
                      {product.demoCartEnabled
                        ? "Available in this preview"
                        : "Unavailable"}
                    </strong>
                  </span>
                </div>

                <AddToCartButton
                  demoCartEnabled={product.demoCartEnabled}
                  productId={product.id}
                />
                <p className="future-feature-note">
                  Checkout runs in simulation mode — no payment is charged and no
                  physical shipment is dispatched.
                </p>
                <Link className="detail-back-link" href="/shop">
                  <span aria-hidden="true">←</span> Back to all sneakers
                </Link>
              </section>
            </div>
          </>
        ) : (
          <div className="shop-empty-state" role="alert">
            <p className="eyebrow">CATALOG UNAVAILABLE</p>
            <h1>Listing unavailable right now.</h1>
            <p>{catalog.notice}</p>
            <Link className="button button-lime" href="/shop">
              Return to shop <span aria-hidden="true">↗</span>
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
