import type { Metadata } from "next";
import EditorialPage, { EditorialHero } from "../components/editorial-page";

export const metadata: Metadata = {
  title: "About KICKSY — Student Project",
  description:
    "Learn about KICKSY, a university project exploring a transparent pre-owned sneaker marketplace for students and young adults in Vietnam.",
};

export default function AboutPage() {
  return (
    <EditorialPage>
      <div className="editorial-container">
        <EditorialHero
          eyebrow="ABOUT THE PROJECT · STUDENT PROJECT 2026"
          title="Good kicks deserve another chapter."
          description="KICKSY is an INE3060 E-commerce Big Assignment exploring how a pre-owned sneaker marketplace might help students and young adults in Vietnam discover personal style with clearer condition information."
        />

        <section className="editorial-section" aria-labelledby="story-title">
          <div className="editorial-section-heading">
            <p className="eyebrow">THE BRAND STORY</p>
            <h2 id="story-title">A marketplace idea, built as a learning project.</h2>
          </div>
          <div className="editorial-copy">
            <p>
              KICKSY began with a simple question: could a secondhand sneaker
              experience feel more approachable when listings explain their
              condition plainly? The project explores that idea through a
              black, white and neon-lime storefront, sample listings and a
              simulated order journey.
            </p>
            <p>
              This website is a university educational demo, not an operating
              sneaker business. Product names, brand labels, prices, sizes,
              condition notes and imagery are fictional or illustrative.
              There are no verified sellers, inspected pairs, deliveries or
              purchases.
            </p>
          </div>
        </section>

        <section className="editorial-card-grid" aria-label="Proposed direction">
          <article className="editorial-card">
            <p className="eyebrow">PROPOSED VISION</p>
            <h2>A more considered way to find your next pair.</h2>
            <p>
              If developed beyond coursework, KICKSY would aim to make
              pre-owned sneakers easier to explore through accessible listings
              and understandable condition descriptions.
            </p>
          </article>
          <article className="editorial-card editorial-card-dark">
            <p className="eyebrow">PROPOSED MISSION</p>
            <h2>Make the details part of the style.</h2>
            <p>
              The proposed marketplace would help buyers compare disclosed
              wear, sizing information and seller-provided details before
              deciding whether a pair suits them.
            </p>
          </article>
        </section>

        <section className="editorial-section" aria-labelledby="audience-title">
          <div className="editorial-section-heading">
            <p className="eyebrow">WHO THE IDEA IS FOR</p>
            <h2 id="audience-title">Students and young adults in Vietnam.</h2>
          </div>
          <div className="editorial-copy">
            <p>
              They are the concept’s intended audience—not a measured customer
              segment. The project is designed around people interested in
              sneaker style, pre-owned options and clearer product information.
              No market research or demand results are claimed here.
            </p>
          </div>
        </section>

        <section className="implementation-grid" aria-label="Current status">
          <article>
            <p className="eyebrow">IMPLEMENTED IN THIS DEMO</p>
            <h2>What works on this project site</h2>
            <ul>
              <li>Sample product browsing and product-detail routes</li>
              <li>A browser-persisted cart and non-payment checkout flow</li>
              <li>Supabase-backed DEMO order records when configured</li>
              <li>A protected admin area for managing demo records</li>
            </ul>
            <p className="editorial-small">
              These features demonstrate software behavior; they do not
              represent live inventory or commercial service.
            </p>
          </article>
          <article>
            <p className="eyebrow">PLANNED, NOT OPERATING</p>
            <h2>What would need to exist before launch</h2>
            <ul>
              <li>Real sellers, inspected listings and evidence-backed photos</li>
              <li>A documented condition standard and buyer support process</li>
              <li>Operational delivery, payment and dispute arrangements</li>
              <li>Approved privacy, consumer and business procedures</li>
            </ul>
            <p className="editorial-small">
              None of those real-world services are offered by this student
              project.
            </p>
          </article>
        </section>
      </div>
    </EditorialPage>
  );
}
