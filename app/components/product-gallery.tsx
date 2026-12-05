"use client";

import { useRef, useState } from "react";
import type { DemoImage } from "../types/product";
import DemoSneakerImage from "./demo-sneaker-image";

const SWIPE_THRESHOLD_PX = 40;

export default function ProductGallery({ images }: { images: DemoImage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeImage = images[activeIndex];
  const hasMultiple = images.length > 1;

  function showPrevious() {
    if (!hasMultiple) return;
    setActiveIndex((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  }

  function showNext() {
    if (!hasMultiple) return;
    setActiveIndex((current) =>
      current === images.length - 1 ? 0 : current + 1,
    );
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!hasMultiple) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPrevious();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showNext();
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(images.length - 1);
    }
  }

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (!hasMultiple || event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    if (!hasMultiple || !touchStartRef.current || event.changedTouches.length === 0) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (
      Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.2
    ) {
      if (deltaX < 0) {
        showNext();
      } else {
        showPrevious();
      }
    }
  }

  return (
    <div
      className="product-gallery"
      role="group"
      aria-label="Product image gallery"
      aria-roledescription="carousel"
      onKeyDown={handleKeyDown}
    >
      <div
        className="product-gallery-main"
        onTouchEnd={handleTouchEnd}
        onTouchStart={handleTouchStart}
      >
        <DemoSneakerImage
          alt={activeImage.alt}
          fallbackLabel="Product photo"
          priority
          src={activeImage.src}
        />
        <span className="gallery-count" aria-live="polite">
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
              aria-label={`View image ${index + 1} of ${images.length}`}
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
                priority={index < 3}
                src={image.src}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
