import Link from "next/link";

const exploreLinks = [
  { label: "Shop sneakers", href: "/shop" },
  { label: "Why KICKSY", href: "/#why-kicksy" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
  { label: "Field Notes", href: "/blog" },
  { label: "Campaign", href: "/campaign" },
];

const informationLinks = [
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/policies/privacy" },
  { label: "Returns policy", href: "/policies/returns" },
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
          <span className="footer-project">PRE-LOVED SNEAKER CURATION</span>
        </div>
        <div className="footer-note">
          <p className="footer-heading">GOOD THINGS GO AROUND.</p>
          <p>
            A curated pre-owned sneaker concept built around transparent wear
            notes, EU sizing and circular streetwear rotation.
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
        <nav className="footer-nav" aria-label="Store information">
          <p className="footer-heading">INFORMATION</p>
          {informationLinks.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label} <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 KICKSY</span>
        <a href="#top">BACK TO TOP ↑</a>
        <span>SECOND LIFE · FIRST LOOK</span>
      </div>
    </footer>
  );
}
