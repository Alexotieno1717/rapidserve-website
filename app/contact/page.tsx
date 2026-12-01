import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/ui/Hero";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { ContactForm } from "@/components/forms/ContactForm";
import { CopyPhoneButton } from "@/components/layout/CopyPhoneButton";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact RapidServe for process serving, document support and administrative services.",
};

export default function ContactPage() {
  return (
    <main id="main">
      <Hero eyebrow="Contact us" title="Ask a question.">
        <p className="mt-4 max-w-[50rem] text-[1.15rem] text-[#cbd8d3]">
          Ask about coverage, timing or what to send. If you’re ready to get started, use{" "}
          <Link href="/request#request" className="underline">
            Request service
          </Link>
          .
        </p>
      </Hero>
      <section className="px-[clamp(1.2rem,7vw,7rem)] py-[clamp(3.5rem,7vw,6rem)]">
        <Card as="article" id="contact-message-card" className="mb-4 scroll-mt-4">
          <h2 className="font-serif text-[clamp(2.4rem,4.6vw,4.5rem)] font-semibold tracking-[-0.035em]">
            Send a message online
          </h2>
          <div className="mt-8">
            <ContactForm />
          </div>
        </Card>
        <div className="mb-8 grid grid-cols-2 gap-4 max-[820px]:grid-cols-1">
          <Card as="article">
            <Eyebrow>Email</Eyebrow>
            <h3 className="font-serif text-[1.8rem] font-semibold">Email us directly</h3>
            <a
              className="inline-block text-[clamp(1.1rem,2vw,1.45rem)] font-extrabold text-rs-red underline [overflow-wrap:anywhere] [text-underline-offset:0.22rem]"
              href={`mailto:${EMAIL}`}
            >
              {EMAIL}
            </a>
          </Card>
          <Card as="article" id="call-or-text">
            <Eyebrow>Call or text</Eyebrow>
            <h3 className="font-serif text-[1.8rem] font-semibold">Speak with customer service</h3>
            <a
              className="inline-block text-[clamp(1.1rem,2vw,1.45rem)] font-extrabold text-rs-red underline [overflow-wrap:anywhere] [text-underline-offset:0.22rem]"
              href={`tel:${PHONE_TEL}`}
            >
              {PHONE_DISPLAY}
            </a>
            <div className="mt-[1.2rem] grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-[0.7rem]">
              <Button href={`tel:${PHONE_TEL}`} className="mt-0 min-w-0 px-[0.65rem] text-center touch-manipulation">
                Call
              </Button>
              <Button
                href={`sms:${PHONE_TEL}`}
                variant="secondary"
                className="mt-0 min-w-0 px-[0.65rem] text-center touch-manipulation"
              >
                Text
              </Button>
              <CopyPhoneButton
                buttonClassName="mt-0 min-h-[3.1rem] min-w-0 touch-manipulation border border-rs-ink bg-transparent px-[0.65rem] font-sans font-bold text-rs-ink hover:bg-rs-ink hover:text-white"
                statusClassName="mt-4"
              />
            </div>
            <p className="mt-4">
              If your phone app doesn’t open, try opening this site in your phone’s browser, copy the number, or{" "}
              <a href="#contact-message-card" className="underline">
                message us online
              </a>
              .
            </p>
          </Card>
        </div>
        <p className="max-w-[60rem] text-rs-soft">
          <strong>Administration:</strong> Castlegar, BC. <strong>Process serving hubs:</strong> Castlegar, Kelowna,
          Vernon and 100 Mile House.{" "}
          <Link href="/coverage" className="underline">
            See all service areas.
          </Link>
        </p>
      </section>
    </main>
  );
}
