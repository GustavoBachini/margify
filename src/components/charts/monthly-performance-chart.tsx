"use client";

import { useMemo, useRef, useState, type MouseEvent } from "react";
import { formatCentsBRL } from "@/lib/money";

type MonthlyPerformanceChartProps = {
  dailyTotalsCents: number[];
};

const WIDTH = 640;
const HEIGHT = 220;
const PAD_LEFT = 8;
const PAD_RIGHT = 8;
const PAD_TOP = 12;
const PAD_BOTTOM = 20;
const GRID_STEPS = [0, 0.25, 0.5, 0.75, 1];

export function MonthlyPerformanceChart({ dailyTotalsCents }: MonthlyPerformanceChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const days = dailyTotalsCents.length;
  const maxValue = Math.max(...dailyTotalsCents, 1);

  const points = useMemo(() => {
    const usableWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
    const usableHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
    return dailyTotalsCents.map((v, i) => ({
      x: PAD_LEFT + (usableWidth * i) / Math.max(days - 1, 1),
      y: PAD_TOP + usableHeight - (usableHeight * v) / maxValue,
      v,
      day: i + 1,
    }));
  }, [dailyTotalsCents, days, maxValue]);

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const last = points[points.length - 1];
  const areaPath = last
    ? `${linePath} L${last.x},${HEIGHT - PAD_BOTTOM} L${PAD_LEFT},${HEIGHT - PAD_BOTTOM} Z`
    : "";

  function handleMove(e: MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || points.length === 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let nearestDist = Infinity;
    points.forEach((p, i) => {
      const dist = Math.abs(p.x - relX);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
    });
    setHoverIndex(nearest);
  }

  const hovered = hoverIndex !== null ? points[hoverIndex] : null;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full cursor-crosshair"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id="perf-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D97757" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#D97757" stopOpacity="0" />
          </linearGradient>
        </defs>

        {GRID_STEPS.map((s) => {
          const y = PAD_TOP + (HEIGHT - PAD_TOP - PAD_BOTTOM) * (1 - s);
          return (
            <line
              key={s}
              x1={PAD_LEFT}
              x2={WIDTH - PAD_RIGHT}
              y1={y}
              y2={y}
              stroke="rgba(232,234,239,0.06)"
              strokeWidth={1}
            />
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#perf-area)" stroke="none" />}
        <path d={linePath} fill="none" stroke="#D97757" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {hovered && (
          <>
            <line
              x1={hovered.x}
              x2={hovered.x}
              y1={PAD_TOP}
              y2={HEIGHT - PAD_BOTTOM}
              stroke="rgba(232,234,239,0.15)"
              strokeWidth={1}
            />
            <circle cx={hovered.x} cy={hovered.y} r={4} fill="#D97757" stroke="#141413" strokeWidth={2} />
          </>
        )}

        {points
          .filter((p) => p.day === 1 || p.day % 5 === 0)
          .map((p) => (
            <text key={p.day} x={p.x} y={HEIGHT - 6} fontSize={9} fill="#9CA3AF" textAnchor="middle">
              {p.day}
            </text>
          ))}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute rounded-lg border border-white/10 bg-[#211f1c] px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lg"
          style={{
            left: `${(hovered.x / WIDTH) * 100}%`,
            top: `${(hovered.y / HEIGHT) * 100}%`,
            transform: "translate(-50%, -130%)",
          }}
        >
          <div className="font-semibold text-white">{formatCentsBRL(hovered.v)}</div>
          <div className="text-gray-medium">Dia {hovered.day}</div>
        </div>
      )}
    </div>
  );
}
