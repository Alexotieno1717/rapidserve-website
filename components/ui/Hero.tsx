import { Eyebrow } from "./Eyebrow";
import { cn } from "@/lib/utils";

type HeroProps = {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
};

export function Hero({ eyebrow, title, description, children, className }: HeroProps) {
  return (
    <section
      className={cn(
        "bg-rs-ink px-[clamp(1.2rem,7vw,7rem)] py-[clamp(4rem,9vw,7rem)] text-white",
        className,
      )}
    >
      {eyebrow && <Eyebrow light>{eyebrow}</Eyebrow>}
      <h1 className="max-w-[14ch] font-serif text-[clamp(3.2rem,6vw,6rem)] leading-none font-semibold tracking-[-0.035em] max-[560px]:text-[clamp(2.7rem,13vw,4rem)]">
        {title}
      </h1>
      {description && (
        <p className="mt-4 max-w-[50rem] text-[1.15rem] text-[#cbd8d3]">{description}</p>
      )}
      {children}
    </section>
  );
}
