import Link from "next/link";
import type { ReactNode } from "react";
import AdminLogoutButton from "./admin-logout-button";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Demo products" },
  { href: "/admin/orders", label: "Demo orders" },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-inner">
          <Link className="admin-wordmark" href="/admin" aria-label="KICKSY admin dashboard">
            KICKSY<span>.</span>
            <small>ADMIN</small>
          </Link>
          <nav className="admin-nav" aria-label="Admin navigation">
            {links.map((link) => (
              <Link href={link.href} key={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
          <AdminLogoutButton />
        </div>
      </header>
      <main className="admin-main">{children}</main>
      <footer className="admin-footer">
        KICKSY · STUDENT PROJECT · EDUCATIONAL DEMO ONLY
      </footer>
    </div>
  );
}
