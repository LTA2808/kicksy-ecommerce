"use client";

import { useState } from "react";
import type { DemoImage } from "../types/product";
import DemoSneakerImage from "./demo-sneaker-image";

export default function ProductGallery({ images }: { images: DemoImage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];
  const hasMultiple = images.length > 1;

  function showPrevious() {
    setActiveIndex((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  }

  function showNext() {
    setActiveIndex((current) =>
      current === images.length - 1 ? 0 : current + 1,
    );
  }

  return (
    <div
      className="product-gallery"
      role="group"
      aria-label="Product image gallery"
    >
      <div className="product-gallery-main">
        <DemoSneakerImage
          alt={activeImage.alt}
          fallbackLabel="Product photo"
          priority
          src={activeImage.src}
        />
        <span className="gallery-count">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(images.length).padStart(2, "0")}
        </span>
        {hasMultiple ? (
          <div className="gallery-nav-controls">
            <button
              aria-label="Previous image"
              className="gallery-arrow-button"
              onClick={showPrevious}
              type="button"
            >
              ←
            </button>
            <button
              aria-label="Next image"
              className="gallery-arrow-button"
              onClick={showNext}
              type="button"
            >
              →
            </button>
          </div>
        ) : null}
      </div>

      {hasMultiple ? (
        <div
          className="product-gallery-thumbnails"
          aria-label="Choose a product image"
        >
          {images.map((image, index) => (
            <button
              aria-label={`View image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`product-gallery-thumbnail${
                activeIndex === index ? " is-active" : ""
              }`}
              key={`${image.src}-${index}`}
              onClick={() => setActiveIndex(index)}
              type="button"
            >
              <DemoSneakerImage
                alt=""
                fallbackLabel={`Photo ${index + 1}`}
                src={image.src}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
