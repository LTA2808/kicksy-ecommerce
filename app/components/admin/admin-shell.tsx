import Link from "next/link";
import type { ReactNode } from "react";
import AdminNav from "./admin-nav";

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-inner">
          <Link
            className="admin-wordmark"
            href="/admin"
            aria-label="KICKSY admin dashboard"
          >
            KICKSY<span>.</span>
            <small>ADMIN</small>
          </Link>
          <AdminNav />
        </div>
      </header>
      <main className="admin-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="admin-footer">
        KICKSY ADMIN · SIMULATION CHECKOUT ENVIRONMENT
      </footer>
    </div>
  );
}
