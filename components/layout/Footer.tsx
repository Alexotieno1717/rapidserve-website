import { Logo } from "./Logo";
import { CopyPhoneButton } from "./CopyPhoneButton";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/constants";

const iconLinkClasses =
  "inline-flex min-h-11 w-auto touch-manipulation items-center justify-center gap-[0.4rem] border border-[#ffffff33] bg-rs-red px-[0.62rem] py-[0.35rem] text-white no-underline transition-transform duration-200 hover:-translate-y-0.5 hover:bg-rs-sage hover:text-rs-ink max-[560px]:min-h-[3.1rem] max-[560px]:min-w-[3.1rem]";

export function Footer() {
  return (
    <footer className="grid grid-cols-[1fr_1.3fr_1.4fr_0.5fr] gap-8 bg-[#10221d] px-[clamp(1.2rem,7vw,7rem)] py-12 text-[0.8rem] text-[#cbd8d3] max-[820px]:grid-cols-2 max-[560px]:grid-cols-1">
      <Logo variant="footer" className="text-white" />
      <p className="m-0">
        Customer service &amp; administration
        <br />
        BC, Canada
      </p>
      <p className="m-0">We provide service support, not legal advice.</p>
      <a
        className="inline-flex min-h-[2.9rem] items-center justify-center border border-[#ffffff66] bg-transparent px-4 py-[0.65rem] font-extrabold text-white no-underline transition-colors duration-200 hover:bg-rs-sage hover:text-rs-ink"
        href="/contact#contact-message-card"
      >
        Message online
      </a>
      <div
        className="flex flex-wrap items-start justify-end gap-[0.65rem] max-[560px]:justify-start"
        aria-label="Contact RapidServe"
      >
        <p className="basis-full text-right font-bold whitespace-nowrap text-white max-[560px]:text-left">
          {PHONE_DISPLAY}
        </p>
        <a
          href={`tel:${PHONE_TEL}`}
          aria-label="Call RapidServe"
          title="Call RapidServe"
          className={iconLinkClasses}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.35rem] w-[1.35rem] fill-current">
            <path d="M6.6 10.8c1.5 3 3.9 5.4 6.9 6.9l2.3-2.3c.3-.3.7-.4 1.1-.3 1.2.4 2.5.6 3.8.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C11 21 3 13 3 3c0-.6.4-1 1-1h3.3c.6 0 1 .4 1 1 0 1.3.2 2.6.6 3.8.1.4 0 .8-.3 1.1z" />
          </svg>
          <span className="font-bold whitespace-nowrap">Call</span>
        </a>
        <a
          href={`sms:${PHONE_TEL}`}
          aria-label="Text RapidServe"
          title="Text RapidServe"
          className={iconLinkClasses}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.35rem] w-[1.35rem] fill-current">
            <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM6 9h12v2H6zm0-3h12v2H6zm0 6h8v2H6z" />
          </svg>
          <span className="font-bold whitespace-nowrap">Text</span>
        </a>
        <a
          href={`mailto:${EMAIL}`}
          aria-label="Email RapidServe"
          title="Email RapidServe"
          className={`${iconLinkClasses} bg-[#254138]`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.35rem] w-[1.35rem] fill-current">
            <path d="M2 4h20v16H2V4zm2 2v1l8 5 8-5V6H4zm16 12V9.4l-8 5-8-5V18h16z" />
          </svg>
          <span className="font-bold whitespace-nowrap">Email</span>
        </a>
        <CopyPhoneButton
          buttonClassName="min-h-11 touch-manipulation border border-[#ffffff66] bg-transparent px-[0.62rem] py-[0.35rem] font-bold text-white transition-colors duration-200 hover:bg-rs-sage hover:text-rs-ink"
          statusClassName="basis-full"
        />
      </div>
    </footer>
  );
}
