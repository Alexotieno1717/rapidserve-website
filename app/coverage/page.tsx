import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/ui/Hero";
import { CoverageHub } from "@/components/coverage/CoverageHub";
import { AREA_GROUPS } from "@/lib/areas";

export const metadata: Metadata = {
  title: "Coverage",
};

const HUB_TITLES = ["Castlegar", "Kelowna", "Vernon", "100 Mile House"];
const HUB_DESCRIPTIONS = [
  "West Kootenay, Boundary and selected East Kootenay routes.",
  "Kelowna and surrounding Central Okanagan communities.",
  "Vernon and surrounding North Okanagan communities.",
  "South Cariboo and nearby communities, with extended routes to Williams Lake, Little Fort and as far south as Ashcroft. We confirm availability and mileage for each address.",
];

export default function CoveragePage() {
  return (
    <main id="main">
      <Hero
        eyebrow="Process serving coverage"
        title="Areas we serve"
        description="Open a hub to see its towns, then choose a community to start a request. We confirm availability, timing and travel costs once we have the exact service address."
      />
      <div className="px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]">
        {AREA_GROUPS.map(([, areas], index) => (
          <CoverageHub key={HUB_TITLES[index]} hub={HUB_TITLES[index]} description={HUB_DESCRIPTIONS[index]} areas={areas} />
        ))}
        <p className="max-w-[60rem] text-rs-soft">
          Don’t see your community?{" "}
          <Link href="/request?area=Other#request" className="underline">
            Request a quote for another area
          </Link>
          . We’ll check whether we can take the assignment.
        </p>
      </div>
    </main>
  );
}
