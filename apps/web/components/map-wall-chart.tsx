"use client";

import { GrowthRecord } from "@/lib/types";
import { format } from "date-fns";

interface MapWallChartProps {
  records: GrowthRecord[];
}

export function MapWallChart({ records }: MapWallChartProps) {
  const chartData = [...records].reverse();

  if (chartData.length < 2) return null;

  const heights = chartData.map((r) => r.height);
  const weights = chartData.map((r) => r.weight);
  const minH = Math.min(...heights) - 5;
  const maxH = Math.max(...heights) + 5;
  const minW = Math.min(...weights) - 2;
  const maxW = Math.max(...weights) + 2;

  const width = 280;
  const height = 160;
  const padL = 24;
  const padR = 24;
  const padT = 8;
  const padB = 22;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (i: number) => padL + (i / (chartData.length - 1)) * plotW;
  const toYH = (v: number) => padT + plotH - ((v - minH) / (maxH - minH)) * plotH;
  const toYW = (v: number) => padT + plotH - ((v - minW) / (maxW - minW)) * plotH;

  // Generate pixelated line paths (step-style for that Minecraft map look)
  const makePixelPath = (points: { x: number; y: number }[]) => {
    if (points.length < 2) return "";
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const midX = (points[i - 1].x + points[i].x) / 2;
      d += ` L ${midX} ${points[i - 1].y} L ${midX} ${points[i].y}`;
    }
    d += ` L ${points[points.length - 1].x} ${points[points.length - 1].y}`;
    return d;
  };

  const heightPoints = chartData.map((r, i) => ({ x: toX(i), y: toYH(r.height) }));
  const weightPoints = chartData.map((r, i) => ({ x: toX(i), y: toYW(r.weight) }));

  return (
    <div
      className="relative overflow-hidden border-4 border-[oklch(0.3_0.06_55)]"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Map background - parchment texture */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(135deg, oklch(0.82 0.05 80) 0%, oklch(0.78 0.06 75) 50%, oklch(0.8 0.05 80) 100%)
          `,
        }}
      />

      {/* Map grid lines (like Minecraft map pixels) */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.4 0.05 55) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.4 0.05 55) 1px, transparent 1px)
          `,
          backgroundSize: "16px 16px",
        }}
      />

      {/* Map pin tacks */}
      <div className="absolute left-2 top-2 h-3 w-3 rounded-full bg-[oklch(0.55_0.22_25)] border-2 border-[oklch(0.4_0.15_25)] z-10" />
      <div className="absolute right-2 top-2 h-3 w-3 rounded-full bg-[oklch(0.55_0.22_25)] border-2 border-[oklch(0.4_0.15_25)] z-10" />

      {/* Title banner */}
      <div className="relative flex items-center justify-center py-2">
        <div
          className="border-2 border-[oklch(0.35_0.06_55)] bg-[oklch(0.45_0.08_55)] px-4 py-1"
          style={{
            boxShadow: "inset -2px -2px 0 oklch(0.35 0.06 55), inset 2px 2px 0 oklch(0.55 0.08 55)",
          }}
        >
          <span className="text-sm font-bold text-[oklch(0.98_0_0)] uppercase tracking-wider">
            Explorer&apos;s Map
          </span>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative px-2 pb-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          style={{ shapeRendering: "crispEdges" }}
        >
          {/* Height line - diamond blue */}
          <path
            d={makePixelPath(heightPoints)}
            fill="none"
            stroke="oklch(0.5 0.15 200)"
            strokeWidth={3}
          />
          {/* Height dots */}
          {heightPoints.map((p, i) => (
            <rect
              key={`h${i}`}
              x={p.x - 3}
              y={p.y - 3}
              width={6}
              height={6}
              fill="oklch(0.7 0.15 200)"
              stroke="oklch(0.4 0.1 200)"
              strokeWidth={1}
            />
          ))}

          {/* Weight line - emerald green */}
          <path
            d={makePixelPath(weightPoints)}
            fill="none"
            stroke="oklch(0.4 0.14 140)"
            strokeWidth={3}
          />
          {/* Weight dots */}
          {weightPoints.map((p, i) => (
            <rect
              key={`w${i}`}
              x={p.x - 3}
              y={p.y - 3}
              width={6}
              height={6}
              fill="oklch(0.55 0.18 140)"
              stroke="oklch(0.35 0.12 140)"
              strokeWidth={1}
            />
          ))}

          {/* Date labels */}
          {chartData.map((r, i) => (
            <text
              key={i}
              x={toX(i)}
              y={height - 4}
              textAnchor="middle"
              className="fill-[oklch(0.35_0.06_55)]"
              style={{ fontSize: 10, fontFamily: "VT323, monospace" }}
            >
              {format(new Date(r.date), "MMM yy")}
            </text>
          ))}
        </svg>
      </div>

      {/* Legend */}
      <div className="relative flex justify-center gap-4 pb-3">
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 bg-[oklch(0.7_0.15_200)] border border-[oklch(0.4_0.1_200)]" />
          <span className="text-xs font-bold text-[oklch(0.35_0.06_55)] uppercase">Height</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 bg-[oklch(0.55_0.18_140)] border border-[oklch(0.35_0.12_140)]" />
          <span className="text-xs font-bold text-[oklch(0.35_0.06_55)] uppercase">Weight</span>
        </div>
      </div>

      {/* Paper edge shadow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 20px oklch(0.5 0.05 75 / 0.2)",
        }}
      />
    </div>
  );
}
