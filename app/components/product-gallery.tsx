"use client";

import { useState } from "react";
import type { DemoImage } from "../types/product";

export default function ProductGallery({ images }: { images: DemoImage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];

  return (
    <div className="product-gallery" role="group" aria-label="Illustrative image gallery">
      <div
        className="product-gallery-main"
        role="img"
        aria-label={activeImage.alt}
        style={{ backgroundImage: `url("${activeImage.src}")` }}
      >
        <span className="demo-label">ILLUSTRATIVE IMAGE</span>
        <span className="gallery-count">
          {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
      </div>
      <div className="product-gallery-thumbnails" aria-label="Choose a reference image">
        {images.map((image, index) => (
          <button
            aria-label={`Show illustrative image ${index + 1}`}
            aria-pressed={activeIndex === index}
            className={`product-gallery-thumbnail${activeIndex === index ? " is-active" : ""}`}
            key={`${image.src}-${index}`}
            onClick={() => setActiveIndex(index)}
            style={{ backgroundImage: `url("${image.src}")` }}
            type="button"
          />
        ))}
      </div>
      <p className="gallery-disclaimer">
        These are general visual references, not verified photos or multiple
        views of the fictional listing.
      </p>
    </div>
  );
}
