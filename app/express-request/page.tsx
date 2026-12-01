import type { Metadata } from "next";
import { Hero } from "@/components/ui/Hero";
import { ExpressRequestForm } from "@/components/forms/ExpressRequestForm";

export const metadata: Metadata = {
  title: "Express Service Request",
  description: "Send essential service details to RapidServe using the express request form.",
};

export default function ExpressRequestPage() {
  return (
    <main id="main">
      <Hero
        eyebrow="Express request"
        title="Send us your service details."
        description="Send the essentials and optionally attach documents for our private request inbox."
      />
      <section className="px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]">
        <div className="mx-auto max-w-[72rem]">
          <ExpressRequestForm />
        </div>
      </section>
    </main>
  );
}
