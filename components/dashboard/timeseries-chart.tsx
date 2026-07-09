"use client";

import type { Key } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import type { AnomalyTag, MonthPoint } from "@/types/dashboard";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

const chartConfig = {
  inbound: { label: "입국", color: "var(--chart-1)" },
  outbound: { label: "출국", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** 이상 태그별 강조색 — 급증/급감이 서로 다른 색(방향별 독립). null이면 강조 없음 */
export function anomalyColor(tag: AnomalyTag): string | undefined {
  if (tag === "up") return "var(--primary)";
  if (tag === "down") return "var(--destructive)";
  return undefined;
}

function fmtPct(mom: number | null): string {
  if (mom === null) return "—";
  const sign = mom > 0 ? "+" : "";
  return `${sign}${(mom * 100).toFixed(1)}%`;
}

/** 이상 달에만 방향 삼각형(▲급증/▼급감) 마커를 그린다. 색 + 모양 이중 인코딩 */
function anomalyDot(dataKey: "inbound" | "outbound") {
  return function Dot(props: {
    cx?: number;
    cy?: number;
    payload?: MonthPoint;
    key?: Key | null;
  }) {
    const { cx, cy, payload, key } = props;
    const tag =
      dataKey === "inbound" ? payload?.inboundAnomaly : payload?.outboundAnomaly;
    if (!tag || cx == null || cy == null) return <g key={key} />;
    const color = anomalyColor(tag);
    const d =
      tag === "up"
        ? `M ${cx} ${cy - 8} L ${cx - 5} ${cy + 3} L ${cx + 5} ${cy + 3} Z`
        : `M ${cx} ${cy + 8} L ${cx - 5} ${cy - 3} L ${cx + 5} ${cy - 3} Z`;
    return (
      <path
        key={key}
        d={d}
        fill={color}
        stroke="var(--background)"
        strokeWidth={1}
      />
    );
  };
}

function TooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: MonthPoint }>;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  const badge = (tag: AnomalyTag) =>
    tag === "up" ? "▲ 급증" : tag === "down" ? "▼ 급감" : null;
  return (
    <div className="rounded-lg border bg-background px-3 py-2 text-xs shadow-md">
      <div className="mb-1 font-medium">{p.ym}</div>
      <div className="flex flex-col gap-0.5">
        <span>
          입국 {p.inbound.toLocaleString()} · 전월 대비 {fmtPct(p.inboundMoM)}
          {badge(p.inboundAnomaly) && (
            <span className="ml-1 font-medium" style={{ color: anomalyColor(p.inboundAnomaly) }}>
              {badge(p.inboundAnomaly)}
            </span>
          )}
        </span>
        <span>
          출국 {p.outbound.toLocaleString()} · 전월 대비 {fmtPct(p.outboundMoM)}
          {badge(p.outboundAnomaly) && (
            <span className="ml-1 font-medium" style={{ color: anomalyColor(p.outboundAnomaly) }}>
              {badge(p.outboundAnomaly)}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

interface Props {
  points: MonthPoint[];
  className?: string;
  selectedYm?: string | null;
  onMonthClick?: (ym: string) => void;
}

export function TimeseriesChart({
  points,
  className,
  selectedYm,
  onMonthClick,
}: Props) {
  const selectedLabel = selectedYm
    ? points.find((p) => p.ym === selectedYm)?.label
    : undefined;

  function handleClick(state: unknown) {
    // recharts onClick state는 activeIndex/activeLabel을 준다(activePayload 없음)
    const s = state as { activeLabel?: string; activeIndex?: number | string };
    const idx =
      typeof s?.activeIndex === "number"
        ? s.activeIndex
        : points.findIndex((p) => p.label === s?.activeLabel);
    const ym = points[idx]?.ym;
    if (ym) onMonthClick?.(ym);
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* 범례(결정적 DOM) — 계열 구분 + 이상 표기 */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm" style={{ background: "var(--chart-1)" }} />
          입국
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm" style={{ background: "var(--chart-2)" }} />
          출국
        </span>
        <span className="flex items-center gap-1.5">
          <span style={{ color: "var(--primary)" }}>▲ 급증</span>
          <span style={{ color: "var(--destructive)" }}>▼ 급감</span>
          <span>전월 대비 임계 초과</span>
        </span>
      </div>

      <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
        <LineChart
          data={points}
          margin={{ top: 16, right: 12, left: 8, bottom: 0 }}
          onClick={handleClick}
          className={onMonthClick ? "cursor-pointer" : undefined}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          {selectedLabel && (
            <ReferenceLine
              x={selectedLabel}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 3"
            />
          )}
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            // 월 수가 많으면 라벨을 솎아 ~14개만 표시
            interval={Math.max(0, Math.ceil(points.length / 14) - 1)}
            fontSize={10}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={52}
            fontSize={10}
            tickFormatter={(v: number) =>
              v >= 10000 ? `${Math.round(v / 10000)}만` : v.toLocaleString()
            }
          />
          <ChartTooltip content={<TooltipContent />} />
          <Line
            dataKey="inbound"
            type="monotone"
            stroke="var(--chart-1)"
            strokeWidth={2}
            dot={anomalyDot("inbound")}
            activeDot={{ r: 4 }}
          />
          <Line
            dataKey="outbound"
            type="monotone"
            stroke="var(--chart-2)"
            strokeWidth={2}
            dot={anomalyDot("outbound")}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
