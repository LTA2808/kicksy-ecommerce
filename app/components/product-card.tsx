import Link from "next/link";
import { formatPriceVnd } from "../lib/format-price";
import type { DemoProduct } from "../types/product";

export default function ProductCard({ product }: { product: DemoProduct }) {
  const image = product.images[0];

  return (
    <Link
      className="product-card-link"
      href={`/products/${product.slug}`}
      aria-label={`View demo listing for ${product.name}`}
    >
      <article className="product-card">
        <div
          className={`product-image product-image-${product.tone}`}
          role="img"
          aria-label={image.alt}
          style={{ backgroundImage: `url("${image.src}")` }}
        >
          <span className="demo-label">DEMO LISTING</span>
          <span className="product-number">{product.number} · DEMO</span>
        </div>
        <div className="product-details">
          <div className="product-card-heading">
            <p className="product-category">{product.category}</p>
            <span className="product-brand">{product.brand}</span>
          </div>
          <h3>{product.name}</h3>
          <div className="product-meta">
            <span>{product.color}</span>
            <span className="sample-status">{product.condition}</span>
          </div>
          <div className="product-price-row">
            <span>DEMO PRICE</span>
            <strong>{formatPriceVnd(product.priceVnd)}</strong>
          </div>
        </div>
      </article>
    </Link>
  );
}
