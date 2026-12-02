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
  return (
    <section className="admin-page" aria-labelledby="admin-dashboard-title">
      <div className="admin-page-heading">
        <p className="eyebrow">PRIVATE ADMIN · DEMO DATA</p>
        <h1 id="admin-dashboard-title">Dashboard.</h1>
        <p>Counts below come directly from Supabase; they are not sales claims.</p>
      </div>
      <div className="admin-stats-grid">
        <article className="admin-stat-card admin-stat-highlight">
          <span>Demo orders</span>
          <strong>{orders.count}</strong>
          <small>Persisted educational orders</small>
        </article>
        <article className="admin-stat-card">
          <span>Available pairs</span>
          <strong>{available.count}</strong>
          <small>Demo product records</small>
        </article>
        <article className="admin-stat-card">
          <span>Reserved pairs</span>
          <strong>{reserved.count}</strong>
          <small>Held by demo order state</small>
        </article>
        <article className="admin-stat-card">
          <span>Sold pairs</span>
          <strong>{sold.count}</strong>
          <small>Demo status only · no payment</small>
        </article>
      </div>
      <p className="admin-disclaimer">
        KICKSY is a university demo. These records and statuses do not indicate
        real stock, commercial orders, or payments.
      </p>
    </section>
  );
}

function AdminDashboardLoading() {
  return (
    <section className="admin-page" aria-busy="true" aria-labelledby="admin-dashboard-title">
      <div className="admin-page-heading">
        <p className="eyebrow">PRIVATE ADMIN · DEMO DATA</p>
        <h1 id="admin-dashboard-title">Dashboard.</h1>
        <p>Loading current counts from Supabase…</p>
      </div>
      <div className="admin-stats-grid">
        {["Demo orders", "Available pairs", "Reserved pairs", "Sold pairs"].map(
          (label) => (
            <article className="admin-stat-card" key={label}>
              <span>{label}</span>
              <strong aria-hidden="true">—</strong>
              <small>Loading live demo data</small>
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
