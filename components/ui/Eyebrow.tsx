import { cn } from "@/lib/utils";

type EyebrowProps = {
  light?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Eyebrow({ light, className, children }: EyebrowProps) {
  return (
    <p
      className={cn(
        "mb-4 text-[0.74rem] font-extrabold tracking-[0.16em] uppercase",
        light ? "text-rs-sage" : "text-rs-red",
        className,
      )}
    >
      {children}
    </p>
  );
}
