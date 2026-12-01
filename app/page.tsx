import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceCard } from "@/components/home/ServiceCard";
import { WhyCard } from "@/components/home/WhyCard";

export default function Home() {
  return (
    <main id="main">
      <section className="grid min-h-[68vh] grid-cols-[1.15fr_0.85fr] items-center gap-[clamp(2rem,7vw,7rem)] px-[clamp(1.2rem,7vw,7rem)] py-[clamp(4rem,9vw,8rem)] max-[820px]:grid-cols-1">
        <div>
          <Eyebrow>Welcome to RapidServe</Eyebrow>
          <p className="mb-3 font-bold text-rs-soft">Process Serving &amp; Administrative Support</p>
          <h1 className="max-w-[12ch] font-serif text-[clamp(3.2rem,6vw,6rem)] leading-none font-semibold tracking-[-0.035em] max-[560px]:text-[clamp(2.7rem,13vw,4rem)]">
            Process serving in BC and remote administrative support.
          </h1>
          <p className="mt-4 max-w-[44rem] text-[clamp(1.05rem,1.6vw,1.3rem)] text-rs-soft">
            Reliable support. Clear records. Real follow-through for law firms, businesses, organizations and
            individuals.
          </p>
          <div className="mt-8 flex flex-wrap gap-[0.8rem] max-[560px]:[&>a]:w-full">
            <Button href="/request#request" className="shadow-[0_3px_0_#52350d]">
              Request service
            </Button>
            <Button
              href="/contact#contact-message-card"
              variant="secondary"
              className="bg-rs-cream shadow-[0_3px_0_var(--color-rs-ink)]"
            >
              Ask a question
            </Button>
          </div>
          <p className="mt-4">
            <Link href="/pricing#estimator" className="underline">
              Estimate your process-serving cost
            </Link>
          </p>
          <ul className="mt-[1.8rem] flex flex-wrap gap-x-6 gap-y-[0.6rem] text-[0.83rem] text-rs-soft max-[560px]:block">
            {["Thorough work", "Clear communication", "Accurate records"].map((item) => (
              <li key={item} className="max-[560px]:my-[0.35rem]">
                <span className="mr-[0.4rem] font-extrabold text-rs-red">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <aside className="flex min-h-[30rem] flex-col justify-end bg-rs-ink p-[clamp(2rem,5vw,3.5rem)] text-white shadow-[0_24px_65px_#102d3226]">
          <h2 className="font-serif text-[clamp(3rem,5vw,5rem)] leading-none font-semibold tracking-[-0.035em]">
            Local care. Professional reach.
          </h2>
          <p className="mt-4 text-[#cbd8d3]">
            Our process serving hubs are Castlegar, Kelowna, Vernon and 100 Mile House, covering communities across
            the Kootenays, Boundary, Okanagan and South Cariboo. We also provide remote administrative support.
          </p>
          <Button href="/coverage" variant="light" className="mt-4">
            View coverage area
          </Button>
        </aside>
      </section>

      <section className="grid grid-cols-[0.35fr_1.65fr] gap-8 bg-rs-red px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3rem,7vw,6rem)] text-white max-[820px]:grid-cols-1">
        <p className="text-[0.73rem] font-extrabold tracking-[0.16em] uppercase">Our approach</p>
        <h2 className="max-w-[22ch] font-serif text-[clamp(2.4rem,4.6vw,4.5rem)] leading-none font-semibold tracking-[-0.035em]">
          Thorough work. Clear records. Transparency.
        </h2>
      </section>

      <section id="about" className="scroll-mt-4 px-[clamp(1.2rem,7vw,7rem)] py-[clamp(4.5rem,9vw,8rem)]">
        <SectionHeading
          eyebrow="About RapidServe"
          title="Practical support behind every file."
          description="We combine careful field work with organized administrative support, giving clients one responsive point of contact from request to completion."
        />
        <div className="grid grid-cols-2 border-t border-l border-rs-line max-[820px]:grid-cols-1">
          <ServiceCard title="What we do">
            Process serving, affidavits and certificates of service, courthouse filings, legal courier work, document
            preparation and general virtual administration.
          </ServiceCard>
          <ServiceCard title="Who we support">
            Law firms, process-serving companies, property professionals, businesses, nonprofit organizations and
            individuals who need reliable service or administrative help.
          </ServiceCard>
          <ServiceCard title="How we work">
            We review every request, confirm the scope and pricing, complete the work carefully and provide direct,
            accurate updates along the way.
          </ServiceCard>
        </div>
      </section>

      <section className="bg-rs-ink px-[clamp(1.2rem,7vw,7rem)] py-[clamp(4.5rem,9vw,8rem)] text-white">
        <SectionHeading
          eyebrowLight
          light
          eyebrow="Why choose RapidServe"
          title="Careful work deserves a clear record."
          description="We prepare, make diligent efforts, document what happened and communicate obstacles early. Whether a service attempt succeeds or not, the record remains honest and useful."
        />
        <div className="grid grid-cols-2 gap-4 max-[820px]:grid-cols-1">
          <WhyCard title="Experienced service">
            Hands-on experience with residential and business service, difficult service situations and detailed
            attempt reporting.
          </WhyCard>
          <WhyCard title="Due diligence">
            Instructions, deadlines, locations and identifying information are reviewed carefully before work begins.
          </WhyCard>
          <WhyCard title="Responsive support">
            Clients receive timely communication instead of wondering what happened to their assignment.
          </WhyCard>
          <WhyCard title="Professional boundaries">
            We provide service and administrative support without giving legal advice or making legal decisions for
            clients.
          </WhyCard>
        </div>
      </section>

      <section className="px-[clamp(1.2rem,7vw,7rem)] py-[clamp(4.5rem,9vw,8rem)]">
        <SectionHeading
          eyebrow="Ready when you are"
          title="Tell us what support you need."
          description="Review our services, check the price list or submit a secure service request with your documents and instructions."
        />
        <div className="flex flex-wrap gap-[0.8rem]">
          <Button href="/request#request" variant="secondary">
            Request service
          </Button>
          <Button href="/contact#contact-message-card" variant="secondary">
            Ask a question
          </Button>
        </div>
      </section>
    </main>
  );
}
