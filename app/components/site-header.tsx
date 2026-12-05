"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDemoCart } from "./cart-provider";

const navigation = [
  { label: "Shop", href: "/shop" },
  { label: "Why KICKSY", href: "/#why-kicksy" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/blog" },
  { label: "FAQ", href: "/faq" },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href.startsWith("/#")) {
    return false;
  }
  if (href === "/blog") {
    return pathname === "/blog" || pathname.startsWith("/blog/");
  }
  return pathname === href;
}

export default function SiteHeader() {
  const pathname = usePathname();
  return <SiteHeaderForPath key={pathname} pathname={pathname} />;
}

function SiteHeaderForPath({ pathname }: { pathname: string }) {
  const { itemCount, isHydrated } = useDemoCart();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasDrawerOpen = useRef(false);

  useEffect(() => {
    function handleScroll() {
      const next = window.scrollY > 12;
      setIsScrolled((current) => (current === next ? current : next));
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) {
      if (wasDrawerOpen.current) {
        wasDrawerOpen.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    wasDrawerOpen.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsDrawerOpen(false);
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) {
        return;
      }

      const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) {
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen]);

  const cartAriaLabel = isHydrated
    ? `Cart, ${itemCount} ${itemCount === 1 ? "pair" : "pairs"}`
    : "Cart";

  return (
    <header className={`site-header${isScrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <Link className="wordmark" href="/" aria-label="KICKSY home">
          KICKSY<span>.</span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <Link
            aria-current={pathname === "/cart" ? "page" : undefined}
            aria-label={cartAriaLabel}
            className="header-cart-link"
            href="/cart"
          >
            Cart
            <span aria-hidden="true" className="header-cart-count">
              {isHydrated ? itemCount : "…"}
            </span>
          </Link>

          <Link className="header-cta" href="/shop">
            Shop sneakers <span aria-hidden="true">↗</span>
          </Link>

          <button
            ref={menuButtonRef}
            aria-controls="mobile-nav-drawer"
            aria-expanded={isDrawerOpen}
            aria-label="Open navigation menu"
            className="mobile-menu-button"
            onClick={() => setIsDrawerOpen(true)}
            type="button"
          >
            Menu
          </button>
        </div>
      </div>

      {isDrawerOpen ? (
        <div
          className="mobile-drawer-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsDrawerOpen(false);
            }
          }}
        >
          <div
            ref={drawerRef}
            aria-label="Mobile navigation"
            aria-modal="true"
            className="mobile-drawer"
            id="mobile-nav-drawer"
            role="dialog"
          >
            <div>
              <div className="mobile-drawer-header">
                <Link
                  className="wordmark"
                  href="/"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  KICKSY<span>.</span>
                </Link>
                <button
                  ref={closeButtonRef}
                  aria-label="Close navigation menu"
                  className="mobile-drawer-close"
                  onClick={() => setIsDrawerOpen(false)}
                  type="button"
                >
                  Close ✕
                </button>
              </div>

              <nav className="mobile-drawer-nav" aria-label="Mobile menu">
                {navigation.map((item) => {
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      aria-current={active ? "page" : undefined}
                      href={item.href}
                      key={item.href}
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  );
                })}
                <Link
                  aria-current={pathname === "/cart" ? "page" : undefined}
                  href="/cart"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  <span>
                    Cart ({isHydrated ? itemCount : "…"})
                  </span>
                  <span aria-hidden="true">↗</span>
                </Link>
              </nav>
            </div>

            <div className="mobile-drawer-footer">
              <Link
                className="button button-lime"
                href="/shop"
                onClick={() => setIsDrawerOpen(false)}
              >
                Shop sneakers <span aria-hidden="true">↗</span>
              </Link>
              <p className="mobile-drawer-note">
                KICKSY · PRE-LOVED KICKS
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
