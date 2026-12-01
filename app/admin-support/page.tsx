import type { Metadata } from "next";
import { Suspense } from "react";
import { Hero } from "@/components/ui/Hero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AdminSupportForm } from "@/components/forms/AdminSupportForm";

export const metadata: Metadata = {
  title: "Administrative Support",
  description: "Request remote legal and process-serving administrative support from RapidServe.",
};

export default function AdminSupportPage() {
  return (
    <main id="main">
      <Hero
        eyebrow="Administrative support"
        title="Keep the back office moving."
        description="Remote administrative help for law firms, process-serving companies, small businesses, nonprofits, churches, contractors and independent professionals. This enquiry is separate from the process-serving request form."
      />
      <section className="px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]">
        <SectionHeading
          eyebrow="Start an enquiry"
          title="Tell us what needs attention."
          description="Complete the short form below. It is submitted directly to the private RapidServe request inbox—no email app or process-serving quote form is involved."
        />
        <div className="mx-auto max-w-[72rem]">
          <Suspense>
            <AdminSupportForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
