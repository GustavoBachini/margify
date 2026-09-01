import { cn } from "@/lib/utils";

const TONES = {
  success: "border-white/15 bg-transparent text-success",
  warning: "border-white/15 bg-transparent text-warning",
  error: "border-white/15 bg-transparent text-error",
  info: "border-white/15 bg-transparent text-info",
  primary: "border-white/15 bg-transparent text-primary-light",
} as const;

export function Badge({
  tone = "primary",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof TONES }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase",
        TONES[tone],
        className
      )}
      {...props}
    />
  );
}
