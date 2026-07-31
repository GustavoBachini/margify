import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: string;
  valueClassName?: string;
  hint?: string;
  trend?: "up" | "down" | "neutral";
  icon: LucideIcon;
};

const TREND_STYLES: Record<NonNullable<StatCardProps["trend"]>, string> = {
  up: "text-success",
  down: "text-error",
  neutral: "text-gray-medium",
};

const TREND_ICONS = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  neutral: Minus,
};

export function StatCard({
  label,
  value,
  valueClassName,
  hint,
  trend = "neutral",
  icon: Icon,
}: StatCardProps) {
  const TrendIcon = TREND_ICONS[trend];

  return (
    <Card className="p-5 hover:border-white/20 hover:bg-[rgba(42,45,61,0.6)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-medium">{label}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[rgba(91,110,255,0.1)] text-primary">
          <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        </div>
      </div>
      <p className={`mt-3 text-2xl font-bold tracking-tight ${valueClassName ?? "text-white"}`}>{value}</p>
      {hint && (
        <p className={`mt-1.5 flex items-center gap-1 text-xs font-semibold ${TREND_STYLES[trend]}`}>
          <TrendIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
          {hint}
        </p>
      )}
    </Card>
  );
}
