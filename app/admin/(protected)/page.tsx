import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createSessionSupabaseClient } from "../../lib/supabase/server";

const productStatuses = ["available", "reserved", "sold"] as const;

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminDashboardLoading />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  await connection();

  const supabase = await createSessionSupabaseClient();
  if (!supabase) {
    return <AdminStatsError />;
  }

  const [orders, ...products] = await Promise.all([
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("is_demo", true),
    ...productStatuses.map((status) =>
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_demo", true)
        .eq("status", status),
    ),
  ]);

  if (
    orders.error ||
    orders.count === null ||
    products.some((result) => result.error || result.count === null)
  ) {
    return <AdminStatsError />;
  }

  const [available, reserved, sold] = products;
  if (
    available.count === null ||
    reserved.count === null ||
    sold.count === null
  ) {
    return <AdminStatsError />;
  }
  const totalPairsCount = available.count + reserved.count + sold.count;
  return (
    <section className="admin-page" aria-labelledby="admin-dashboard-title">
      <div className="admin-page-heading">
        <p className="eyebrow">PRIVATE ADMIN · CATALOG &amp; ORDERS</p>
        <h1 id="admin-dashboard-title">Dashboard.</h1>
        <p>Live product counts and simulated checkout order totals from Supabase.</p>
      </div>

      <div className="admin-stats-grid">
        <article className="admin-stat-card admin-stat-highlight">
          <div className="admin-stat-head">
            <span>Simulated orders</span>
            <span className="admin-stat-badge admin-stat-badge-lime">ORDERS</span>
          </div>
          <strong>{orders.count}</strong>
          <small>Recorded checkout submissions</small>
        </article>

        <article className="admin-stat-card admin-stat-available">
          <div className="admin-stat-head">
            <span>Available pairs</span>
            <span className="admin-stat-badge admin-stat-badge-available">AVAILABLE</span>
          </div>
          <strong>{available.count}</strong>
          <small>Ready for selection</small>
        </article>

        <article className="admin-stat-card admin-stat-reserved">
          <div className="admin-stat-head">
            <span>Reserved pairs</span>
            <span className="admin-stat-badge admin-stat-badge-reserved">RESERVED</span>
          </div>
          <strong>{reserved.count}</strong>
          <small>Held by active orders</small>
        </article>

        <article className="admin-stat-card admin-stat-sold">
          <div className="admin-stat-head">
            <span>Sold pairs</span>
            <span className="admin-stat-badge admin-stat-badge-sold">COMPLETED</span>
          </div>
          <strong>{sold.count}</strong>
          <small>Completed order state · no payment</small>
        </article>
      </div>

      <section className="admin-quick-section" aria-labelledby="admin-quick-links-title">
        <h2 className="admin-section-subtitle" id="admin-quick-links-title">
          Quick navigation
        </h2>
        <div className="admin-quick-grid">
          <Link className="admin-quick-card" href="/admin/products">
            <span className="eyebrow">CATALOG · {totalPairsCount} PAIRS</span>
            <strong>Manage products</strong>
            <p>
              Add sneakers, upload multi-photo galleries, edit specs or VND
              prices, publish/unpublish, and update pair availability.
            </p>
            <span className="admin-quick-cta">
              Open Products <span aria-hidden="true">↗</span>
            </span>
          </Link>

          <Link className="admin-quick-card" href="/admin/orders">
            <span className="eyebrow">OPERATIONS · {orders.count} RECORDS</span>
            <strong>Review orders</strong>
            <p>
              Filter simulated orders by status, inspect delivery details on
              demand, and apply allowed order transitions.
            </p>
            <span className="admin-quick-cta">
              Open Orders <span aria-hidden="true">↗</span>
            </span>
          </Link>

          <Link className="admin-quick-card admin-quick-card-subtle" href="/shop">
            <span className="eyebrow">PUBLIC STOREFRONT</span>
            <strong>View public shop</strong>
            <p>
              Check how published sneaker listings appear to visitors on the
              storefront.
            </p>
            <span className="admin-quick-cta">
              Open Storefront <span aria-hidden="true">↗</span>
            </span>
          </Link>
        </div>
      </section>

      <p className="admin-disclaimer">
        Storefront checkout runs in simulation mode — no real payments are
        processed and no commercial fulfillment takes place.
      </p>
    </section>
  );
}

function AdminDashboardLoading() {
  return (
    <section className="admin-page" aria-busy="true" aria-labelledby="admin-dashboard-title">
      <div className="admin-page-heading">
        <p className="eyebrow">PRIVATE ADMIN · CATALOG &amp; ORDERS</p>
        <h1 id="admin-dashboard-title">Dashboard.</h1>
        <p>Loading current counts from Supabase…</p>
      </div>
      <div className="admin-stats-grid">
        {["Simulated orders", "Available pairs", "Reserved pairs", "Sold pairs"].map(
          (label) => (
            <article className="admin-stat-card" key={label}>
              <span>{label}</span>
              <span aria-hidden="true" className="skeleton-block admin-skeleton-number" />
              <small>Loading live catalog data</small>
            </article>
          ),
        )}
      </div>
      <p className="admin-loading-text" role="status">
        Loading private admin statistics…
      </p>
    </section>
  );
}

function AdminStatsError() {
  return (
    <section className="admin-empty-state" role="alert">
      <p className="eyebrow">DATABASE UNAVAILABLE</p>
      <h1>Admin statistics could not be loaded.</h1>
      <p>No placeholder counts are shown. Check Supabase access and try again.</p>
    </section>
  );
}
