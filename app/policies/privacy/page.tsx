import type { Metadata } from "next";
import Link from "next/link";
import EditorialPage, { EditorialHero } from "../../components/editorial-page";

export const metadata: Metadata = {
  title: "Privacy Information — KICKSY Demo",
  description:
    "How the KICKSY educational demo handles checkout test details, browser cart data and access to demo orders.",
};

const privacySections = [
  {
    title: "What the demo collects",
    paragraphs: [
      "If you submit the demo checkout, the form sends the name, phone number, delivery address, city or province, optional note and selected demo product IDs. The server calculates the demo total and saves a DEMO order and its line items to the configured Supabase database.",
      "For basic checkout abuse limiting, the server derives a keyed HMAC from the forwarded network address and stores that pseudonymous key with rate-limit timing/count data. The order endpoint does not store the raw address as its rate-limit key.",
      "The cart stores selected product IDs in your browser’s localStorage. The contact page is validation-only: it does not transmit or save form entries.",
    ],
  },
  {
    title: "Why the data is used",
    paragraphs: [
      "Checkout details are used only to demonstrate order creation, product reservation and the protected admin order workflow for coursework. No delivery, payment collection or commercial fulfilment takes place.",
      "Please use fictional test information. Do not enter real names, phone numbers, addresses or sensitive notes.",
    ],
  },
  {
    title: "Who can access demo orders",
    paragraphs: [
      "Order and customer fields are not publicly readable through the application. Admin access is restricted by a server-verified Supabase Auth session and a database-backed admin assignment. The project owner and authorized database administrators may also have access through Supabase project administration.",
      "The application uses a server-side credential for demo order creation where configured. Privileged credentials are not intended for browser code.",
    ],
  },
  {
    title: "Retention and deletion",
    paragraphs: [
      "There is no automatic order-retention or deletion schedule implemented in this project. DEMO order records may remain in the configured database until the project owner removes them or retires the project. Browser cart IDs remain in localStorage until cleared by the user or browser.",
      "Supabase data handling depends on the project’s own configuration and provider terms. This page does not claim legal approval, a compliance certification or a particular encryption standard.",
    ],
  },
  {
    title: "Educational project status",
    paragraphs: [
      "KICKSY is a university assignment, not an operating commercial service. This page describes the current demo implementation for learning purposes and is not legal advice or a statement that a production privacy program is in place.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <EditorialPage className="editorial-page-article">
      <article className="article-container policy-container">
        <EditorialHero
          eyebrow="POLICY INFORMATION · EDUCATIONAL DEMO"
          title="Privacy, explained plainly."
          description="This page describes the current KICKSY coursework demo, including what happens when you submit test checkout details."
        />
        <div className="article-body">
          {privacySections.map((section, index) => (
            <section className="article-section" key={section.title}>
              <p className="eyebrow">SECTION · {String(index + 1).padStart(2, "0")}</p>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
        <p className="editorial-disclaimer">
          Do not use the demo with real customer data. No legal review or
          operational privacy service is claimed.
        </p>
        <nav className="policy-cross-links" aria-label="Related project policies">
          <Link className="editorial-link" href="/policies/returns">
            Proposed returns policy <span aria-hidden="true">↗</span>
          </Link>
          <Link className="editorial-link" href="/faq">
            Read project FAQ <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </article>
    </EditorialPage>
  );
}
