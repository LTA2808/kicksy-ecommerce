import type { Metadata } from "next";
import EditorialPage, { EditorialHero } from "../components/editorial-page";

export const metadata: Metadata = {
  title: "FAQ — KICKSY Student Project",
  description:
    "Answers about sample sizing, condition grades, authenticity, demo checkout, delivery, returns and privacy.",
};

const questions = [
  {
    question: "Can the size label guarantee that a sneaker will fit me?",
    answer:
      "No. Fit can vary by model, shape, width, material, socks and personal preference. KICKSY’s sizes are fictional examples. For a real pre-owned purchase, compare measurements and model-specific guidance and ask how any measurement was taken.",
  },
  {
    question: "Are the condition grades based on an inspection?",
    answer:
      "No. The grades and wear descriptions on this website are sample content only; no physical sneakers have been inspected. In a future marketplace, grades should be defined and accompanied by photos of the exact pair and disclosed defects.",
  },
  {
    question: "Does KICKSY verify sneaker authenticity?",
    answer:
      "No. The project does not authenticate products, certify brand labels or verify sellers. A brand name or image in a demo listing is fictional or illustrative and is not evidence of authenticity.",
  },
  {
    question: "Does demo checkout create a real order?",
    answer:
      "It can save a clearly labeled DEMO order to the configured Supabase database so the project can demonstrate order workflows. It is not a real purchase, and no payment is requested or processed. Use fictional test information only.",
  },
  {
    question: "Will KICKSY deliver a pair or take payment?",
    answer:
      "No. The website has no operational shipping, delivery or payment service. Demo order statuses do not indicate that a product exists or will be dispatched.",
  },
  {
    question: "Can I return an item or receive a refund?",
    answer:
      "No real items or payments are involved, so there are no active returns or refunds. The returns page describes a proposed future process only.",
  },
  {
    question: "What happens to information entered at demo checkout?",
    answer:
      "Checkout test details may be stored in the project’s Supabase database and visible to authorized admin accounts. There is no automated retention schedule. Do not enter real personal data; see the privacy information page for details.",
  },
];

export default function FaqPage() {
  return (
    <EditorialPage>
      <div className="editorial-container">
        <EditorialHero
          eyebrow="HELP · STUDENT PROJECT"
          title="Good questions, clear answers."
          description="KICKSY is a university demo. These answers distinguish the current software simulation from services that would require a real operating business."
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
          Still exploring the concept? Use the contact page’s validation-only
          form. It does not send or store messages.
        </p>
      </div>
    </EditorialPage>
  );
}
