"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

export type CustomerAuthMode =
  | "register"
  | "login"
  | "forgot-password"
  | "reset-password";

type CustomerAuthFormProps = {
  mode: CustomerAuthMode;
  initialNotice?: { tone: "success" | "error"; text: string };
};

type AuthFieldErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

const endpointByMode: Record<CustomerAuthMode, string> = {
  register: "/api/customer/register",
  login: "/api/customer/login",
  "forgot-password": "/api/customer/forgot-password",
  "reset-password": "/api/customer/reset-password",
};

const submitLabelByMode: Record<CustomerAuthMode, string> = {
  register: "Create account",
  login: "Sign in",
  "forgot-password": "Send reset link",
  "reset-password": "Save new password",
};

export default function CustomerAuthForm({
  mode,
  initialNotice,
}: CustomerAuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(initialNotice);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const submitLock = useRef(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const hasEmail = mode !== "reset-password";
  const hasPassword = mode !== "forgot-password";
  const hasConfirmation = mode === "register" || mode === "reset-password";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current || isComplete) {
      return;
    }

    setError("");
    setNotice(undefined);

    const nextFieldErrors: AuthFieldErrors = {};
    const normalizedEmail = email.trim();
    if (
      hasEmail &&
      (!normalizedEmail ||
        normalizedEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
    ) {
      nextFieldErrors.email = "Enter a valid email address.";
    }
    if (hasPassword && (password.length < 8 || password.length > 72)) {
      nextFieldErrors.password =
        "Use a password between 8 and 72 characters.";
    }
    if (hasConfirmation && confirmPassword !== password) {
      nextFieldErrors.confirmPassword = "Your passwords do not match.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError("Check the highlighted fields and try again.");
      if (nextFieldErrors.email) {
        emailRef.current?.focus();
      } else {
        passwordRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    submitLock.current = true;
    setIsSubmitting(true);

    const payload: { email?: string; password?: string } = {};
    if (hasEmail) {
      payload.email = normalizedEmail;
    }
    if (hasPassword) {
      payload.password = password;
    }

    try {
      const response = await fetch(endpointByMode[mode], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      const responseMessage =
        result &&
        typeof result === "object" &&
        "message" in result &&
        typeof result.message === "string"
          ? result.message
          : null;
      const responseError =
        result &&
        typeof result === "object" &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : null;
      const authenticated =
        result &&
        typeof result === "object" &&
        "authenticated" in result &&
        result.authenticated === true;

      if (!response.ok) {
        setError(responseError ?? "Your request could not be completed.");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      if (mode === "login") {
        router.replace("/account");
        router.refresh();
        return;
      }

      if (mode === "register") {
        if (!authenticated) {
          setError(
            "Registration did not create a sign-in session. Check the email-confirmation setting for the non-production project, then try again.",
          );
          return;
        }
        setNotice({
          tone: "success",
          text: responseMessage ?? "Your account is ready. You're signed in.",
        });
        setIsComplete(true);
        router.refresh();
        return;
      }

      setNotice({
        tone: "success",
        text:
          responseMessage ??
          (mode === "reset-password"
            ? "Password updated."
            : "Your request has been received."),
      });
      if (mode === "reset-password") {
        setIsComplete(true);
      }
    } catch {
      setError("The authentication service could not be reached. Try again.");
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  }

  const passwordAutoComplete =
    mode === "login" ? "current-password" : "new-password";
  const passwordLabel =
    mode === "login" ? "Password" : "New password";

  return (
    <div className="customer-auth-form-wrap">
      {error ? (
        <p className="customer-auth-message is-error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          aria-live={notice.tone === "success" ? "polite" : undefined}
          className={`customer-auth-message is-${notice.tone}`}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.text}
        </p>
      ) : null}

      {isComplete ? (
        <div className="customer-auth-complete">
          <Link className="button button-lime customer-auth-submit" href="/account">
            Continue to My Account <span aria-hidden="true">↗</span>
          </Link>
        </div>
      ) : (
        <form
          aria-busy={isSubmitting}
          className="customer-auth-form"
          noValidate
          onSubmit={handleSubmit}
        >
          {hasEmail ? (
            <div className="customer-auth-field">
              <label htmlFor={`${mode}-email`}>Email address</label>
              <input
                ref={emailRef}
                aria-describedby={
                  fieldErrors.email ? `${mode}-email-error` : undefined
                }
                aria-invalid={Boolean(fieldErrors.email)}
                autoCapitalize="none"
                autoComplete={mode === "login" ? "username" : "email"}
                disabled={isSubmitting}
                id={`${mode}-email`}
                maxLength={254}
                name="email"
                onChange={(event) => {
                  setEmail(event.target.value);
                  setFieldErrors((current) => ({
                    ...current,
                    email: undefined,
                  }));
                }}
                required
                type="email"
                value={email}
              />
              {fieldErrors.email ? (
                <p className="customer-auth-field-error" id={`${mode}-email-error`}>
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>
          ) : null}

          {hasPassword ? (
            <div className="customer-auth-field">
              <label htmlFor={`${mode}-password`}>{passwordLabel}</label>
              <div className="customer-auth-password-wrap">
                <input
                  ref={passwordRef}
                  aria-describedby={
                    fieldErrors.password
                      ? `${mode}-password-error`
                      : "customer-password-hint"
                  }
                  aria-invalid={Boolean(fieldErrors.password)}
                  autoComplete={passwordAutoComplete}
                  disabled={isSubmitting}
                  id={`${mode}-password`}
                  maxLength={72}
                  minLength={8}
                  name="password"
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setFieldErrors((current) => ({
                      ...current,
                      password: undefined,
                    }));
                  }}
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="customer-auth-password-toggle"
                  disabled={isSubmitting}
                  onClick={() => setShowPassword((current) => !current)}
                  type="button"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {fieldErrors.password ? (
                <p
                  className="customer-auth-field-error"
                  id={`${mode}-password-error`}
                >
                  {fieldErrors.password}
                </p>
              ) : (
                <small id="customer-password-hint">
                  Use 8–72 characters. Choose a password you do not use elsewhere.
                </small>
              )}
            </div>
          ) : null}

          {hasConfirmation ? (
            <div className="customer-auth-field">
              <label htmlFor={`${mode}-confirm-password`}>
                Confirm password
              </label>
              <input
                aria-describedby={
                  fieldErrors.confirmPassword
                    ? `${mode}-confirm-password-error`
                    : undefined
                }
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                autoComplete="new-password"
                disabled={isSubmitting}
                id={`${mode}-confirm-password`}
                maxLength={72}
                minLength={8}
                name="confirm-password"
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setFieldErrors((current) => ({
                    ...current,
                    confirmPassword: undefined,
                  }));
                }}
                required
                type="password"
                value={confirmPassword}
              />
              {fieldErrors.confirmPassword ? (
                <p
                  className="customer-auth-field-error"
                  id={`${mode}-confirm-password-error`}
                >
                  {fieldErrors.confirmPassword}
                </p>
              ) : null}
            </div>
          ) : null}

          <button
            className="button button-lime customer-auth-submit"
            disabled={isSubmitting}
            type="submit"
          >
            <span>
              {isSubmitting
                ? "Please wait…"
                : submitLabelByMode[mode]}
            </span>
            <span aria-hidden="true">{isSubmitting ? "…" : "↗"}</span>
          </button>
        </form>
      )}

      {!isComplete ? (
        <nav aria-label="Account sign-in options" className="customer-auth-links">
          {mode === "register" ? (
            <p>
              Already have an account? <Link href="/login">Sign in</Link>
            </p>
          ) : null}
          {mode === "login" ? (
            <p>
              New to KICKSY? <Link href="/register">Create an account</Link>
            </p>
          ) : null}
          {mode === "forgot-password" ? (
            <p>
              Remember your password? <Link href="/login">Back to sign in</Link>
            </p>
          ) : null}
          {mode === "reset-password" ? (
            <p>
              Need a fresh link? <Link href="/forgot-password">Request recovery</Link>
            </p>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
