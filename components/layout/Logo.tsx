import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "header" | "footer";
  className?: string;
};

export function Logo({ variant = "header", className }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "relative flex w-max items-center gap-3 leading-none no-underline",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="block aspect-[2.38] w-[clamp(8rem,27vw,10.5rem)] shrink-0 bg-[url('/rapidserve-logo.png')] bg-contain bg-center bg-no-repeat [clip-path:polygon(0_0,100%_0,100%_59.8%,34%_59.8%,34%_100%,0_100%)]"
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-[63%] left-[35%] leading-none font-extrabold tracking-[0.025em] whitespace-nowrap uppercase",
          "text-[clamp(0.25rem,1vw,0.33rem)]",
          variant === "footer" ? "text-[#f3d17a]" : "text-[#725014]",
        )}
      >
        Process serving · Administrative support
      </span>
      <span className="sr-only">RapidServe</span>
    </Link>
  );
}
