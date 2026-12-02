import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialPage, { EditorialHero } from "../components/editorial-page";
import { demoProducts } from "../data/demo-products";
import { formatPriceVnd } from "../lib/format-price";

export const metadata: Metadata = {
  title: "Campaign Concept — KICKSY",
  description:
    "An unpublished student-project campaign concept featuring one fictional KICKSY demo sneaker, with proposed targets and measurement notes.",
};

const featuredProduct = demoProducts.find(
  (product) => product.slug === "court-shift-low",
);

const keywords = [
  "pre-owned sneakers",
  "secondhand sneakers Vietnam",
  "student style",
  "sneaker condition guide",
  "circular fashion concept",
  "KICKSY student project",
  "sneaker re-commerce",
  "demo sneaker marketplace",
];

const proposedTargets = [
  {
    metric: "Landing-page visits",
    target: "100 visits",
    deadline: "By the end of a proposed 14-day test",
    note: "Target only; no analytics or campaign data is currently collected.",
  },
  {
    metric: "CTA click-through rate",
    target: "5% target rate",
    deadline: "Measured during the same proposed 14-day test",
    note: "Target only; click tracking is not implemented.",
  },
  {
    metric: "Voluntary feedback responses",
    target: "10 responses",
    deadline: "By the end of the proposed test",
    note: "Target only; no feedback collection service is connected.",
  },
];

export default function CampaignPage() {
  if (!featuredProduct) {
    notFound();
  }

  return (
    <EditorialPage className="campaign-page">
      <div className="editorial-container">
        <EditorialHero
          eyebrow="CAMPAIGN CONCEPT · NOT PUBLISHED"
          title="Second life. First look."
          description="A draft campaign idea for introducing KICKSY’s secondhand-first concept to students and young adults in Vietnam. This page is coursework, not evidence of a live campaign."
        />

        <section className="campaign-feature" aria-labelledby="campaign-product-title">
          <div
            className="campaign-product-placeholder"
            role="img"
            aria-label="Non-photographic development placeholder for a fictional demo sneaker; not an image of a real product"
          >
            <span aria-hidden="true">KICKSY · DEMO 01</span>
            <strong aria-hidden="true">IMAGE<br />PLACEHOLDER</strong>
            <small aria-hidden="true">NO REAL PRODUCT PHOTO</small>
          </div>
          <div className="campaign-product-copy">
            <p className="eyebrow">FEATURED FICTIONAL PRODUCT</p>
            <h2 id="campaign-product-title">{featuredProduct.name}</h2>
            <p>{featuredProduct.description}</p>
            <dl className="campaign-product-facts">
              <div>
                <dt>Brand label</dt>
                <dd>{featuredProduct.brand} · fictional</dd>
              </div>
              <div>
                <dt>Condition</dt>
                <dd>{featuredProduct.condition} · demo only</dd>
              </div>
              <div>
                <dt>Size</dt>
                <dd>EU {featuredProduct.euSize} · sample</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>{formatPriceVnd(featuredProduct.priceVnd)} · DEMO</dd>
              </div>
            </dl>
            <Link className="button button-lime" href="/shop">
              Explore demo listings <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <section className="campaign-plan-grid" aria-label="Campaign plan">
          <article className="campaign-plan-card">
            <p className="eyebrow">CAMPAIGN CONCEPT</p>
            <h2>Show the story behind the second look.</h2>
            <p>
              A short-form editorial idea pairing close-up condition details
              with styling prompts. The creative would explain how transparent
              descriptions can help people assess a pre-owned pair—without
              claiming this sample product is real or inspected.
            </p>
          </article>
          <article className="campaign-plan-card campaign-plan-dark">
            <p className="eyebrow">AUDIENCE &amp; MAIN MESSAGE</p>
            <h2>For students exploring personal style.</h2>
            <p>
              Proposed audience: students and young adults in Vietnam. Main
              message: “Pre-loved kicks. Fresh style.” No audience research or
              campaign response is claimed.
            </p>
          </article>
        </section>

        <section className="campaign-targets" aria-labelledby="targets-title">
          <div className="editorial-section-heading">
            <p className="eyebrow">PROPOSED MEASUREMENT PLAN</p>
            <h2 id="targets-title">Targets, not results.</h2>
            <p>
              These numeric goals and deadlines are illustrative targets for a
              possible future test. The campaign has not been published, and
              no performance data is available.
            </p>
          </div>
          <div className="campaign-target-list">
            {proposedTargets.map((item) => (
              <article className="campaign-target" key={item.metric}>
                <div>
                  <h3>{item.metric}</h3>
                  <p>{item.deadline}</p>
                </div>
                <strong>{item.target}</strong>
                <small>{item.note}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="campaign-keywords" aria-labelledby="keywords-title">
          <div className="editorial-section-heading">
            <p className="eyebrow">DRAFT DISCOVERY TERMS</p>
            <h2 id="keywords-title">Suggested keywords.</h2>
          </div>
          <ul>
            {keywords.map((keyword) => (
              <li key={keyword}>{keyword}</li>
            ))}
          </ul>
          <p className="editorial-disclaimer">
            Keywords are suggestions, not evidence of search volume, ranking or
            campaign reach.
          </p>
        </section>
      </div>
    </EditorialPage>
  );
}
