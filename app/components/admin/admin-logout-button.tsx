"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLogoutButton({
  className = "",
}: {
  className?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setError("");
    setIsSigningOut(true);
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) {
        setError("Could not sign out. Please retry.");
        return;
      }
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setError("Could not reach the sign-out service.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className={`admin-logout-wrap ${className}`.trim()}>
      <button
        aria-busy={isSigningOut}
        className="admin-logout-button"
        disabled={isSigningOut}
        onClick={signOut}
        type="button"
      >
        {isSigningOut ? "Signing out…" : "Sign out"}
      </button>
      {error ? (
        <span className="admin-logout-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
