import Link from "next/link";
import { cn } from "@/lib/utils";

const base =
  "inline-flex min-h-[3.1rem] cursor-pointer items-center justify-center border px-[1.22rem] py-[0.78rem] font-sans text-base font-bold no-underline transition-[color,background-color,border-color,transform,box-shadow] duration-200";

const variants = {
  primary:
    "border-rs-red bg-rs-red text-white hover:-translate-y-0.5 hover:border-rs-ink hover:bg-rs-ink hover:shadow-[0_10px_24px_#102d3229]",
  secondary: "border-rs-ink bg-transparent text-rs-ink hover:bg-rs-ink hover:text-white",
  light: "border-white bg-transparent text-white hover:bg-rs-sage hover:text-rs-ink",
} as const;

export type ButtonVariant = keyof typeof variants;

type CommonProps = {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
};

type ButtonProps = CommonProps &
  (
    | ({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "href">)
    | ({ href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">)
  );

export function Button({ variant = "primary", fullWidth, className, children, ...rest }: ButtonProps) {
  const classes = cn(base, variants[variant], fullWidth && "w-full", className);

  if (rest.href) {
    const { href, ...anchorRest } = rest as { href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <Link href={href} className={classes} {...anchorRest}>
        {children}
      </Link>
    );
  }

  const buttonRest = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={buttonRest.type ?? "button"} className={classes} {...buttonRest}>
      {children}
    </button>
  );
}
