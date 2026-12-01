"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormStatus } from "./FormStatus";
import { SuccessPanel } from "./SuccessPanel";
import { RequiredMark } from "./RequiredMark";
import {
  labelClass,
  controlClass,
  honeypotWrapClass,
  formSectionClass,
  formSectionHeadingClass,
  formGridClass,
  choiceGridClass,
  choiceClass,
  submitRowClass,
} from "./formStyles";

const SUPPORT_OPTIONS = [
  { value: "Job intake and file creation", label: "Job intake & file creation" },
  { value: "Process-serving job updates", label: "Job updates & tracking" },
  { value: "Affidavit drafting and exhibit preparation", label: "Affidavit drafting and exhibit preparation" },
  { value: "Application record preparation", label: "Application record preparation" },
  {
    value: "Self-represented litigant administrative support",
    label: "Self-represented litigant administrative support",
  },
  { value: "Deadline and calendar tracking", label: "Deadline tracking" },
  { value: "Client and agent follow-up", label: "Client & agent follow-up" },
  { value: "General virtual administrative support", label: "General virtual administrative support" },
  { value: "Courier and registry support", label: "Courthouse filing & registry runs" },
  { value: "Legal and real-estate courier", label: "Legal & real-estate courier" },
  { value: "PDF, exhibit and trial-binder organization", label: "PDF, exhibit & trial-binder organization" },
  { value: "Other administrative support", label: "Other support" },
] as const;

const requiredFields: Array<[name: string, label: string]> = [
  ["clientType", "who you are"],
  ["firstName", "first name"],
  ["lastName", "last name"],
  ["email", "email address"],
  ["details", "request details"],
];

export function AdminSupportForm() {
  const searchParams = useSearchParams();
  const [selectedSupport, setSelectedSupport] = useState<Set<string>>(() => {
    const requested = searchParams.get("service");
    if (!requested) return new Set();
    const match = SUPPORT_OPTIONS.find((option) => option.value.toLowerCase() === requested.toLowerCase());
    return match ? new Set([match.value]) : new Set();
  });
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState<{ reference: string } | null>(null);

  function toggleSupport(value: string, checked: boolean) {
    setSelectedSupport((prev) => {
      const next = new Set(prev);
      if (checked) next.add(value);
      else next.delete(value);
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(false);
    setStatus("");

    for (const [name, label] of requiredFields) {
      const field = form.elements.namedItem(name) as
        | HTMLInputElement
        | HTMLSelectElement
        | HTMLTextAreaElement
        | null;
      if (field && !String(field.value || "").trim()) {
        setError(true);
        setStatus(`Please complete ${label} before submitting.`);
        field.focus();
        return;
      }
    }
    const emailField = form.elements.namedItem("email") as HTMLInputElement;
    if (!emailField.checkValidity()) {
      setError(true);
      setStatus("Please enter a valid email address before submitting.");
      emailField.focus();
      return;
    }
    if (selectedSupport.size === 0) {
      setError(true);
      setStatus("Please select at least one type of support before submitting.");
      form.querySelector<HTMLInputElement>('[name="support"]')?.focus();
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/admin-inquiry", {
        method: "POST",
        body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The enquiry could not be submitted.");
      setSubmitted({ reference: data.reference });
    } catch (err) {
      setError(true);
      setStatus(err instanceof Error ? err.message : "The enquiry could not be submitted.");
    } finally {
      setSending(false);
    }
  }

  if (submitted) {
    return (
      <SuccessPanel
        eyebrow="Enquiry received"
        title="Thank you. Your request is in the RapidServe inbox."
        message={`Reference ${submitted.reference}. Keep this number for your records. We will reply using the email or phone number you provided.`}
        cta={{ label: "Return to services", href: "/services", variant: "secondary" }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={honeypotWrapClass} aria-hidden="true">
        <label className={labelClass}>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" className={controlClass} />
        </label>
      </div>
      <div className={formSectionClass}>
        <h3 className={formSectionHeadingClass}>1. Your information</h3>
        <label className={labelClass}>
          You are a <RequiredMark />
          <select name="clientType" required defaultValue="" className={controlClass}>
            <option value="">Select one</option>
            <option>Law firm</option>
            <option>Process-serving company</option>
            <option>Independent practitioner</option>
            <option>Business or organization</option>
            <option>Individual</option>
          </select>
        </label>
        <label className={labelClass}>
          Firm, company or organization
          <input name="company" className={controlClass} />
        </label>
        <div className={formGridClass}>
          <label className={labelClass}>
            First name <RequiredMark />
            <input name="firstName" required className={controlClass} />
          </label>
          <label className={labelClass}>
            Last name <RequiredMark />
            <input name="lastName" required className={controlClass} />
          </label>
          <label className={labelClass}>
            Email <RequiredMark />
            <input type="email" name="email" required className={controlClass} />
          </label>
          <label className={labelClass}>
            Phone
            <input type="tel" name="phone" className={controlClass} />
          </label>
        </div>
      </div>
      <div className={formSectionClass}>
        <h3 className={formSectionHeadingClass}>2. Support needed</h3>
        <div className={choiceGridClass}>
          {SUPPORT_OPTIONS.map((option) => (
            <label key={option.value} className={choiceClass}>
              <input
                type="checkbox"
                name="support"
                value={option.value}
                checked={selectedSupport.has(option.value)}
                onChange={(event) => toggleSupport(option.value, event.target.checked)}
                className="mt-[0.28rem] w-auto accent-rs-red"
              />
              <span>
                <strong>{option.label}</strong>
              </span>
            </label>
          ))}
        </div>
        <label className={labelClass}>
          Preferred start or deadline
          <input type="date" name="timeline" className={controlClass} />
        </label>
        <label className={labelClass}>
          Details <RequiredMark />
          <textarea
            name="details"
            rows={6}
            required
            placeholder="Describe the task, approximate volume, software used and timing."
            className={`${controlClass} resize-y`}
          />
        </label>
      </div>
      <div className={submitRowClass}>
        <Button type="submit" disabled={sending}>
          Submit administrative enquiry
        </Button>
        <p className="m-0 text-[0.8rem] text-[#cbd8d3]">
          This sends the enquiry directly to RapidServe’s private request inbox.
        </p>
      </div>
      <FormStatus message={status} error={error} />
    </form>
  );
}
