import { cn } from "@/lib/utils";

type FormStatusProps = {
  id?: string;
  message: string;
  error?: boolean;
  className?: string;
};

export function FormStatus({ id, message, error, className }: FormStatusProps) {
  return (
    <p
      id={id}
      role="status"
      className={cn(
        "mt-4",
        message && error && "border-l-4 border-[#a62929] bg-[#ffecec] p-4",
        className,
      )}
    >
      {message}
    </p>
  );
}
