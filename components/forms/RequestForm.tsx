"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormStatus } from "./FormStatus";
import { SuccessPanel } from "./SuccessPanel";
import { RequiredMark } from "./RequiredMark";
import { FileDropzone } from "./FileDropzone";
import { validateFiles, buildRequestBody, postForm, uploadNotice } from "@/lib/forms";
import { calculate, type ProofType, type Speed } from "@/lib/pricing";
import { AREAS } from "@/lib/areas";
import { EMAIL } from "@/lib/constants";
import {
  labelClass,
  controlClass,
  fieldsetClass,
  legendClass,
  nestedFieldsetClass,
  nestedLegendClass,
  formGridClass,
  submitRowClass,
} from "./formStyles";

type RequestType = "" | "process" | "filing" | "courier" | "admin";

function parseRangeParam(value: string | null, min: number, max: number, fallback: string): string {
  if (value && /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max) return value;
  return fallback;
}

function computeInitialRequestType(searchParams: URLSearchParams): RequestType {
  const linkedType = searchParams.get("type");
  if (linkedType && ["process", "filing", "courier", "admin"].includes(linkedType)) {
    return linkedType as RequestType;
  }
  if (searchParams.has("area")) return "process";
  return "";
}

type QuoteEstimate = {
  area: string;
  distance: string;
  recipients: string;
  attempts: string;
  bw: string;
  colour: string;
  proof: ProofType;
  postage: boolean;
  speed: Speed;
};

function computeQuoteEstimate(
  searchParams: URLSearchParams,
  requestType: RequestType,
): QuoteEstimate | null {
  if (requestType !== "process" || searchParams.get("estimate") !== "1") return null;
  const areaParam = searchParams.get("area") ?? "";
  const quoteTown = AREAS.find(([name]) => name === areaParam);
  if (!quoteTown && areaParam !== "Other") return null;

  const distanceParam = searchParams.get("distance");
  let distance = quoteTown?.[1] != null ? String(quoteTown[1]) : "";
  if (distanceParam === "" || (distanceParam && /^\d+(?:\.\d+)?$/.test(distanceParam))) {
    distance = distanceParam ?? distance;
  }

  const proofParam = searchParams.get("proof");
  const proof = (["", "aos", "aoa"].includes(proofParam ?? "") ? proofParam : "") as ProofType;
  const speedParam = searchParams.get("speed");
  const speedMap: Record<string, Speed> = { "0": "standard", "35": "rush", "50": "urgent" };
  const speed = (speedParam && speedMap[speedParam]) || "";

  return {
    area: areaParam,
    distance,
    recipients: parseRangeParam(searchParams.get("recipients"), 1, 20, "1"),
    attempts: parseRangeParam(searchParams.get("attempts"), 0, 20, "0"),
    bw: parseRangeParam(searchParams.get("bw"), 0, 100000, "0"),
    colour: parseRangeParam(searchParams.get("colour"), 0, 100000, "0"),
    proof,
    postage: searchParams.get("postage") === "yes",
    speed,
  };
}

