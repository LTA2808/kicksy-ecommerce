"use client";

import { useEffect, useRef, useState } from "react";

type DemoSneakerImageProps = {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fallbackLabel?: string;
};

export default function DemoSneakerImage({
  src,
  alt,
  className = "",
  priority = false,
  fallbackLabel = "Product photo",
}: DemoSneakerImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) {
      return;
    }
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setLoadedSrc(src);
      } else {
        setFailedSrc(src);
      }
    }
  }, [src]);

  const isFailed = failedSrc === src;
  const isLoaded = loadedSrc === src;

  return (
    <div className={`demo-image-wrap ${isLoaded ? "is-loaded" : ""}`}>
      {!isLoaded && !isFailed ? (
        <span aria-hidden="true" className="demo-image-skeleton" />
      ) : null}

      {isFailed ? (
        <div className="demo-image-fallback" role="img" aria-label={alt}>
          <span className="eyebrow">KICKSY</span>
          <strong>{fallbackLabel}</strong>
          <small>Image unavailable</small>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={imgRef}
          alt={alt}
          className={`demo-image-el ${className}`.trim()}
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          onError={() => setFailedSrc(src)}
          onLoad={() => setLoadedSrc(src)}
          src={src}
        />
      )}
    </div>
  );
}
