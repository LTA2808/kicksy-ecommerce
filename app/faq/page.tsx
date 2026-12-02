import type { Metadata } from "next";
import Link from "next/link";
import EditorialPage, { EditorialHero } from "../components/editorial-page";

export const metadata: Metadata = {
  title: "FAQ — KICKSY.",
  description:
    "Answers about EU sizing, condition grades, authenticity boundaries, simulated checkout, shipping, returns and privacy.",
};

const questions = [
  {
    question: "How do I choose the right EU size?",
    answer:
      "Fit can vary by silhouette, upper material, toe-box width and sock thickness. Always compare your usual EU sizing across brands alongside our Sizing Guide before selecting a pair.",
  },
  {
    question: "What do the condition grades (Like New, Good, Fair) mean?",
    answer:
      "Condition grades summarize overall cosmetic and sole wear across three tiers: Like New, Good and Fair. Note that KICKSY does not currently provide independent third-party physical inspection certificates.",
  },
  {
    question: "Does KICKSY offer independent sneaker authentication?",
    answer:
      "No. KICKSY does not currently run an independent authentication lab, warranty program or certification guarantee on preview listings.",
  },
  {
    question: "What happens when I submit an order at checkout?",
    answer:
      "Checkout runs in simulation mode: submitting records an order reference in the configured database, without requesting card details, charging payment or booking courier dispatch.",
  },
  {
    question: "Are shipping and cash-on-delivery supported?",
    answer:
      "No. Physical delivery, courier tracking and payment collection are offline on this storefront.",
  },
  {
    question: "How do returns and refunds work?",
    answer:
      "Because no payments or real shipments are processed, returns and refunds are not active. You can read the proposed returns framework on our Returns Policy page.",
  },
  {
    question: "How is information entered during checkout handled?",
    answer:
      "Simulated checkout submissions may be stored in the configured database and viewed in the protected admin portal. Please avoid entering sensitive real personal data; see the Privacy page for full details.",
  },
];

export default function FaqPage() {
  return (
    <EditorialPage>
      <div className="editorial-container">
        <EditorialHero
          eyebrow="SUPPORT & INFORMATION"
          title="Good questions, clear answers."
          description="Everything you need to know about sizing, condition tiers, and what is currently active vs. simulated on KICKSY."
        />
        <section className="faq-list" aria-label="Frequently asked questions">
          {questions.map((item, index) => (
            <details className="faq-item" key={item.question}>
              <summary>
                <span className="faq-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item.question}</span>
                <span className="faq-toggle" aria-hidden="true">+</span>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>
        <p className="editorial-disclaimer">
          Need more information? Check the{" "}
          <Link href="/contact">contact preview form</Link> (validates locally
          without sending messages), or review{" "}
          <Link href="/policies/privacy">privacy information</Link> and{" "}
          <Link href="/policies/returns">returns policy details</Link>.
        </p>
      </div>
    </EditorialPage>
  );
}