export function RequestForm() {
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const estimatedSubtotalRef = useRef<HTMLInputElement>(null);
  const estimatedTotalRef = useRef<HTMLInputElement>(null);
  const estimateLinesRef = useRef<HTMLInputElement>(null);

  const [clientType, setClientType] = useState<"" | "Individual" | "Organization">("");
  const [requestType, setRequestType] = useState<RequestType>(() => computeInitialRequestType(searchParams));
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [submitted, setSubmitted] = useState<{ reference: string; uploaded?: number } | null>(null);

  const otherServiceDefault = useMemo(() => {
    if (!["filing", "courier", "admin"].includes(requestType)) return "";
    const service = searchParams.get("service");
    return service ? service.slice(0, 200) : "";
  }, [searchParams, requestType]);
  const [otherServiceDetails, setOtherServiceDetails] = useState(otherServiceDefault);

  const quote = useMemo(() => computeQuoteEstimate(searchParams, requestType), [searchParams, requestType]);

  function clearStatusIfIdle() {
    if (!sending) {
      setStatus("");
      setError(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const blank = Array.from(form.elements).find((element): element is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement => {
      const field = element as HTMLInputElement;
      return Boolean(field.willValidate) && field.required && typeof field.value === "string" && !field.value.trim();
    });
    if (blank) {
      blank.setCustomValidity("Please enter a value.");
      blank.reportValidity();
      blank.setCustomValidity("");
      return;
    }

    const fileError = validateFiles(files);
    if (fileError) {
      setError(true);
      setStatus(fileError);
      return;
    }

    if (quote && estimatedSubtotalRef.current && estimatedTotalRef.current && estimateLinesRef.current) {
      const speedField = form.elements.namedItem("speed") as HTMLSelectElement;
      const result = calculate({
        speed: (speedField.value || "") as Speed,
        distance: Number(quote.distance) || 0,
        recipients: Number(quote.recipients),
        attempts: Number(quote.attempts),
        bw: Number(quote.bw),
        colour: Number(quote.colour),
        proofType: quote.proof,
        postage: quote.postage,
      });
      const pending = !(Number(quote.distance) > 0);
      estimatedSubtotalRef.current.value = result.subtotal.toFixed(2);
      estimatedTotalRef.current.value = pending
        ? `${result.total.toFixed(2)} before mileage`
        : result.total.toFixed(2);
      estimateLinesRef.current.value = result.lines
        .map(([label, value]) => `${label}: ${value.toFixed(2)}`)
        .join("\n");
    }

    setStatus("Please wait for confirmation before closing this page.");
    setError(false);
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
        message={`Reference ${submitted.reference}.${uploadNotice(submitted.uploaded)} Keep this number for your records. We will review the request and contact you at the email or phone number provided.`}
        cta={{ label: "Return home", href: "/" }}
      />
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Step 1 of 2: Your details</legend>
        <p>Tell us who is requesting the service.</p>
        <label className={labelClass}>
          Who is requesting service? <RequiredMark />
          <select
            name="clientType"
            required
            value={clientType}
            onChange={(event) => {
              setClientType(event.target.value as typeof clientType);
              clearStatusIfIdle();
            }}
            className={controlClass}
          >
            <option value="">Select one</option>
            <option value="Individual">Individual</option>
            <option value="Organization">Organization, firm or business</option>
          </select>
        </label>
        <div className={formGridClass}>
          {clientType === "Organization" && (
            <label className={labelClass}>
              Organization, firm or business name <RequiredMark />
              <input name="company" autoComplete="organization" maxLength={200} required className={controlClass} />
            </label>
          )}
          <label className={labelClass}>
            Name <RequiredMark />
            <input name="clientName" autoComplete="name" maxLength={200} pattern=".*\S.*" required className={controlClass} />
          </label>
          <label className={labelClass}>
            Email <RequiredMark />
            <input type="email" name="email" autoComplete="email" required className={controlClass} />
          </label>
          <label className={labelClass}>
            Phone <RequiredMark />
            <input type="tel" name="phone" autoComplete="tel" maxLength={40} pattern=".*\S.*" required className={controlClass} />
          </label>
        </div>
        <label className={labelClass}>
          Mailing address (optional)
          <textarea
            name="clientAddress"
            rows={2}
            maxLength={500}
            placeholder="Street or PO box, city, province and postal code"
            className={`${controlClass} resize-y`}
          />
        </label>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className={legendClass}>Step 2 of 2: Service details</legend>
        <label className={labelClass}>
          Service needed <RequiredMark />
          <select
            name="requestType"
            required
            value={requestType}
            onChange={(event) => {
              setRequestType(event.target.value as RequestType);
              clearStatusIfIdle();
            }}
            className={controlClass}
          >
            <option value="">Choose a service</option>
            <option value="process">Process serving</option>
            <option value="filing">Court filing or registry run</option>
            <option value="courier">Document pickup or delivery</option>
            <option value="admin">Administrative or document support</option>
          </select>
        </label>

        {requestType === "process" && (
          <fieldset className={nestedFieldsetClass}>
            <legend className={nestedLegendClass}>Who do you want us to serve?</legend>
            <div className={formGridClass}>
              <label className={labelClass}>
                Name or business name <RequiredMark />
                <input name="recipientLast" required className={controlClass} />
              </label>
              <label className={labelClass}>
                Address for service <RequiredMark />
                <textarea
                  name="serviceAddress"
                  rows={2}
                  maxLength={500}
                  placeholder="Street, unit or suite, city, and postal code if known"
                  required
                  className={`${controlClass} resize-y`}
                />
              </label>
              <label className={labelClass}>
                Requested speed <RequiredMark />
                <select name="speed" required defaultValue={quote?.speed ?? ""} className={controlClass}>
                  <option value="">Choose a speed</option>
                  <option value="standard">Standard</option>
                  <option value="rush">Rush — within 24 hours</option>
                  <option value="urgent">Urgent — within 2–6 hours</option>
                </select>
              </label>
              <label className={labelClass}>
                What needs to be served? <RequiredMark />
                <input name="documentDescription" required className={controlClass} />
              </label>
            </div>
            <label className={labelClass}>
              Special instructions (optional)
              <textarea
                name="instructions"
                rows={3}
                placeholder="For example: a description of the person, where or when to find them, access instructions, or any deadline."
                className={`${controlClass} resize-y`}
              />
            </label>
            {quote && (
              <>
                <input type="hidden" name="area" value={quote.area} readOnly />
                <input type="hidden" name="distance" value={quote.distance} readOnly />
                <input type="hidden" name="recipients" value={quote.recipients} readOnly />
                <input type="hidden" name="attempts" value={quote.attempts} readOnly />
                <input type="hidden" name="bw" value={quote.bw} readOnly />
                <input type="hidden" name="colour" value={quote.colour} readOnly />
                <input type="hidden" name="proof" value={quote.proof} readOnly />
                <input type="hidden" name="postage" value={quote.postage ? "yes" : ""} readOnly />
                <input type="hidden" name="estimatedSubtotal" ref={estimatedSubtotalRef} defaultValue="" />
                <input type="hidden" name="estimatedTotal" ref={estimatedTotalRef} defaultValue="" />
                <input type="hidden" name="estimateLines" ref={estimateLinesRef} defaultValue="" />
              </>
            )}
          </fieldset>
        )}

        {requestType !== "" && requestType !== "process" && (
          <fieldset className={nestedFieldsetClass}>
            <legend className={nestedLegendClass}>About your request</legend>
            <label className={labelClass}>
              What do you need us to do? <RequiredMark />
              <textarea
                name="instructions"
                rows={4}
                required
                value={otherServiceDetails}
                onChange={(event) => setOtherServiceDetails(event.target.value)}
                placeholder="Include any deadline or other details we should know."
                className={`${controlClass} resize-y`}
              />
            </label>
            {requestType === "filing" && (
              <label className={labelClass}>
                Courthouse or registry <RequiredMark />
                <input name="city" required className={controlClass} />
              </label>
            )}
            {requestType === "courier" && (
              <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className={nestedLegendClass}>Courier addresses</legend>
                <div className={formGridClass}>
                  <label className={labelClass}>
                    Pickup address <RequiredMark />
                    <textarea
                      name="pickupAddress"
                      rows={2}
                      maxLength={500}
                      placeholder="Street, unit or suite, and city"
                      required
                      className={`${controlClass} resize-y`}
                    />
                  </label>
                  <label className={labelClass}>
                    Delivery address <RequiredMark />
                    <textarea
                      name="deliveryAddress"
                      rows={2}
                      maxLength={500}
                      placeholder="Street, unit or suite, and city"
                      required
                      className={`${controlClass} resize-y`}
                    />
                  </label>
                </div>
              </fieldset>
            )}
          </fieldset>
        )}

        {requestType !== "" && (
          <fieldset className={nestedFieldsetClass}>
            <legend className={nestedLegendClass}>Supporting documents</legend>
            <FileDropzone id="documents" name="documents" files={files} onFilesChange={setFiles} />
            <p className="mt-8 max-w-[65rem] text-[0.8rem] text-rs-soft">
              Uploads go to a private inbox reviewed by authorized RapidServe staff. We share documents only as
              needed to handle the request.{" "}
              <a className="underline" href="/contact#contact-message-card">
                Ask us about file access or retention
              </a>{" "}
              before uploading if you have questions.
            </p>
          </fieldset>
        )}
      </fieldset>

      <noscript>
        <p>
          Enable JavaScript to use this request form, or email{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
      </noscript>

      {requestType !== "" && (
        <div className={submitRowClass}>
          <Button type="submit" disabled={sending}>
            {sending ? (files.length ? "Uploading…" : "Submitting…") : "Submit request securely"}
          </Button>
        </div>
      )}
      <FormStatus message={status} error={error} />
    </form>
  );
}
