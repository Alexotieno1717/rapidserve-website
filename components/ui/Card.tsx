import { cn } from "@/lib/utils";

type CardProps = React.HTMLAttributes<HTMLElement> & {
  as?: "article" | "div";
  className?: string;
  children: React.ReactNode;
};

export function Card({ as: Component = "article", className, children, ...rest }: CardProps) {
  return (
    <Component
      className={cn(
        "border border-rs-line bg-rs-cream p-8 transition-[background-color,border-color,transform,box-shadow] duration-200",
        "hover:z-1 hover:-translate-y-1 hover:border-rs-sage hover:bg-[#f4f8f6] hover:shadow-[0_16px_36px_#102d321f]",
        "focus-within:z-1 focus-within:-translate-y-1 focus-within:border-rs-sage focus-within:bg-[#f4f8f6] focus-within:shadow-[0_16px_36px_#102d321f]",
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
