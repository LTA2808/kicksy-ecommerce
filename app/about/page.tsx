import type { Metadata } from "next";
import Link from "next/link";
import EditorialPage, { EditorialHero } from "../components/editorial-page";

export const metadata: Metadata = {
  title: "About KICKSY.",
  description:
    "Discover KICKSY, a curated pre-owned sneaker storefront concept built around clear condition grading and circular streetwear style.",
};

export default function AboutPage() {
  return (
    <EditorialPage>
      <div className="editorial-container">
        <EditorialHero
          eyebrow="ABOUT KICKSY"
          title="Good kicks deserve another chapter."
          description="KICKSY brings circular sneaker curation together with clear wear notes, EU sizing and a clean retail browsing experience."
        />

        <section className="editorial-section" aria-labelledby="story-title">
          <div className="editorial-section-heading">
            <p className="eyebrow">THE BRAND STORY</p>
            <h2 id="story-title">A clearer way to shop pre-owned footwear.</h2>
          </div>
          <div className="editorial-copy">
            <p>
              KICKSY started with a straightforward goal: make pre-loved
              sneakers feel effortless to compare by presenting condition tiers,
              EU sizing and wear descriptions plainly upfront.
            </p>
            <p>
              Please note: KICKSY currently operates as a preview storefront and
              checkout simulation. Online card processing, live fulfillment and
              third-party physical authentication are not operating.
            </p>
          </div>
        </section>

        <section className="editorial-card-grid" aria-label="Brand direction">
          <article className="editorial-card">
            <p className="eyebrow">VISION</p>
            <h2>A more considered way to find your next pair.</h2>
            <p>
              Keep wearable silhouettes in circulation by pairing structured
              condition grades with thoughtful editorial presentation.
            </p>
          </article>
          <article className="editorial-card editorial-card-dark">
            <p className="eyebrow">MISSION</p>
            <h2>Make the details part of the style.</h2>
            <p>
              Give every sneaker listing clear wear notes, EU sizing and
              transparent condition expectations before you add to cart.
            </p>
          </article>
        </section>

        <section className="editorial-section" aria-labelledby="audience-title">
          <div className="editorial-section-heading">
            <p className="eyebrow">WHO WE DESIGN FOR</p>
            <h2 id="audience-title">Sneaker enthusiasts across Vietnam.</h2>
          </div>
          <div className="editorial-copy">
            <p>
              Tailored for young adults and everyday wearers looking for
              accessible, well-presented secondhand rotation pieces without
              clutter.
            </p>
          </div>
        </section>

        <section className="implementation-grid" aria-label="Platform capabilities">
          <article>
            <div className="implementation-head">
              <p className="eyebrow">ACTIVE ON STOREFRONT</p>
              <span className="status-pill status-pill-active">ACTIVE</span>
            </div>
            <h2>Available storefront features</h2>
            <ul>
              <li>Full sneaker catalog filtering by brand, EU size, condition &amp; price</li>
              <li>Persistent browser cart and 3-step simulated checkout flow</li>
              <li>Supabase-backed catalog and simulated order tracking</li>
              <li>Protected admin portal for managing listings &amp; order states</li>
            </ul>
            <p className="editorial-small">
              Supports full end-to-end simulation without real payments.
            </p>
          </article>
          <article>
            <div className="implementation-head">
              <p className="eyebrow">NOT CURRENTLY ACTIVE</p>
              <span className="status-pill status-pill-muted">OFFLINE</span>
            </div>
            <h2>Services not yet connected</h2>
            <ul>
              <li>Live payment gateways and bank transfers</li>
              <li>Automated courier shipping and package tracking</li>
              <li>Independent sneaker authentication certificates</li>
              <li>Customer refund processing and commercial warranties</li>
            </ul>
            <p className="editorial-small">
              These operational capabilities are not active on this preview site.
            </p>
          </article>
        </section>

        <nav className="editorial-cta-strip" aria-label="Explore next">
          <Link className="editorial-link" href="/shop">
            Shop sneakers <span aria-hidden="true">↗</span>
          </Link>
          <Link className="editorial-link" href="/campaign">
            Explore campaign lookbook <span aria-hidden="true">↗</span>
          </Link>
          <Link className="editorial-link" href="/faq">
            Read FAQ <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </div>
    </EditorialPage>
  );
}
