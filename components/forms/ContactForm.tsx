"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormStatus } from "./FormStatus";
import { labelClass, controlClass, honeypotWrapClass } from "./formStyles";

const FALLBACK_ERROR = "Your message wasn’t sent. Please try again or email us directly.";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(false);
    setStatus("Sending…");
    setSending(true);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
      });
      const result = await response.json();
      if (response.ok && result.sent) {
        form.reset();
        setStatus(
          result.reference
            ? `Message received. Your reference is ${result.reference}. We’ll reply to the email address you provided.`
            : "Message received.",
        );
      } else {
        setError(true);
        setStatus(result.error || FALLBACK_ERROR);
      }
    } catch {
      setError(true);
      setStatus(FALLBACK_ERROR);
    } finally {
      setSending(false);
    }
  }

  return (
    <form id="contact-message-form" method="post" action="/api/contact" onSubmit={handleSubmit}>
      <div className={honeypotWrapClass} aria-hidden="true">
        <label className={labelClass}>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" className={controlClass} />
        </label>
      </div>
      <label className={labelClass}>
        Your name
        <input name="name" type="text" autoComplete="name" maxLength={120} required className={controlClass} />
      </label>
      <label className={labelClass}>
        Email address
        <input name="email" type="email" autoComplete="email" maxLength={254} required className={controlClass} />
      </label>
      <label className={labelClass}>
        Phone (optional)
        <input name="phone" type="tel" autoComplete="tel" maxLength={40} className={controlClass} />
      </label>
      <label className={labelClass}>
        Message
        <textarea name="message" rows={5} maxLength={2500} required className={`${controlClass} resize-y`} />
      </label>
      <Button type="submit" disabled={sending}>
        Send message
      </Button>
      <FormStatus id="contact-message-status" message={status} error={error} />
    </form>
  );
}
