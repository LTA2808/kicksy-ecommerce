"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AdminLogoutButton from "./admin-logout-button";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return <AdminNavForPath key={pathname} pathname={pathname} />;
}

function AdminNavForPath({ pathname }: { pathname: string }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasDrawerOpen = useRef(false);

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

  return (
    <>
      <nav className="admin-nav" aria-label="Admin navigation">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              aria-current={active ? "page" : undefined}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="admin-header-actions">
        <Link className="admin-storefront-link" href="/shop">
          Public shop <span aria-hidden="true">↗</span>
        </Link>
        <AdminLogoutButton className="admin-desktop-logout" />
        <button
          ref={menuButtonRef}
          aria-controls="admin-mobile-drawer"
          aria-expanded={isDrawerOpen}
          aria-label="Open admin menu"
          className="admin-mobile-menu-button"
          onClick={() => setIsDrawerOpen(true)}
          type="button"
        >
          Menu
        </button>
      </div>

      {isDrawerOpen ? (
        <div
          className="admin-drawer-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsDrawerOpen(false);
            }
          }}
        >
          <div
            ref={drawerRef}
            aria-label="Admin mobile menu"
            aria-modal="true"
            className="admin-mobile-drawer"
            id="admin-mobile-drawer"
            role="dialog"
          >
            <div>
              <div className="admin-drawer-header">
                <Link
                  className="admin-wordmark"
                  href="/admin"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  KICKSY<span>.</span>
                  <small>ADMIN</small>
                </Link>
                <button
                  ref={closeButtonRef}
                  aria-label="Close admin menu"
                  className="admin-drawer-close"
                  onClick={() => setIsDrawerOpen(false)}
                  type="button"
                >
                  Close ✕
                </button>
              </div>

              <nav className="admin-drawer-nav" aria-label="Mobile admin navigation">
                {links.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      aria-current={active ? "page" : undefined}
                      href={link.href}
                      key={link.href}
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      <span>{link.label}</span>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  );
                })}
                <Link href="/shop" onClick={() => setIsDrawerOpen(false)}>
                  <span>Public shop</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              </nav>
            </div>

            <div className="admin-drawer-footer">
              <AdminLogoutButton className="admin-drawer-logout" />
              <p className="admin-drawer-note">
                PRIVATE ADMIN · SIMULATION CHECKOUT MODE
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
