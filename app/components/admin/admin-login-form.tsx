"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type LoginFieldErrors = {
  email?: string;
  password?: string;
};

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    const nextFieldErrors: LoginFieldErrors = {};
    if (!trimmedEmail) {
      nextFieldErrors.email = "Enter an administrator email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextFieldErrors.email = "Enter a valid email format.";
    }
    if (!password) {
      nextFieldErrors.password = "Enter your administrator password.";
    }

    if (nextFieldErrors.email || nextFieldErrors.password) {
      setFieldErrors(nextFieldErrors);
      setError("Enter your admin email and password.");
      if (nextFieldErrors.email) {
        emailRef.current?.focus();
      } else {
        passwordRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result: unknown = await response.json();
      const message =
        result &&
        typeof result === "object" &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : null;

      if (!response.ok) {
        setError(message ?? "Admin sign-in could not be completed.");
        return;
      }

      setPassword("");
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("The admin sign-in service could not be reached. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      aria-busy={isSubmitting}
      className="admin-login-form"
      noValidate
      onSubmit={handleSubmit}
    >
      {error ? (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="admin-form-field">
        <label htmlFor="admin-email">
          Administrator email <span aria-hidden="true">*</span>
        </label>
        <input
          ref={emailRef}
          aria-describedby={fieldErrors.email ? "admin-email-error" : undefined}
          aria-invalid={Boolean(fieldErrors.email)}
          autoCapitalize="none"
          autoComplete="username"
          disabled={isSubmitting}
          id="admin-email"
          maxLength={254}
          name="email"
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldErrors.email) {
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }
          }}
          placeholder="admin@example.com"
          required
          type="email"
          value={email}
        />
        {fieldErrors.email ? (
          <p className="admin-field-error" id="admin-email-error" role="alert">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="admin-form-field">
        <label htmlFor="admin-password">
          Password <span aria-hidden="true">*</span>
        </label>
        <div className="admin-password-wrap">
          <input
            ref={passwordRef}
            aria-describedby={
              fieldErrors.password ? "admin-password-error" : undefined
            }
            aria-invalid={Boolean(fieldErrors.password)}
            autoComplete="current-password"
            disabled={isSubmitting}
            id="admin-password"
            maxLength={256}
            name="password"
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((current) => ({
                  ...current,
                  password: undefined,
                }));
              }
            }}
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="admin-password-toggle"
            disabled={isSubmitting}
            onClick={() => setShowPassword((current) => !current)}
            type="button"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {fieldErrors.password ? (
          <p className="admin-field-error" id="admin-password-error" role="alert">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <button
        className="button button-lime admin-submit"
        disabled={isSubmitting}
        type="submit"
      >
        <span>{isSubmitting ? "Verifying access…" : "Sign in to admin"}</span>
        <span aria-hidden="true">{isSubmitting ? "…" : "↗"}</span>
      </button>
    </form>
  );
}
