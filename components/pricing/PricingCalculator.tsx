"use client";

import { useEffect, useMemo, useState } from "react";
import { AREA_GROUPS, AREAS } from "@/lib/areas";
import { calculate, money, travelPending, type ProofType, type Speed } from "@/lib/pricing";
import { labelClass, controlClass, formGridClass } from "@/components/forms/formStyles";

const SPEED_OPTIONS = [
  { value: "0", label: "Standard first attempt — $68" },
  { value: "35", label: "Rush first attempt within 24 hours — $103" },
  { value: "50", label: "Urgent first attempt within 2–6 hours — $118" },
];

function speedFromCalcValue(value: string): Speed {
  if (value === "") return "";
  return value === "35" ? "rush" : value === "50" ? "urgent" : "standard";
}

export function PricingCalculator() {
  const [open, setOpen] = useState(false);
  const [calcSpeed, setCalcSpeed] = useState("");
  const [calcArea, setCalcArea] = useState("");
  const [calcDistance, setCalcDistance] = useState("");
  const [calcRecipients, setCalcRecipients] = useState("1");
  const [calcAttempts, setCalcAttempts] = useState("0");
  const [calcBw, setCalcBw] = useState("0");
  const [calcColour, setCalcColour] = useState("0");
  const [calcProof, setCalcProof] = useState<ProofType>("");
  const [calcPostage, setCalcPostage] = useState(false);

  useEffect(() => {
    const openIfLinked = () => {
      if (window.location.hash === "#estimator") setOpen(true);
    };
    openIfLinked();
    window.addEventListener("hashchange", openIfLinked);
    return () => window.removeEventListener("hashchange", openIfLinked);
  }, []);

  function handleAreaChange(value: string) {
    setCalcArea(value);
    const areaEntry = AREAS.find(([name]) => name === value);
    setCalcDistance(value ? (areaEntry?.[1] != null ? String(areaEntry[1]) : "") : "");
    if (value && !calcSpeed) setCalcSpeed("0");
  }

  const speed = speedFromCalcValue(calcSpeed);
  const result = useMemo(
    () =>
      calculate({
        speed,
        distance: Number(calcDistance) || 0,
        recipients: Number(calcRecipients) || 0,
        attempts: Number(calcAttempts) || 0,
        bw: Number(calcBw) || 0,
        colour: Number(calcColour) || 0,
        proofType: calcProof,
        postage: calcPostage,
      }),
    [speed, calcDistance, calcRecipients, calcAttempts, calcBw, calcColour, calcProof, calcPostage],
  );
  const ready = Boolean(speed);
  const pending = ready && travelPending(Number(calcDistance) || 0);

  return (
    <details
      id="estimator"
      className="mt-4 mb-4 min-w-0 scroll-mt-4 border border-rs-line p-4 px-[clamp(0.85rem,3vw,1.6rem)]"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer py-[0.35rem] font-bold">Get a process-serving estimate</summary>
      <form
        method="get"
        action="/request#request"
        className="mt-4 bg-rs-ink p-[clamp(1.4rem,4vw,2.5rem)] text-white shadow-[0_22px_60px_#102d3220]"
      >
        <input type="hidden" name="type" value="process" />
        <input type="hidden" name="estimate" value="1" />
        <div className={formGridClass}>
          <label className={labelClass}>
            Service speed
            <select
              name="speed"
              required
              value={calcSpeed}
              onChange={(event) => setCalcSpeed(event.target.value)}
              className={controlClass}
            >
              <option value="">Select service speed</option>
              {SPEED_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Service area
            <select
              name="area"
              required
              value={calcArea}
              onChange={(event) => handleAreaChange(event.target.value)}
              className={controlClass}
            >
              <option value="">Select service area</option>
              {AREA_GROUPS.map(([hub, areas]) => (
                <optgroup key={hub} label={hub}>
                  {areas.map(([name, km]) => (
                    <option key={name} value={name}>
                      {km === null ? `${name} — mileage to be confirmed` : `${name} — about ${km} km round trip`}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value="Other">Other area — request a quote</option>
            </select>
          </label>
          <label className={labelClass}>
            Round-trip distance (km)
            <input
              type="number"
              name="distance"
              min={0}
              step="any"
              value={calcDistance}
              onChange={(event) => setCalcDistance(event.target.value)}
              className={controlClass}
            />
          </label>
          <label className={labelClass}>
            Recipients at same address
            <input
              type="number"
              name="recipients"
              min={1}
              max={20}
              value={calcRecipients}
              onChange={(event) => setCalcRecipients(event.target.value)}
              className={controlClass}
            />
          </label>
          <label className={labelClass}>
            Additional attempts
            <input
              type="number"
              name="attempts"
              min={0}
              max={20}
              value={calcAttempts}
              onChange={(event) => setCalcAttempts(event.target.value)}
              className={controlClass}
            />
          </label>
          <label className={labelClass}>
            B&amp;W pages
            <input
              type="number"
              name="bw"
              min={0}
              value={calcBw}
              onChange={(event) => setCalcBw(event.target.value)}
              className={controlClass}
            />
          </label>
          <label className={labelClass}>
            Colour pages
            <input
              type="number"
              name="colour"
              min={0}
              value={calcColour}
              onChange={(event) => setCalcColour(event.target.value)}
              className={controlClass}
            />
          </label>
        </div>
        <label className={labelClass}>
          Proof of service
          <select
            name="proof"
            value={calcProof}
            onChange={(event) => setCalcProof(event.target.value as ProofType)}
            className={controlClass}
          >
            <option value="">No proof selected</option>
            <option value="aos">AOS or COS — successful service (+$35)</option>
            <option value="aoa">AOA — attempted service (+$45)</option>
          </select>
        </label>
        <label className="mb-4 flex items-start gap-[0.65rem] text-[0.84rem] font-bold">
          <input
            type="checkbox"
            name="postage"
            value="yes"
            checked={calcPostage}
            onChange={(event) => setCalcPostage(event.target.checked)}
            className="mt-[0.28rem] w-auto accent-rs-red"
          />
          Add estimated Canada Post mailing (+$5.61)
        </label>

        {!ready && (
          <p className="mt-4 max-w-[65rem] text-[0.8rem] text-[#cbd8d3]" aria-live="polite">
            Choose a speed or service area to start your estimate.
          </p>
        )}
        {ready && (
          <div className="mt-[1.2rem] bg-white p-[1.1rem] text-rs-ink" aria-live="polite">
            <div className="mb-2 border-b border-rs-line pb-[0.55rem] text-[0.8rem]">
              {result.lines.map(([label, amount]) => (
                <div key={label} className="flex justify-between gap-4 py-[0.28rem]">
                  <span>{label}</span>
                  <strong>{money(amount)}</strong>
                </div>
              ))}
            </div>
            <div className="mt-[0.55rem] flex justify-between gap-4 border-t border-rs-line pt-[0.7rem] text-[1.1rem]">
              <span>{pending ? "Estimated cost before mileage" : "Estimated total"}</span>
              <strong className="font-serif text-[1.65rem] font-semibold">{money(result.total)}</strong>
            </div>
          </div>
        )}
        {ready && pending && (
          <p className="mt-4 max-w-[65rem] text-[0.8rem] text-[#cbd8d3]">
            <strong>Mileage not included yet.</strong> Enter the round-trip distance from the service hub if you know
            it, or we’ll confirm it with your quote.
          </p>
        )}
        <p className="mt-4 max-w-[65rem] text-[0.8rem] text-[#cbd8d3]">
          <strong>Estimate only.</strong> We’ll confirm your final price once we verify the service address. Kelowna
          uses a 10 km local allowance until the address is confirmed.
        </p>
        <button
          type="submit"
          className="mt-4 inline-flex min-h-[3.1rem] w-full cursor-pointer items-center justify-center border border-rs-red bg-rs-red px-[1.22rem] py-[0.78rem] font-sans text-base font-bold text-white no-underline transition-[color,background-color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-rs-ink hover:bg-rs-ink hover:shadow-[0_10px_24px_#102d3229]"
        >
          Use this estimate to request service
        </button>
      </form>
    </details>
  );
}
