import { cn } from "@/lib/utils";

const TONES = {
  success: "border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)] text-success",
  warning: "border-[rgba(245,158,11,0.3)] bg-[rgba(245,158,11,0.1)] text-warning",
  error: "border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.1)] text-error",
  info: "border-[rgba(59,130,246,0.3)] bg-[rgba(59,130,246,0.1)] text-info",
  primary: "border-[rgba(91,110,255,0.3)] bg-[rgba(91,110,255,0.15)] text-primary-light",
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
