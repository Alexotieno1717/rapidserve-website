"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormStatus } from "./FormStatus";
import { SuccessPanel } from "./SuccessPanel";
import { FileDropzone } from "./FileDropzone";
import { validateFiles, buildRequestBody, postForm, uploadNotice } from "@/lib/forms";
import { AREA_GROUPS } from "@/lib/areas";
import { labelClass, controlClass, formGridClass, formSectionClass, submitRowClass } from "./formStyles";

const requiredFields = [
  "clientType",
  "firstName",
  "lastName",
  "email",
  "recipientLast",
  "serviceAddress",
  "city",
  "documentDescription",
] as const;

export function ExpressRequestForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState<{ reference: string; uploaded?: number } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(false);
    setStatus("");

    const missing = requiredFields.find((name) => {
      const field = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
      return !String(field?.value || "").trim();
    });
    if (missing) {
      setError(true);
      setStatus("Please complete the highlighted required field before submitting.");
      (form.elements.namedItem(missing) as HTMLElement | null)?.focus();
      return;
    }
    if (!form.reportValidity()) return;

    const fileError = validateFiles(files);
    if (fileError) {
      setError(true);
      setStatus(fileError);
      return;
    }

    setSending(true);
    try {
      const data = await postForm("/api/request", buildRequestBody(form, files));
      setSubmitted({ reference: data.reference!, uploaded: data.uploaded });
    } catch (err) {
      setError(true);
      setStatus(err instanceof Error ? err.message : "The request could not be submitted.");
      setSending(false);
    }
  }

  if (submitted) {
    return (
      <SuccessPanel
        title="Your request was received."
        message={`Reference ${submitted.reference}.${uploadNotice(submitted.uploaded)} We received your request and will contact you about next steps.`}
        cta={{ label: "Return home", href: "/", variant: "secondary" }}
      />
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="speed" value="standard" />
      <input type="hidden" name="distance" value="0" />
      <input type="hidden" name="recipients" value="1" />
      <input type="hidden" name="attempts" value="0" />
      <input type="hidden" name="province" value="BC" />

      <div className={formSectionClass}>
        <h3 className="mt-0 mb-[1.3rem] font-serif text-[2rem] font-semibold">Your information</h3>
        <label className={labelClass}>
          You are a <span className="text-rs-red">Required</span>
          <select name="clientType" defaultValue="" className={controlClass}>
            <option value="">Select one</option>
            <option>Law firm</option>
            <option>Process-serving company</option>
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
            First name <span className="text-rs-red">Required</span>
            <input name="firstName" className={controlClass} />
          </label>
          <label className={labelClass}>
            Last name <span className="text-rs-red">Required</span>
            <input name="lastName" className={controlClass} />
          </label>
          <label className={labelClass}>
            Email <span className="text-rs-red">Required</span>
            <input type="email" name="email" className={controlClass} />
          </label>
          <label className={labelClass}>
            Phone (optional)
            <input type="tel" name="phone" className={controlClass} />
          </label>
        </div>
      </div>

      <div className={formSectionClass}>
        <h3 className="mt-0 mb-[1.3rem] font-serif text-[2rem] font-semibold">Service details</h3>
        <label className={labelClass}>
          Service area
          <select name="area" defaultValue="Other" className={controlClass}>
            <option value="Other">Other or not sure</option>
            {AREA_GROUPS.map(([hub, areas]) => (
              <optgroup key={hub} label={hub}>
                {areas.map(([name]) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className={formGridClass}>
          <label className={labelClass}>
            Recipient or business <span className="text-rs-red">Required</span>
            <input name="recipientLast" className={controlClass} />
          </label>
          <label className={labelClass}>
            Service address <span className="text-rs-red">Required</span>
            <input name="serviceAddress" className={controlClass} />
          </label>
          <label className={labelClass}>
            City <span className="text-rs-red">Required</span>
            <input name="city" className={controlClass} />
          </label>
          <label className={labelClass}>
            Requested deadline
            <input type="date" name="deadline" className={controlClass} />
          </label>
        </div>
        <label className={labelClass}>
          Type of documents to be served <span className="text-rs-red">Required</span>
          <input
            name="documentDescription"
            placeholder="For example: Notice of Civil Claim"
            className={controlClass}
          />
        </label>
        <label className={labelClass}>
          Instructions
          <textarea
            name="instructions"
            rows={5}
            placeholder="Timing, access details, recipient description or other important instructions."
            className={`${controlClass} resize-y`}
          />
        </label>
      </div>

      <div className={formSectionClass}>
        <h3 className="mt-0 mb-[1.3rem] font-serif text-[2rem] font-semibold">Attach documents</h3>
        <FileDropzone id="express-documents" name="documents" files={files} onFilesChange={setFiles} />
      </div>

      <div className={submitRowClass}>
        <Button type="submit" disabled={sending}>
          Submit express request
        </Button>
        <p className="m-0 text-[0.8rem] text-[#cbd8d3]">
          Your instructions and any attachments go to our private request inbox.
        </p>
      </div>
      <FormStatus message={status} error={error} />
    </form>
  );
}
