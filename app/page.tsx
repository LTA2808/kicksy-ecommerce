import Link from "next/link";
import ProductCard from "./components/product-card";
import SectionHeading from "./components/section-heading";
import SiteFooter from "./components/site-footer";
import SiteHeader from "./components/site-header";
import { demoProducts } from "./data/demo-products";

const benefits = [
  {
    number: "01",
    title: "Good style, less spend",
    description:
      "A secondhand-first mindset can make personal style feel more accessible.",
    icon: "↗",
  },
  {
    number: "02",
    title: "More life for every pair",
    description:
      "Keep wearable sneakers in rotation instead of letting a good pair sit on a shelf.",
    icon: "↻",
  },
  {
    number: "03",
    title: "A community-led idea",
    description:
      "A simple concept for students who want to pass on pairs and discover a new look.",
    icon: "✳",
  },
];

const steps = [
  {
    number: "01",
    title: "Find your next pair",
    description:
      "Browse a considered edit of pre-loved sneakers. This demo uses sample products only.",
  },
  {
    number: "02",
    title: "Check the details",
    description:
      "In a real marketplace, the listing would help you review a pair before making a decision.",
  },
  {
    number: "03",
    title: "Pass the good on",
    description:
      "Give a well-loved pair a new chapter—or list a pair of your own in the future.",
  },
];

export default function Home() {
  return (
    <>
      <div className="announcement">
        <span className="announcement-dot" aria-hidden="true" />
        A UNIVERSITY PROJECT IN CIRCULAR STYLE
        <span className="announcement-side">STUDENT PROJECT · 2026</span>
      </div>

      <SiteHeader />

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span className="eyebrow-mark" aria-hidden="true">
                ✳
              </span>
              THE PRE-LOVED SNEAKER EDIT
            </p>
            <h1 id="hero-title">
              GOOD KICKS.
              <br />
              <span>NEW CHAPTER.</span>
            </h1>
            <p className="hero-description">
              Pre-loved kicks. Fresh style. Meet your next favorite pair—and
              give great sneakers another reason to go out.
            </p>
            <Link className="button button-lime" href="/shop">
              Explore the edit
              <span aria-hidden="true">↗</span>
            </Link>
            <p className="hero-footnote">
              Student-made concept · Sample products only
            </p>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
            <div
              className="hero-shoe"
              role="img"
              aria-label="A white sneaker on a neutral background, illustrative demo image"
            />
            <div className="hero-sticker" aria-hidden="true">
              <span>PRE-LOVED</span>
              <strong>FRESH<br />ENERGY</strong>
              <span className="sticker-star">✳</span>
            </div>
            <span className="hero-image-note">A LITTLE LESS NEW. A LOT MORE YOU.</span>
          </div>

          <div className="hero-index" aria-hidden="true">
            <span>01</span>
            <span className="index-line" />
            <span>04</span>
          </div>
        </section>

        <div className="ticker" aria-label="Second life. First look.">
          <div className="ticker-track" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <span className="ticker-item" key={index}>
                SECOND LIFE <span>✳</span> FIRST LOOK <span>✳</span> WALK YOUR
                WAY <span>✳</span>
              </span>
            ))}
          </div>
        </div>

        <section className="featured section-shell" id="featured">
          <div className="section-topline">
            <SectionHeading
              eyebrow="THE SAMPLE EDIT"
              title="A fresh take on familiar favorites."
              description="A few ideas to get you looking. Every product below is a fictional demo listing—not live inventory."
            />
            <span className="section-count">01 — 04 / DEMO</span>
          </div>

          <div className="product-grid">
            {demoProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.number} product={product} />
            ))}
          </div>
          <p className="image-disclaimer">
            Demo prices, brand labels, sizes, condition notes and imagery are
            fictional examples—not verified inventory or items for sale.
          </p>
          <Link className="featured-shop-link" href="/shop">
            View all demo pairs <span aria-hidden="true">↗</span>
          </Link>
        </section>

        <section className="why-section" id="why-kicksy">
          <div className="why-inner section-shell">
            <div className="why-intro">
              <SectionHeading
                eyebrow="WHY KICKSY?"
                title="A little more life in every step."
                description="We like the idea of a sneaker community that makes personal style feel more thoughtful, more open, and more you."
                theme="dark"
              />
              <span className="why-hand-note">LESS NEW. MORE YOU. ↗</span>
            </div>
            <div className="benefit-list">
              {benefits.map((benefit) => (
                <article className="benefit-row" key={benefit.number}>
                  <span className="benefit-number">{benefit.number}</span>
                  <div>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.description}</p>
                  </div>
                  <span className="benefit-icon" aria-hidden="true">
                    {benefit.icon}
                  </span>
                </article>
              ))}
            </div>
            <p className="demo-note">
              KICKSY is a university educational demo—not a live marketplace.
              No inventory, seller checks, or purchases are active.
            </p>
          </div>
        </section>

        <section className="how-section section-shell" id="how-it-works">
          <div className="how-heading">
            <SectionHeading
              eyebrow="THE IDEA, IN THREE STEPS"
              title="Easy to get into. Good to pass on."
              description="Here’s how a secondhand sneaker marketplace could work. Explore fictional listings and a non-payment checkout simulation—there are no live listings or real orders."
            />
            <span className="how-doodle" aria-hidden="true">
              ✳
            </span>
          </div>
          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <span className="step-arrow" aria-hidden="true">
                  ↗
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="closing-banner">
          <p className="eyebrow">THE GOOD STUFF DESERVES ANOTHER ROUND</p>
          <p>
            Pre-loved kicks.
            <br />
            <span>Fresh style.</span>
          </p>
          <Link className="closing-link" href="/shop">
            Take another look <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
