import { Button, type ButtonVariant } from "@/components/ui/Button";

type SuccessPanelProps = {
  eyebrow?: string;
  title: string;
  message: React.ReactNode;
  cta: { label: string; href: string; variant?: ButtonVariant };
};

export function SuccessPanel({
  eyebrow = "Request received",
  title,
  message,
  cta,
}: SuccessPanelProps) {
  return (
    <section className="mx-auto max-w-[56rem] border border-[#a7c6af] bg-rs-ok p-12">
      <p className="mb-4 text-[0.74rem] font-extrabold tracking-[0.16em] text-rs-red uppercase">
        {eyebrow}
      </p>
      <h2 className="font-serif text-[clamp(2.4rem,4.6vw,4.5rem)] leading-none font-semibold tracking-[-0.035em]">
        {title}
      </h2>
      <p className="mt-4">{message}</p>
      <Button href={cta.href} variant={cta.variant ?? "primary"} className="mt-4">
        {cta.label}
      </Button>
    </section>
  );
}
