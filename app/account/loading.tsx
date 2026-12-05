import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export default function AccountLoading() {
  return (
    <>
      <SiteHeader />
      <main
        aria-busy="true"
        aria-live="polite"
        className="account-page"
        id="main-content"
        tabIndex={-1}
      >
        <div className="account-shell">
          <p className="eyebrow">LOADING YOUR ACCOUNT</p>
          <div className="account-loading-card">
            <span aria-hidden="true" className="account-loading-mark">
              ✳
            </span>
            <p>Verifying your sign-in…</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
