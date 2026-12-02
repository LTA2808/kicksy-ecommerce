import Link from "next/link";
import { selectCampaignFeaturedProduct } from "../lib/catalog-featured";
import { formatPriceVnd } from "../lib/format-price";
import { getFeaturedCatalogProducts } from "../lib/supabase/catalog";
import DemoSneakerImage from "./demo-sneaker-image";

export function CampaignSpotlightFallback() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading featured campaign sneaker"
      className="campaign-feature"
      role="status"
    >
      <span className="visually-hidden">
        Loading featured campaign sneaker…
      </span>
      <span
        aria-hidden="true"
        className="skeleton-block campaign-spotlight-media-skeleton"
      />
      <div aria-hidden="true" className="skeleton-detail-info">
        <span className="skeleton-block skeleton-eyebrow" />
        <span className="skeleton-block skeleton-title" />
        <span className="skeleton-block skeleton-line-long" />
        <div className="skeleton-facts-grid">
          <span className="skeleton-block skeleton-fact" />
          <span className="skeleton-block skeleton-fact" />
          <span className="skeleton-block skeleton-fact" />
          <span className="skeleton-block skeleton-fact" />
        </div>
        <span className="skeleton-block skeleton-cta" />
      </div>
    </section>
  );
}

export default async function CampaignSpotlight() {
  const catalog = await getFeaturedCatalogProducts(1);
  const featuredProduct = selectCampaignFeaturedProduct(catalog.products);
  const isUnavailable = catalog.source === "unavailable";

  if (!featuredProduct) {
    return (
      <section
        aria-labelledby="campaign-empty-title"
        className="shop-empty-state campaign-empty-state"
        role={isUnavailable ? "alert" : "status"}
      >
        <p className="eyebrow">
          {isUnavailable ? "CATALOG UNAVAILABLE" : "SPOTLIGHT SILHOUETTE"}
        </p>
        <h2 id="campaign-empty-title">
          {isUnavailable
            ? "Featured sneaker unavailable right now."
            : "No published sneaker featured yet."}
        </h2>
        <p>
          {isUnavailable
            ? catalog.notice ??
              "The live sneaker catalog could not be reached. You can still review the campaign concept and proposed targets below."
            : "A published pair from the live catalog will be featured here once listings are published."}
        </p>
        <Link className="button button-lime" href="/shop">
          Visit shop <span aria-hidden="true">↗</span>
        </Link>
      </section>
    );
  }

  const featuredImage = featuredProduct.images[0];

  return (
    <section
      className="campaign-feature"
      aria-labelledby="campaign-product-title"
    >
      <div className="campaign-product-media">
        <DemoSneakerImage
          alt={featuredImage.alt || `Featured photo for ${featuredProduct.name}`}
          fallbackLabel={featuredProduct.name}
          priority
          src={featuredImage.src}
        />
        <span className="demo-label">FEATURED · {featuredProduct.number}</span>
      </div>

      <div className="campaign-product-copy">
        <p className="eyebrow">SPOTLIGHT SILHOUETTE</p>
        <h2 id="campaign-product-title">{featuredProduct.name}</h2>
        <p>{featuredProduct.description}</p>
        <dl className="campaign-product-facts">
          <div>
            <dt>Brand</dt>
            <dd>{featuredProduct.brand}</dd>
          </div>
          <div>
            <dt>Condition</dt>
            <dd>{featuredProduct.condition}</dd>
          </div>
          <div>
            <dt>EU Size</dt>
            <dd>EU {featuredProduct.euSize}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd>{formatPriceVnd(featuredProduct.priceVnd)}</dd>
          </div>
        </dl>
        <div className="campaign-cta-group">
          <Link className="button button-lime" href="/shop">
            Shop sneakers <span aria-hidden="true">↗</span>
          </Link>
          <Link
            className="editorial-link"
            href={`/products/${featuredProduct.slug}`}
          >
            View sneaker details <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
