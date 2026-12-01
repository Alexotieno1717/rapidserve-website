import type { Metadata } from "next";
import { Hero } from "@/components/ui/Hero";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Services",
};

const SERVICES = [
  {
    id: "process-serving",
    title: "Process serving",
    description:
      "Routine, rush and urgent attempts at residential and business addresses. The standard first attempt includes up to 20 minutes onsite, reasonable inquiries with neighbours or building staff where appropriate, detailed notes and a client update. Documents may include court claims, subpoenas, family-law notices, residential-tenancy documents, demand letters and other lawful notices.",
    cta: "Request process serving",
    href: "/request?type=process&service=Process%20serving#request",
  },
  {
    id: "affidavits",
    title: "Affidavit drafting and exhibit preparation",
    description:
      "Complete AOS or COS service is $35. Complete AOA service is $45. Both include preparation from field notes, caption and party-name checks, exhibit organization, commissioning and return of the completed proof.",
    cta: "Request affidavit drafting and exhibit preparation",
    href: "/request?type=admin&service=Affidavit%20drafting%20and%20exhibit%20preparation#request",
  },
  {
    id: "administration",
    title: "File tracking and process-serving administration",
    description:
      "Remote job intake, file creation, ServeManager or client-system updates, agent allocation, attempt tracking, deadline follow-up and clear client communication for legal teams and process-serving companies.",
    cta: "Request administrative support",
    href: "/request?type=admin&service=File%20tracking%20and%20process-serving%20administration#request",
  },
  {
    id: "application-records",
    title: "Application record preparation",
    description:
      "Organizing and assembling client-provided court documents into an application record binder according to the client’s or lawyer’s instructions. Filing at the Nelson or Rossland courthouse is available as an optional add-on. RapidServe does not provide legal advice or decide which documents belong in the record.",
    cta: "Request application record support",
    href: "/request?type=admin&service=Application%20record%20preparation#request",
  },
  {
    id: "self-represented-support",
    title: "Self-represented litigant administrative support",
    description:
      "Practical, non-legal support to help self-represented clients stay organized, understand administrative next steps and prepare questions or documents for a lawyer or court process. RapidServe does not provide legal advice, interpret the law, recommend legal strategy or predict outcomes.",
    cta: "Request administrative support",
    href: "/request?type=admin&service=Self-represented%20litigant%20administrative%20support#request",
  },
  {
    id: "general-administration",
    title: "General virtual administrative support",
    description:
      "Flexible remote assistance for small businesses, nonprofits, churches, contractors and independent professionals. Services may include inbox and appointment management, client intake, data entry, document formatting, spreadsheet updates, digital file organization, customer follow-up and routine administrative coordination.",
    cta: "Request general administrative support",
    href: "/request?type=admin&service=General%20virtual%20administrative%20support#request",
  },
  {
    id: "registry",
    title: "Courthouse filing and registry runs",
    description:
      "Pickup of filing packages, attendance at the Nelson or Rossland courthouse registry, counter filing, retrieval of stamped copies and secure return delivery. Registry disbursements are paid only when arranged in advance and are charged separately from the service fee.",
    cta: "Request registry support",
    href: "/request?type=filing&service=Courthouse%20filing%20and%20registry%20runs#request",
  },
  {
    id: "courier",
    title: "Legal and real-estate courier",
    description:
      "Secure, documented delivery of closing packages, wills, corporate records and other sensitive documents between law firms, notaries, banks and professional offices. Same-day requests are considered by quote based on route and availability.",
    cta: "Request courier service",
    href: "/request?type=courier&service=Legal%20and%20real-estate%20courier#request",
  },
  {
    id: "document-organization",
    title: "PDF, exhibit and trial-binder organization",
    description:
      "Document indexing, pagination, bookmarking, exhibit tabs, PDF merging and orderly digital file preparation from client-supplied materials. This is administrative document support and does not include legal drafting or legal advice.",
    cta: "Request document support",
    href: "/request?type=admin&service=PDF%2C%20exhibit%20and%20trial-binder%20organization#request",
  },
];

export default function ServicesPage() {
  return (
    <main id="main">
      <Hero
        eyebrow="Services"
        title="Field service and file support."
        description="Practical help for law firms, process-serving companies, businesses, organizations and individuals."
      />
      <section className="px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]">
        <div className="mb-8 grid grid-cols-2 gap-4 max-[820px]:grid-cols-1">
          {SERVICES.map((service) => (
            <Card as="article" key={service.id} id={service.id}>
              <h3 className="font-serif text-[1.8rem] font-semibold">{service.title}</h3>
              <p className="text-rs-soft">{service.description}</p>
              <Button href={service.href} className="mt-4">
                {service.cta}
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
