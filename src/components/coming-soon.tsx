import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

type ComingSoonProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function ComingSoon({ icon: Icon, title, description }: ComingSoonProps) {
  return (
    <Card className="flex flex-col items-center gap-4 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(91,110,255,0.1)] text-primary">
        <Icon className="h-7 w-7" strokeWidth={2} />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="mx-auto rounded-full border border-[rgba(245,158,11,0.3)] bg-[rgba(245,158,11,0.1)] px-3 py-1 text-xs font-semibold tracking-wide text-warning uppercase">
          Em breve
        </span>
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <p className="max-w-sm text-sm text-gray-medium">{description}</p>
      </div>
    </Card>
  );
}
