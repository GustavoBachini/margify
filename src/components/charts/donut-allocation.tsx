import { formatCentsBRL } from "@/lib/money";

type Segment = {
  label: string;
  valueCents: number;
  color: string;
};

type DonutAllocationProps = {
  segments: [Segment, Segment];
  totalLabel: string;
};

/**
 * Donut de 2 categorias via conic-gradient (sem lib de gráfico). A ordem
 * das categorias é sempre a mesma (definida por quem chama), nunca
 * reordenada por valor — identidade de cor fixa por categoria.
 */
export function DonutAllocation({ segments, totalLabel }: DonutAllocationProps) {
  const total = segments.reduce((sum, s) => sum + s.valueCents, 0);
  const [a] = segments;
  const aPercent = total > 0 ? (a.valueCents / total) * 100 : 100;

  const gradient =
    total > 0
      ? `conic-gradient(${a.color} 0% ${aPercent}%, ${segments[1].color} ${aPercent}% 100%)`
      : `conic-gradient(rgba(232,234,239,0.08) 0% 100%)`;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <div className="keep-round relative h-[180px] w-[180px] shrink-0 rounded-full" style={{ background: gradient }}>
        <div className="keep-round absolute inset-[20px] flex flex-col items-center justify-center rounded-full bg-graphite text-center">
          <span className="text-[10px] font-semibold tracking-wide text-gray-medium uppercase">
            {totalLabel}
          </span>
          <span className="text-xl font-bold text-white">{formatCentsBRL(total)}</span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        {segments.map((s) => {
          const percent = total > 0 ? Math.round((s.valueCents / total) * 100) : 0;
          return (
            <div key={s.label} className="flex items-center gap-2.5">
              <span className="keep-round h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <div className="flex flex-col">
                <span className="text-[11px] font-semibold tracking-wide text-gray-medium uppercase">
                  {s.label}
                </span>
                <span className="text-sm font-bold text-white">
                  {percent}%{" "}
                  <span className="font-normal text-gray-medium">{formatCentsBRL(s.valueCents)}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
