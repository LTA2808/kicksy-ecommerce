import Link from "next/link";
import { Suspense } from "react";
import DemoSneakerImage from "./components/demo-sneaker-image";
import FeaturedRotation, {
  FeaturedRotationFallback,
} from "./components/featured-rotation";
import SectionHeading from "./components/section-heading";
import SiteFooter from "./components/site-footer";
import SiteHeader from "./components/site-header";

const benefits = [
  {
    number: "01",
    title: "Good style, less spend",
    description:
      "Pre-owned pairs keep standout silhouettes accessible without full retail markups.",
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
    title: "Transparent condition notes",
    description:
      "Every pair lists its EU size and wear grade upfront so you know what to expect.",
    icon: "✳",
  },
];

const steps = [
  {
    number: "01",
    title: "Browse the rotation",
    description:
      "Explore curated pre-owned sneakers filtered by brand, EU size, wear grade and price.",
  },
  {
    number: "02",
    title: "Check size & wear",
    description:
      "Compare condition grades and fit details across single-pair listings before adding to cart.",
  },
  {
    number: "03",
    title: "Give kicks another round",
    description:
      "Complete the simulated order flow and keep circular sneaker style moving.",
  },
];

export default function Home() {
  return (
    <>
      <div className="announcement">
        <span className="announcement-dot" aria-hidden="true" />
        CURATED PRE-LOVED SNEAKERS · GRADED BY CONDITION
        <span className="announcement-side">KICKSY · SINGLE-PAIR EDIT</span>
      </div>

      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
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
              Shop sneakers
              <span aria-hidden="true">↗</span>
            </Link>
            <p className="hero-footnote">
              Curated secondhand rotation · EU sizing &amp; condition grades
            </p>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
            <div className="hero-shoe">
              <DemoSneakerImage
                alt="Featured pre-owned court sneaker profile"
                fallbackLabel="PRE-LOVED EDIT"
                priority
                src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1500&q=90"
              />
            </div>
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
          <Suspense fallback={<FeaturedRotationFallback />}>
            <FeaturedRotation />
          </Suspense>
        </section>

        <section className="why-section" id="why-kicksy">
          <div className="why-inner section-shell">
            <div className="why-intro">
              <SectionHeading
                eyebrow="WHY KICKSY?"
                title="A little more life in every step."
                description="Built around a sneaker community that values circular style, clear condition notes and everyday wearability."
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
              Note: KICKSY currently operates as an order-simulation storefront
              with preview listings; live payments and shipping are disabled.
            </p>
          </div>
        </section>

        <section className="how-section section-shell" id="how-it-works">
          <div className="how-heading">
            <SectionHeading
              eyebrow="HOW IT WORKS"
              title="Easy to browse. Clear to compare."
              description="Discover pre-owned silhouettes one pair at a time, check sizing and condition details, and test the checkout flow."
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
