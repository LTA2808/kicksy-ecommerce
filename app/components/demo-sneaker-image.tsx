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
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, true>>({});
  const [failedSrcs, setFailedSrcs] = useState<Record<string, true>>({});

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete) {
      return;
    }
    if (img.naturalWidth > 0) {
      setLoadedSrcs((current) =>
        current[src] ? current : { ...current, [src]: true },
      );
    } else {
      setFailedSrcs((current) =>
        current[src] ? current : { ...current, [src]: true },
      );
    }
  }, [src]);

  const isFailed = Boolean(failedSrcs[src]);
  const isLoaded = priority || Boolean(loadedSrcs[src]);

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
          className={`demo-image-el${priority ? " is-priority" : ""} ${className}`.trim()}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          onError={() =>
            setFailedSrcs((current) =>
              current[src] ? current : { ...current, [src]: true },
            )
          }
          onLoad={() =>
            setLoadedSrcs((current) =>
              current[src] ? current : { ...current, [src]: true },
            )
          }
          src={src}
        />
      )}
    </div>
  );
}
