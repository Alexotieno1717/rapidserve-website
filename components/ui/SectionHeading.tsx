import { Eyebrow } from "./Eyebrow";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  eyebrowLight?: boolean;
  title: React.ReactNode;
  description?: React.ReactNode;
  light?: boolean;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  eyebrowLight,
  title,
  description,
  light,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("mb-12 max-w-[58rem]", className)}>
      {eyebrow && <Eyebrow light={eyebrowLight}>{eyebrow}</Eyebrow>}
      <h2 className="font-serif text-[clamp(2.4rem,4.6vw,4.5rem)] leading-none font-semibold tracking-[-0.035em]">
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 max-w-[46rem] text-[1.08rem]",
            light ? "text-[#cbd8d3]" : "text-rs-soft",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
