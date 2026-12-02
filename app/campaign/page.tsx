import type { Metadata } from "next";
import { Suspense } from "react";
import CampaignSpotlight, {
  CampaignSpotlightFallback,
} from "../components/campaign-spotlight";
import EditorialPage, { EditorialHero } from "../components/editorial-page";

export const metadata: Metadata = {
  title: "Second life. First look. — KICKSY Campaign Concept",
  description:
    "Unpublished lookbook and campaign plan highlighting KICKSY's pre-loved sneaker curation and proposed launch targets.",
};

const keywords = [
  "pre-owned sneakers",
  "secondhand sneakers Vietnam",
  "circular streetwear",
  "sneaker condition guide",
  "circular fashion",
  "KICKSY edit",
  "sneaker re-commerce",
  "pre-loved footwear",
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
  return (
    <EditorialPage className="campaign-page">
      <div className="editorial-container">
        <EditorialHero
          eyebrow="LOOKBOOK · UNPUBLISHED CAMPAIGN CONCEPT"
          title="Second life. First look."
          description="A proposed launch campaign introducing KICKSY’s circular sneaker curation. This page documents our concept plan and target benchmarks — the campaign is not live."
        />

        <Suspense fallback={<CampaignSpotlightFallback />}>
          <CampaignSpotlight />
        </Suspense>

        <section className="campaign-plan-grid" aria-label="Campaign plan">
          <article className="campaign-plan-card">
            <p className="eyebrow">CAMPAIGN CONCEPT</p>
            <h2>Show the story behind the second look.</h2>
            <p>
              Editorial visual storytelling pairing close-up wear details with
              everyday styling prompts, helping shoppers evaluate pre-owned pairs
              confidently without guesswork.
            </p>
          </article>
          <article className="campaign-plan-card campaign-plan-dark">
            <p className="eyebrow">AUDIENCE &amp; MAIN MESSAGE</p>
            <h2>For style-conscious wearers.</h2>
            <p>
              Intended audience: young adults exploring circular streetwear in
              Vietnam. Core message: “Pre-loved kicks. Fresh style.” No live
              audience metrics or campaign engagement are claimed.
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
            {proposedTargets.map((item, index) => (
              <article className="campaign-target" key={item.metric}>
                <div className="campaign-target-top">
                  <span className="eyebrow">
                    PROPOSED TARGET · {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="campaign-target-badge">NOT MEASURED</span>
                </div>
                <strong>{item.target}</strong>
                <h3>{item.metric}</h3>
                <p>{item.deadline}</p>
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
