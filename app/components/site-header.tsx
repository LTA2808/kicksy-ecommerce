"use client";

import Link from "next/link";
import { useDemoCart } from "./cart-provider";

const navigation = [
  { label: "Shop", href: "/shop" },
  { label: "Why KICKSY", href: "/#why-kicksy" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/blog" },
  { label: "FAQ", href: "/faq" },
];

export default function SiteHeader() {
  const { itemCount, isHydrated } = useDemoCart();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" href="/" aria-label="KICKSY home">
          KICKSY<span>.</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
          <Link
            aria-label={
              isHydrated
                ? `Cart, ${itemCount} ${
                    itemCount === 1 ? "demo pair" : "demo pairs"
                  }`
                : "Cart"
            }
            className="header-cart-link"
            href="/cart"
          >
            Cart
            <span aria-hidden="true" className="header-cart-count">
              {isHydrated ? itemCount : "…"}
            </span>
          </Link>
        </nav>
        <Link className="header-cta" href="/shop">
          Shop demo pairs <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
