import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/ui/Hero";
import { PriceTable, type PriceRow } from "@/components/ui/PriceTable";
import { PricingCalculator } from "@/components/pricing/PricingCalculator";

export const metadata: Metadata = {
  title: "Pricing",
};

const fineprint = "mt-8 max-w-[65rem] text-[0.8rem] text-rs-soft";

const PROCESS_SERVING_ROWS: PriceRow[] = [
  {
    label:
      "First attempt · One attendance with up to 20 minutes onsite, including reasonable inquiries with neighbours or building staff where appropriate",
    rate: "$68 + mileage",
  },
  { label: "Rush · First attempt targeted within 24 hours", rate: "+$35" },
  { label: "Urgent · First attempt targeted within 2–6 hours", rate: "+$50" },
  { label: "Additional attempt", rate: "+$30 + mileage" },
  { label: "Additional recipient at same address", rate: "+$30" },
  { label: "Mileage from the assigned service hub", rate: "$0.98/km round trip per attempt" },
  {
    label: "Complete AOS or COS service · Preparation, commissioning and completed proof of successful service",
    rate: "$35",
  },
  {
    label: "Complete AOA service · Preparation, commissioning and completed proof of attempted service",
    rate: "$45",
  },
  { label: "Black-and-white printing", rate: "$0.35/page" },
  { label: "Colour printing", rate: "$1/page" },
];

const OTHER_SERVICE_ROWS: Array<{ label: string; type: string; service: string }> = [
  { label: "Affidavit drafting and exhibit preparation", type: "admin", service: "Affidavit drafting and exhibit preparation" },
  {
    label: "File tracking and process-serving administration",
    type: "admin",
    service: "File tracking and process-serving administration",
  },
  { label: "Application record preparation", type: "admin", service: "Application record preparation" },
  {
    label: "Self-represented litigant administrative support",
    type: "admin",
    service: "Self-represented litigant administrative support",
  },
  { label: "General virtual administrative support", type: "admin", service: "General virtual administrative support" },
  { label: "Courthouse filing and registry runs", type: "filing", service: "Courthouse filing and registry runs" },
  { label: "Legal and real-estate courier", type: "courier", service: "Legal and real-estate courier" },
  {
    label: "PDF, exhibit and trial-binder organization",
    type: "admin",
    service: "PDF, exhibit and trial-binder organization",
  },
];

function requestHref(type: string, service: string) {
  return `/request?type=${type}&service=${encodeURIComponent(service)}#request`;
}

export default function PricingPage() {
  return (
    <main id="main">
      <Hero
        eyebrow="Transparent pricing"
        title="Price List."
        description="See process-serving rates below, or request a quote for courthouse filing, courier work, or administrative and document support."
      >
        <p className="mt-4 text-[#cbd8d3]">
          <Link href="#process-serving-pricing" className="underline">
            Process serving
          </Link>{" "}
          ·{" "}
          <Link href="#other-service-pricing" className="underline">
            Other services
          </Link>
        </p>
      </Hero>

      <section
        id="process-serving-pricing"
        aria-labelledby="process-serving-pricing-title"
        className="scroll-mt-4 px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]"
      >
        <h2 id="process-serving-pricing-title" className="font-serif text-[clamp(2.4rem,4.6vw,4.5rem)] font-semibold tracking-[-0.035em]">
          Process serving
        </h2>
        <p className="mt-4">
          These rates apply to process serving and its add-ons. We’ll confirm the final price after reviewing your
          instructions and the service address. Prices are in Canadian dollars and exclude applicable taxes.
        </p>
        <div className="mt-8 overflow-x-auto">
          <PriceTable headers={["Process-serving item", "Rate"]} rows={PROCESS_SERVING_ROWS} />
        </div>
        <p className={fineprint}>
          The base fee covers one attempt. We offer up to three attempts per assignment unless otherwise arranged.
          Each additional attempt must be authorized in advance and costs $30 plus mileage.
        </p>
        <p className={fineprint}>
          Rush and urgent timing is subject to availability. We’ll confirm the first-attempt window before starting;
          it is not a guarantee of completed service.
        </p>
        <PricingCalculator />
      </section>

      <section
        id="other-service-pricing"
        aria-labelledby="other-service-pricing-title"
        className="scroll-mt-4 px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]"
      >
        <h2 id="other-service-pricing-title" className="font-serif text-[clamp(2.4rem,4.6vw,4.5rem)] font-semibold tracking-[-0.035em]">
          Other services
        </h2>
        <p className="mt-4">
          These services are quoted separately. Tell us what you need and when you need it. We’ll confirm the scope,
          availability, and price before starting. Select a service below to request a quote.
        </p>
        <div className="mt-8 overflow-x-auto">
          <PriceTable
            headers={["Service", "Pricing"]}
            rows={OTHER_SERVICE_ROWS.map((row) => ({
              label: (
                <Link href={requestHref(row.type, row.service)} className="underline">
                  {row.label}
                </Link>
              ),
              rate: "By quote",
            }))}
          />
        </div>
        <p className={fineprint}>
          Standard proof-of-service fees are listed under Process serving. Custom affidavit or exhibit work is quoted
          separately.
        </p>
      </section>
    </main>
  );
}
