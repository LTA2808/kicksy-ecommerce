import Link from "next/link";

const exploreLinks = [
  { label: "Shop demo pairs", href: "/shop" },
  { label: "Why KICKSY", href: "/#why-kicksy" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About the project", href: "/about" },
  { label: "Field Notes", href: "/blog" },
  { label: "Campaign concept", href: "/campaign" },
];

const informationLinks = [
  { label: "FAQ", href: "/faq" },
  { label: "Contact form demo", href: "/contact" },
  { label: "Privacy information", href: "/policies/privacy" },
  { label: "Proposed returns", href: "/policies/returns" },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" href="/" aria-label="KICKSY home">
            KICKSY<span>.</span>
          </Link>
          <p>Pre-loved kicks.<br />Fresh style.</p>
          <span className="footer-project">A UNIVERSITY EDUCATIONAL DEMO</span>
        </div>
        <div className="footer-note">
          <p className="footer-heading">GOOD THINGS GO AROUND.</p>
          <p>
            A student project exploring a more considered way to discover
            secondhand sneakers. Demo listings only—no real items are offered.
          </p>
        </div>
        <nav className="footer-nav" aria-label="Explore KICKSY">
          <p className="footer-heading">KEEP EXPLORING</p>
          {exploreLinks.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label} <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
        <nav className="footer-nav" aria-label="Project information">
          <p className="footer-heading">PROJECT INFO</p>
          {informationLinks.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label} <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 KICKSY · STUDENT PROJECT</span>
        <a href="#top">BACK TO TOP ↑</a>
        <span>MADE FOR THE NEXT GENERATION</span>
      </div>
    </footer>
  );
}
