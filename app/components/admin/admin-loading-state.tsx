export default function AdminLoadingState() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="admin-shell"
      id="main-content"
      role="status"
      tabIndex={-1}
    >
      <span className="visually-hidden">Verifying admin access…</span>
      <div aria-hidden="true" className="admin-skeleton-header">
        <div className="admin-header-inner">
          <span className="skeleton-block skeleton-logo" />
          <div className="skeleton-nav-group">
            <span className="skeleton-block skeleton-pill" />
            <span className="skeleton-block skeleton-pill" />
            <span className="skeleton-block skeleton-pill" />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="admin-main">
        <div className="skeleton-intro">
          <span className="skeleton-block skeleton-eyebrow" />
          <span className="skeleton-block skeleton-title" />
          <span className="skeleton-block skeleton-subtitle" />
        </div>
        <div className="admin-stats-grid admin-skeleton-stats">
          {Array.from({ length: 4 }, (_, index) => (
            <span className="skeleton-block admin-skeleton-kpi" key={index} />
          ))}
        </div>
      </div>
    </main>
  );
}
