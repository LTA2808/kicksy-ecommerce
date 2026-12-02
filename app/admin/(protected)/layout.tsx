import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminAccess } from "../../lib/admin/auth";
import AdminShell from "../../components/admin/admin-shell";
import AdminLoadingState from "../../components/admin/admin-loading-state";

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLoadingState />}>
      <AuthorizedAdmin>{children}</AuthorizedAdmin>
    </Suspense>
  );
}

async function AuthorizedAdmin({ children }: { children: ReactNode }) {
  await connection();
  const access = await getAdminAccess();

  if (access.status === "unauthenticated" || access.status === "forbidden") {
    redirect("/admin/login");
  }
  if (access.status === "unavailable") {
    return (
      <main className="admin-loading-page">
        <section className="admin-empty-state" role="alert">
          <p className="eyebrow">AUTHORIZATION UNAVAILABLE</p>
          <h1>Admin access could not be verified.</h1>
          <p>Check Supabase Auth and the admin role migration, then retry.</p>
        </section>
      </main>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
