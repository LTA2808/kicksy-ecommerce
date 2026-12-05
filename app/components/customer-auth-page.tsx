import Link from "next/link";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";
import CustomerAuthForm, {
  type CustomerAuthMode,
} from "./customer-auth-form";

type CustomerAuthPageProps = {
  mode: CustomerAuthMode;
  title: string;
  eyebrow: string;
  description: string;
  notice?: { tone: "success" | "error"; text: string };
};

export default function CustomerAuthPage({
  mode,
  title,
  eyebrow,
  description,
  notice,
}: CustomerAuthPageProps) {
  return (
    <>
      <SiteHeader />
      <main className="customer-auth-page" id="main-content" tabIndex={-1}>
        <div className="customer-auth-layout">
          <aside className="customer-auth-editorial">
            <p className="eyebrow">KICKSY · CUSTOMER ACCESS</p>
            <div>
              <span className="customer-auth-mark" aria-hidden="true">
                ✳
              </span>
              <h2>
                Good kicks.
                <br />
                <span>Good to go.</span>
              </h2>
              <p>
                Your space for the next pair, the next find, and everything
                worth keeping in rotation.
              </p>
            </div>
            <Link className="customer-auth-back-link" href="/shop">
              Explore the rotation <span aria-hidden="true">↗</span>
            </Link>
          </aside>

          <section
            aria-labelledby="customer-auth-title"
            className="customer-auth-card"
          >
            <p className="eyebrow">{eyebrow}</p>
            <h1 id="customer-auth-title">{title}</h1>
            <p className="customer-auth-description">{description}</p>
            <CustomerAuthForm initialNotice={notice} mode={mode} />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
