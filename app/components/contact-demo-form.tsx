"use client";

import { useState } from "react";

type ContactField = "name" | "email" | "topic" | "message";
type ContactErrors = Partial<Record<ContactField, string>>;

function getError(field: ContactField, value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return "This field is required.";
  }
  if (field === "name" && trimmed.length > 80) {
    return "Use 80 characters or fewer.";
  }
  if (
    field === "email" &&
    (trimmed.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
  ) {
    return "Enter a valid email address.";
  }
  if (field === "topic" && trimmed.length > 120) {
    return "Use 120 characters or fewer.";
  }
  if (field === "message" && (trimmed.length < 10 || trimmed.length > 1000)) {
    return "Use between 10 and 1,000 characters.";
  }
  return undefined;
}

export default function ContactDemoForm() {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextErrors: ContactErrors = {};

    for (const field of ["name", "email", "topic", "message"] as const) {
      const value = form.get(field);
      nextErrors[field] = getError(field, typeof value === "string" ? value : "");
    }

    setErrors(nextErrors);
    setStatus("");
    const firstInvalid = (Object.keys(nextErrors) as ContactField[]).find(
      (field) => nextErrors[field],
    );
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setStatus(
      "Validation passed. No mail server is connected, so this message was not sent or saved.",
    );
    event.currentTarget.reset();
  }

  function describedBy(field: ContactField, hintId: string) {
    return errors[field] ? `${hintId} ${hintId}-error` : hintId;
  }

  return (
    <form className="contact-form" noValidate onSubmit={handleSubmit}>
      <p className="contact-demo-notice">
        Client-side preview only — messages are validated in your browser and
        are not sent or stored.
      </p>
      {status ? (
        <p className="contact-status" role="status" aria-live="polite">
          {status}
        </p>
      ) : null}
      {Object.values(errors).some(Boolean) ? (
        <p className="contact-error-summary" role="alert">
          Please correct the highlighted fields.
        </p>
      ) : null}

      <div className="contact-form-grid">
        <div className="contact-field">
          <label htmlFor="contact-name">Name *</label>
          <input
            autoComplete="name"
            aria-describedby={describedBy("name", "contact-name-hint")}
            aria-invalid={Boolean(errors.name)}
            id="contact-name"
            maxLength={80}
            name="name"
            required
          />
          <small id="contact-name-hint">Full name or alias.</small>
          {errors.name ? (
            <small className="contact-field-error" id="contact-name-hint-error">
              {errors.name}
            </small>
          ) : null}
        </div>

        <div className="contact-field">
          <label htmlFor="contact-email">Email *</label>
          <input
            autoComplete="email"
            aria-describedby={describedBy("email", "contact-email-hint")}
            aria-invalid={Boolean(errors.email)}
            id="contact-email"
            maxLength={254}
            name="email"
            required
            type="email"
          />
          <small id="contact-email-hint">Validated locally; not transmitted.</small>
          {errors.email ? (
            <small className="contact-field-error" id="contact-email-hint-error">
              {errors.email}
            </small>
          ) : null}
        </div>

        <div className="contact-field contact-field-wide">
          <label htmlFor="contact-topic">Topic *</label>
          <input
            aria-describedby={describedBy("topic", "contact-topic-hint")}
            aria-invalid={Boolean(errors.topic)}
            id="contact-topic"
            maxLength={120}
            name="topic"
            required
          />
          <small id="contact-topic-hint">For example: sizing question or feedback.</small>
          {errors.topic ? (
            <small className="contact-field-error" id="contact-topic-hint-error">
              {errors.topic}
            </small>
          ) : null}
        </div>

        <div className="contact-field contact-field-wide">
          <label htmlFor="contact-message">Message *</label>
          <textarea
            aria-describedby={describedBy("message", "contact-message-hint")}
            aria-invalid={Boolean(errors.message)}
            id="contact-message"
            maxLength={1000}
            name="message"
            required
            rows={6}
          />
          <small id="contact-message-hint">
            10–1,000 characters. Avoid sharing sensitive personal details.
          </small>
          {errors.message ? (
            <small
              className="contact-field-error"
              id="contact-message-hint-error"
            >
              {errors.message}
            </small>
          ) : null}
        </div>
      </div>

      <button className="button button-lime contact-submit" type="submit">
        Validate message <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
