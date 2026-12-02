import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AddToCartButton from "../../components/add-to-cart-button";
import ProductGallery from "../../components/product-gallery";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { demoProducts } from "../../data/demo-products";
import { formatPriceVnd } from "../../lib/format-price";
import { getCatalogProducts } from "../../lib/supabase/catalog";

export function generateStaticParams() {
  return demoProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = demoProducts.find((item) => item.slug === slug);

  return {
    title: product ? `${product.name} — KICKSY demo` : "Demo sneaker — KICKSY",
    description: product
      ? `${product.name} is a fictional KICKSY sneaker listing for educational demonstration only.`
      : "Fictional sneaker listing for the KICKSY educational demo.",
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
      <main className="product-detail-page section-shell">
        {product ? (
          <>
            <nav className="product-breadcrumb" aria-label="Breadcrumb">
              <Link href="/shop">Demo shop</Link>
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
                <p className="eyebrow">FICTIONAL DEMO LISTING · NOT FOR SALE</p>
                <p className="detail-brand">{product.brand} · fictional label</p>
                <h1 id="product-name">{product.name}</h1>
                <p className="detail-category">{product.category}</p>

                <div className="detail-price">
                  <span>DEMO PRICE · NOT A REAL OFFER</span>
                  <strong>{formatPriceVnd(product.priceVnd)}</strong>
                </div>

                <div className="detail-facts">
                  <div>
                    <span>Brand label</span>
                    <strong>{product.brand}</strong>
                  </div>
                  <div>
                    <span>EU size · demo</span>
                    <strong>EU {product.euSize}</strong>
                  </div>
                  <div>
                    <span>Sample condition grade</span>
                    <strong>{product.condition}</strong>
                  </div>
                  <div>
                    <span>Stock status</span>
                    <strong>{product.stockStatus}</strong>
                  </div>
                  <div>
                    <span>Demo cart status</span>
                    <strong>
                      {product.demoCartEnabled
                        ? "Available in this simulation only"
                        : "Unavailable in this simulation"}
                    </strong>
                  </div>
                </div>

                <section className="detail-description" aria-labelledby="description-title">
                  <h2 id="description-title">Demo description</h2>
                  <p>{product.description}</p>
                </section>

                <section className="detail-description" aria-labelledby="wear-title">
                  <h2 id="wear-title">Wear &amp; condition notes</h2>
                  <p>{product.wearDescription}</p>
                </section>

                <section className="detail-description" aria-labelledby="details-title">
                  <h2 id="details-title">Sample details</h2>
                  <dl className="detail-list">
                    {product.details.map((detail) => (
                      <div key={detail.label}>
                        <dt>{detail.label}</dt>
                        <dd>{detail.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <AddToCartButton
                  demoCartEnabled={product.demoCartEnabled}
                  productId={product.id}
                />
                <p className="future-feature-note">
                  Cart and checkout only simulate a student-project flow.
                  Nothing can be purchased, and no real stock is represented.
                </p>
                <Link className="detail-back-link" href="/shop">
                  <span aria-hidden="true">←</span> Back to all demo pairs
                </Link>
              </section>
            </div>

            <p className="detail-demo-disclaimer">
              Educational sample only: brand labels, prices, sizes, condition,
              wear notes, stock status and imagery are fictional and
              unverified. Images are illustrative references, not photos of an
              actual item.
            </p>
          </>
        ) : (
          <div className="shop-empty-state" role="alert">
            <p className="eyebrow">CATALOG UNAVAILABLE</p>
            <h1>We can’t verify this demo listing.</h1>
            <p>{catalog.notice}</p>
            <Link className="button button-lime" href="/shop">
              Return to the demo shop <span aria-hidden="true">↗</span>
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
