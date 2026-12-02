type LoadingVariant = "shop" | "detail" | "cart" | "checkout" | "default";

export default function LoadingState({
  label,
  variant = "default",
}: {
  label: string;
  variant?: LoadingVariant;
}) {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="skeleton-page section-shell"
      id="main-content"
      role="status"
      tabIndex={-1}
    >
      <span className="visually-hidden">{label}</span>

      <div aria-hidden="true" className="skeleton-header-bar">
        <span className="skeleton-block skeleton-logo" />
        <div className="skeleton-nav-group">
          <span className="skeleton-block skeleton-pill" />
          <span className="skeleton-block skeleton-pill" />
          <span className="skeleton-block skeleton-pill" />
        </div>
      </div>

      {variant === "shop" ? (
        <div aria-hidden="true" className="skeleton-stack">
          <div className="skeleton-intro">
            <span className="skeleton-block skeleton-eyebrow" />
            <span className="skeleton-block skeleton-title" />
            <span className="skeleton-block skeleton-subtitle" />
          </div>
          <div className="skeleton-block skeleton-filter-bar" />
          <div className="skeleton-grid">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="skeleton-card" key={index}>
                <span className="skeleton-block skeleton-card-media" />
                <div className="skeleton-card-body">
                  <span className="skeleton-block skeleton-line-short" />
                  <span className="skeleton-block skeleton-line-med" />
                  <span className="skeleton-block skeleton-line-long" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : variant === "detail" ? (
        <div aria-hidden="true" className="skeleton-detail-grid">
          <div>
            <span className="skeleton-block skeleton-gallery-main" />
            <div className="skeleton-thumbs">
              <span className="skeleton-block skeleton-thumb" />
              <span className="skeleton-block skeleton-thumb" />
              <span className="skeleton-block skeleton-thumb" />
            </div>
          </div>
          <div className="skeleton-detail-info">
            <span className="skeleton-block skeleton-eyebrow" />
            <span className="skeleton-block skeleton-title" />
            <span className="skeleton-block skeleton-price-bar" />
            <div className="skeleton-facts-grid">
              <span className="skeleton-block skeleton-fact" />
              <span className="skeleton-block skeleton-fact" />
              <span className="skeleton-block skeleton-fact" />
              <span className="skeleton-block skeleton-fact" />
            </div>
            <span className="skeleton-block skeleton-cta" />
          </div>
        </div>
      ) : variant === "cart" || variant === "checkout" ? (
        <div aria-hidden="true" className="skeleton-stack">
          <div className="skeleton-intro">
            <span className="skeleton-block skeleton-eyebrow" />
            <span className="skeleton-block skeleton-title" />
          </div>
          <div className="skeleton-commerce-grid">
            <div className="skeleton-stack">
              <span className="skeleton-block skeleton-row-card" />
              <span className="skeleton-block skeleton-row-card" />
            </div>
            <span className="skeleton-block skeleton-summary-card" />
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="skeleton-stack">
          <div className="skeleton-intro">
            <span className="skeleton-block skeleton-eyebrow" />
            <span className="skeleton-block skeleton-title" />
            <span className="skeleton-block skeleton-subtitle" />
          </div>
          <span className="skeleton-block skeleton-summary-card" />
        </div>
      )}
    </main>
  );
}
