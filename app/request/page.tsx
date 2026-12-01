import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { RequestForm } from "@/components/forms/RequestForm";

export const metadata: Metadata = {
  title: "Request Service",
  description:
    "Process serving in Castlegar, Kelowna, Vernon, 100 Mile House and surrounding communities, plus remote legal and business administration.",
};

export default function RequestPage() {
  return (
    <main id="main">
      <section id="request" className="scroll-mt-4 px-[clamp(1.2rem,7vw,7rem)] py-[clamp(4.5rem,9vw,8rem)]">
        <div className="mb-12 max-w-[58rem]">
          <h1 className="font-serif text-[clamp(3.2rem,6vw,6rem)] leading-none font-semibold tracking-[-0.035em] max-[560px]:text-[clamp(2.7rem,13vw,4rem)]">
            Request service
          </h1>
          <p className="mt-4 max-w-[46rem] text-[1.08rem] text-rs-soft">
            Choose a service and send us the details. We’ll confirm availability and the final price before we start.
          </p>
          <p className="mt-4 max-w-[46rem] text-[1.08rem] text-rs-soft">
            <Link href="/pricing#estimator" className="underline">
              Estimate your process-serving cost
            </Link>{" "}
            ·{" "}
            <Link href="/coverage" className="underline">
              Check service coverage
            </Link>{" "}
            ·{" "}
            <Link href="/contact#contact-message-card" className="underline">
              Ask us a question
            </Link>
          </p>
        </div>
        <Suspense>
          <RequestForm />
        </Suspense>
      </section>
    </main>
  );
}
