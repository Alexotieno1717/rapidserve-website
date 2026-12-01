import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/ui/Hero";
import { FaqService, type FaqServiceGroup } from "@/components/faq/FaqService";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
};

const FAQ_GROUPS: FaqServiceGroup[] = [
  {
    id: "process-serving",
    title: "Process serving",
    questions: [
      {
        q: "What happens if the person isn’t home, or is avoiding service?",
        a: "We record the time, what we observed and any discreet inquiries we made where appropriate. We’ll update you and discuss the next step, such as trying a different time. If the court authorizes another method, we can follow that order.",
      },
      {
        q: "What if the person refuses to take the documents?",
        a: "We record how we identified the person, what happened and what we did with the documents. Whether the attempt counts as service depends on the applicable rules and the circumstances.",
      },
      {
        q: "What if the address is wrong, or the person has moved?",
        a: "Send us the last known address or workplace and tell us when it was last confirmed. If we spot a problem before dispatch, we’ll contact you before making the trip. If we learn they’ve moved during an attempt, we’ll report what we found and check with you before trying a new address.",
      },
      {
        q: "Can you serve someone at work?",
        a: "Often, yes, if the circumstances and service instructions allow it. Send the business name, address, likely work hours and any access instructions. We’ll let you know if we see an issue before attending.",
      },
      {
        q: "How will I know what happened, and how quickly?",
        a: "We aim to update you the same day after each attempt, with the time, outcome and next step. If you’re working to a tight deadline, tell us upfront so we can agree on when you’ll hear from us.",
      },
      {
        q: "Can you serve in the evening or on a weekend?",
        a: "Yes, subject to availability and applicable service requirements. Let us know the deadline and when the recipient is most likely to be there, and we’ll confirm a plan.",
      },
      {
        q: "What if my documents have a court deadline?",
        a: "Include the exact deadline when you submit the request. We’ll tell you whether we can take it on within that timeframe and flag any timing concerns before starting. Accepting a request doesn’t guarantee we’ll locate the recipient in time.",
      },
      {
        q: "What if I only have a PO box, or no street address?",
        a: "A PO box alone generally isn’t enough for personal service. A home, workplace or another place where the person can be found is a better starting point. Tell us what you have, and we’ll let you know what else we need.",
      },
      {
        q: "How do you handle confidential documents?",
        a: "Documents uploaded with a service request go to our private request inbox. We use them to carry out the assignment and limit sharing to people who need them for that work, such as the assigned server and the intended recipient.",
      },
      {
        q: "Do I send originals, or are copies fine?",
        a: "A readable PDF or copy is usually enough for us to review the request. Send the complete set of documents, and let us know if you’ve been told to use originals. We’ll flag any known requirements before proceeding.",
      },
      {
        q: "How can I send documents?",
        a: (
          <>
            Upload documents with your <Link href="/request#request-form" className="underline">online service request</Link>, or email
            us directly. Include the recipient, service address, deadline and any special instructions.
          </>
        ),
      },
      {
        q: "Will I receive confirmation?",
        a: "Yes. Website submissions receive a reference number. We then review the request and contact you using the email address or phone number provided.",
      },
    ],
  },
  {
    id: "affidavits",
    title: "Affidavit drafting and exhibit preparation",
    questions: [
      {
        q: "What proof do I get, and will the court accept it?",
        a: "When requested, we prepare an affidavit or certificate of service, as appropriate. It records when, where and how service took place. We can also prepare an affidavit of attempted service when needed. The required proof depends on the court and the document, and the court decides whether service was sufficient.",
      },
      {
        q: "Can you prepare affidavits and exhibits?",
        a: "We can format client-provided information, prepare standard service affidavits from field notes, organize exhibits, merge PDFs and assemble document packages. The client or lawyer remains responsible for the legal content and instructions.",
      },
    ],
  },
  {
    id: "administration",
    title: "File tracking and process-serving administration",
    questions: [
      {
        q: "What legal administrative work can you handle?",
        a: "Services may include file and attempt tracking, document formatting, PDF organization, exhibit preparation, application records, status updates, client intake, calendar support and coordination with field agents or commissioners.",
      },
    ],
  },
  {
    id: "application-records",
    title: "Application record preparation",
    questions: [
      {
        q: "What is application record preparation?",
        a: "We organize and assemble client-provided court documents into an application record binder, following the client’s or lawyer’s instructions. Courthouse filing can be added. We do not decide which documents belong in the record.",
      },
    ],
  },
  {
    id: "self-represented-support",
    title: "Self-represented litigant administrative support",
    questions: [
      {
        q: "What can you help me with if I’m representing myself?",
        a: "We can help organize your documents, keep track of administrative tasks and prepare questions for a lawyer. We do not provide legal advice, recommend a strategy or predict outcomes.",
      },
    ],
  },
  {
    id: "general-administration",
    title: "General virtual administrative support",
    questions: [
      {
        q: "Do you provide general administrative assistance?",
        a: "Yes. General support can include inbox organization, scheduling, data entry, customer follow-up, document formatting, file organization and other agreed remote office tasks.",
      },
      {
        q: "Is administrative support available outside the Kootenays?",
        a: "Yes. Remote administrative services can be provided throughout British Columbia and to clients elsewhere when the work can be completed lawfully and securely from our office.",
      },
      {
        q: "How is administrative work priced?",
        a: "Administrative work is quoted according to its scope, complexity, urgency and expected time. One-time projects and recurring support can both be discussed before work begins.",
      },
    ],
  },
  {
    id: "registry",
    title: "Courthouse filing and registry runs",
    questions: [
      {
        q: "Can you also file at the courthouse, or just serve?",
        a: "We can coordinate service, document pickup or delivery, and courthouse filing in the same request. Registry runs are available for Nelson and Rossland. Tell us which registry you need and we’ll confirm the arrangements.",
      },
      {
        q: "What can a registry run include?",
        a: "We can pick up a filing package, attend the Nelson or Rossland registry, retrieve stamped copies and return them. Registry fees are separate and must be arranged in advance.",
      },
      {
        q: "Do you perform court, corporate or property searches?",
        a: "Administrative search support may be available when the client identifies the authorized registry, search type and required information. Government and registry fees are additional. We do not provide licensed private-investigation services.",
      },
    ],
  },
  {
    id: "courier",
    title: "Legal and real-estate courier",
    questions: [
      {
        q: "Do you provide legal courier services?",
        a: "Yes. We can coordinate secure delivery of legal, real-estate and business documents between law firms, notaries, banks, registries, businesses and other approved recipients.",
      },
      {
        q: "Can I request same-day courier service?",
        a: "Yes. Send the pickup and delivery addresses and your deadline. We’ll confirm availability and quote based on the route.",
      },
    ],
  },
  {
    id: "document-organization",
    title: "PDF, exhibit and trial-binder organization",
    questions: [
      {
        q: "What can you do with my document package?",
        a: "We can organize the materials you provide by merging PDFs, adding page numbers or bookmarks, and preparing indexes or exhibit tabs. This does not include legal drafting.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <main id="main">
      <Hero title="Frequently asked questions" description="Choose a service to see its questions." />
      <section className="px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]" aria-label="Service questions">
        <div className="max-w-[70rem]">
          {FAQ_GROUPS.map((group) => (
            <FaqService key={group.id} {...group} />
          ))}
        </div>
      </section>
    </main>
  );
}
