import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldProps = {
  label: string;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, hint, className, id, ...props }: FieldProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label htmlFor={inputId} className="flex flex-col gap-2">
      <span className="text-xs font-medium tracking-wide text-white uppercase">{label}</span>
      <input
        id={inputId}
        className={cn(
          "rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-200 focus:border-primary/70 focus:bg-white/[0.07] focus:shadow-[0_0_0_3px_rgba(217,119,87,0.12)]",
          className
        )}
        {...props}
      />
      {hint && <span className="text-xs text-gray-medium">{hint}</span>}
    </label>
  );
}

type SelectFieldProps = {
  label: string;
  children: React.ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>;

export function SelectField({ label, children, className, id, ...props }: SelectFieldProps) {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label htmlFor={selectId} className="flex flex-col gap-2">
      <span className="text-xs font-medium tracking-wide text-white uppercase">{label}</span>
      <div className="relative">
        <select
          id={selectId}
          className={cn(
            "w-full appearance-none rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 pr-10 text-sm text-white outline-none transition-all duration-200 focus:border-primary/70 focus:shadow-[0_0_0_3px_rgba(217,119,87,0.12)]",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-primary" />
      </div>
    </label>
  );
}
