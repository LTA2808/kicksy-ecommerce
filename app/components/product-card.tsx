import Link from "next/link";
import { formatPriceVnd } from "../lib/format-price";
import type { DemoProduct } from "../types/product";
import DemoSneakerImage from "./demo-sneaker-image";

export default function ProductCard({
  product,
  priority = false,
}: {
  product: DemoProduct;
  priority?: boolean;
}) {
  const image = product.images[0];
  const isAvailable = product.status === "available";
  const topBadge =
    product.status === "reserved"
      ? "RESERVED"
      : product.status === "sold"
        ? "SOLD"
        : "PRE-OWNED";
  const displaySubtext =
    product.color === "Illustrative reference only · demo"
      ? `EU ${product.euSize} · ${
          isAvailable
            ? "Single pair"
            : product.status === "reserved"
              ? "Reserved"
              : "Sold"
        }`
      : product.color.replace(/\s*\(demo\)/gi, "");

  return (
    <Link
      className="product-card-link"
      href={`/products/${product.slug}`}
      aria-label={`View ${product.name}`}
    >
      <article className="product-card">
        <div className={`product-image product-image-${product.tone}`}>
          <DemoSneakerImage
            alt={image.alt}
            fallbackLabel={product.name}
            priority={priority}
            src={image.src}
          />
          <span
            className={`demo-label${
              isAvailable ? "" : " demo-label-unavailable"
            }`}
          >
            {topBadge}
          </span>
          <span className="product-number">{product.number}</span>
          {product.images.length > 1 ? (
            <span className="product-photo-count">
              {product.images.length} photos
            </span>
          ) : null}
        </div>
        <div className="product-details">
          <div className="product-card-heading">
            <p className="product-category">{product.brand}</p>
            <span className="product-size-pill">EU {product.euSize}</span>
          </div>
          <h3>{product.name}</h3>
          <div className="product-meta">
            <span className="product-color">{displaySubtext}</span>
            <span className="sample-status">
              <span aria-hidden="true" />
              {product.condition}
            </span>
          </div>
          <div className="product-price-row">
            <span>PRICE</span>
            <strong>{formatPriceVnd(product.priceVnd)}</strong>
          </div>
        </div>
      </article>
    </Link>
  );
}
