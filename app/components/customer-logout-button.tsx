"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export default function CustomerLogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);

  async function handleLogout() {
    if (submitLock.current) {
      return;
    }

    setError("");
    submitLock.current = true;
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/customer/logout", { method: "POST" });
      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (!response.ok) {
        const message =
          result &&
          typeof result === "object" &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : null;
        setError(message ?? "Sign out could not be completed. Try again.");
        return;
      }

      router.replace("/login?logged_out=1");
      router.refresh();
    } catch {
      setError("The authentication service could not be reached. Try again.");
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div className="customer-logout">
      <button
        aria-busy={isSubmitting}
        className="customer-logout-button"
        disabled={isSubmitting}
        onClick={handleLogout}
        type="button"
      >
        {isSubmitting ? "Signing out…" : "Sign out"}
      </button>
      {error ? (
        <p className="customer-auth-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
