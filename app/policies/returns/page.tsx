import type { Metadata } from "next";
import Link from "next/link";
import EditorialPage, { EditorialHero } from "../../components/editorial-page";

export const metadata: Metadata = {
  title: "Proposed Returns Policy — KICKSY",
  description:
    "A clearly proposed returns and dispute process for a possible future KICKSY marketplace; no real returns or refunds are available.",
};

export default function ProposedReturnsPage() {
  return (
    <EditorialPage className="editorial-page-article">
      <article className="article-container policy-container">
        <EditorialHero
          eyebrow="PROPOSED POLICY · NOT IN OPERATION"
          title="A fair way to resolve a mismatch."
          description="The following is a coursework proposal for a hypothetical future marketplace. KICKSY does not currently accept returns, issue refunds or fulfil real orders."
        />
        <div className="policy-status-banner">
          PROPOSAL ONLY · NO REAL PAYMENT OR REFUND CAPABILITY
        </div>
        <div className="article-body">
          <section className="article-section">
            <p className="eyebrow">PROPOSED · 01</p>
            <h2>When a return could be considered</h2>
            <p>
              A future service could review a request where the received pair
              materially differs from the listing—for example, an undisclosed
              defect, a different item or a condition description that does not
              match the evidence provided. Any eligibility period and final
              conditions would need to be published and approved before a
              real launch.
            </p>
            <p>
              A sizing preference alone may not demonstrate a listing
              discrepancy. A proposed policy should explain this clearly before
              a buyer commits to a real transaction.
            </p>
          </section>
          <section className="article-section">
            <p className="eyebrow">PROPOSED · 02</p>
            <h2>How condition concerns could be reviewed</h2>
            <ul>
              <li>Keep the listing description and any order reference.</li>
              <li>Describe the specific difference and when it was noticed.</li>
              <li>Share relevant photos through a private, approved channel.</li>
              <li>Allow a trained support person to review both accounts.</li>
            </ul>
            <p>
              A future operator should avoid asking customers to post personal
              details publicly and should explain how evidence is stored and
              deleted.
            </p>
          </section>
          <section className="article-section">
            <p className="eyebrow">PROPOSED · 03</p>
            <h2>Possible resolution steps</h2>
            <p>
              The proposed process is: acknowledge the report, review the
              listing and evidence, communicate the decision with reasons, and
              if an eligible return is agreed, provide safe return instructions
              and confirm receipt before any applicable refund process.
            </p>
            <p>
              These are design notes, not a promise of service or a legal
              remedy. This demo has no real payment method, return-label
              workflow or refund system.
            </p>
          </section>
          <section className="article-section">
            <p className="eyebrow">CURRENT IMPLEMENTATION</p>
            <h2>What happens today</h2>
            <p>
              Checkout creates DEMO records for coursework only. No real money
              is collected, no item is shipped, and no refund can be issued.
              The demo order status is not proof of a commercial transaction.
            </p>
          </section>
        </div>
        <nav className="policy-cross-links" aria-label="Related project policies">
          <Link className="editorial-link" href="/policies/privacy">
            Privacy information <span aria-hidden="true">↗</span>
          </Link>
          <Link className="editorial-link" href="/faq">
            Read project FAQ <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </article>
    </EditorialPage>
  );
}
