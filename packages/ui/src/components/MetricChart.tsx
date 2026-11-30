import { Activity } from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { cn } from "../lib/cn";
import { computeNiceTicks, downsampleMetricPoints } from "../lib/downsample";
import {
  THEME_TOKENS,
  type MetricPoint,
  type MetricSeries,
} from "../tokens/theme";
import { EmptyState } from "./EmptyState";
import { LoadingState } from "./LoadingState";

export interface MetricChartProps {
  series: readonly MetricSeries[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  height?: number;
  maxPointsPerSeries?: number;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  formatValue?: (value: number) => string;
  formatStep?: (step: number) => string;
  ariaLabel?: string;
  className?: string;
}

type HoverState =
  | { readonly mode: "idle" }
  | { readonly mode: "hovering"; readonly step: number; readonly svgX: number };

const PADDING = { top: 14, right: 16, bottom: 38, left: 54 } as const;
const DEFAULT_WIDTH = 640;

function defaultFormatAxisValue(value: number): string {
  if (Math.abs(value) >= 1000) return value.toFixed(0);
  if (Math.abs(value) >= 10) return value.toFixed(1);
  return value.toFixed(2);
}

function defaultFormatValue(value: number): string {
  if (Math.abs(value) >= 1000) return value.toFixed(0);
  if (Math.abs(value) >= 10) return value.toFixed(2);
  return value.toFixed(4);
}

function defaultFormatStep(step: number): string {
  if (step >= 1000) {
    return `${(step / 1000).toFixed(step % 1000 === 0 ? 0 : 1)}k`;
  }
  return String(step);
}

function findNearestPointInRange(
  points: readonly MetricPoint[],
  targetStep: number
): MetricPoint | undefined {
  if (points.length === 0) return undefined;
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return undefined;
  if (targetStep < first.step || targetStep > last.step) {
    return undefined;
  }

  let lo = 0;
  let hi = points.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const pt = points[mid];
    if (pt && pt.step < targetStep) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const curr = points[lo];
  const prev = lo > 0 ? points[lo - 1] : undefined;
  if (!curr) return prev;
  if (!prev) return curr;
  return Math.abs(curr.step - targetStep) < Math.abs(prev.step - targetStep)
    ? curr
    : prev;
}

export function MetricChart({
  series,
  xAxisLabel = "Step",
  yAxisLabel = "Value",
  height = 240,
  maxPointsPerSeries = 300,
  loading = false,
  emptyTitle = "No metric data available",
  emptyDescription = "Log scalar metrics with run.log_metrics() to visualize training curves here.",
  formatValue = defaultFormatValue,
  formatStep = defaultFormatStep,
  ariaLabel = "Training metrics line chart",
  className,
}: MetricChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [hover, setHover] = useState<HoverState>({ mode: "idle" });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.contentRect.width > 0) {
        setWidth(Math.round(entry.contentRect.width));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const preparedSeries = useMemo(() => {
    return series.map((item, idx) => {
      const fallbackColor =
        THEME_TOKENS.colors.chart[idx % THEME_TOKENS.colors.chart.length] ??
        "#2563eb";
      const sorted = [...item.points].sort(
        (a, b) => a.step - b.step || a.timestamp - b.timestamp
      );
      const downsampled = downsampleMetricPoints(sorted, maxPointsPerSeries);
      return {
        ...item,
        color: item.color ?? fallbackColor,
        points: downsampled,
        originalCount: item.points.length,
      };
    });
  }, [series, maxPointsPerSeries]);

  const visibleSeries = useMemo(
    () => preparedSeries.filter((s) => !hiddenIds.has(s.id) && s.points.length > 0),
    [preparedSeries, hiddenIds]
  );

  const hasAnyPoints = preparedSeries.some((s) => s.points.length > 0);

  const domain = useMemo(() => {
    let minStep = Number.POSITIVE_INFINITY;
    let maxStep = Number.NEGATIVE_INFINITY;
    let minVal = Number.POSITIVE_INFINITY;
    let maxVal = Number.NEGATIVE_INFINITY;

    for (const s of visibleSeries) {
      for (const pt of s.points) {
        if (pt.step < minStep) minStep = pt.step;
        if (pt.step > maxStep) maxStep = pt.step;
        if (pt.value < minVal) minVal = pt.value;
        if (pt.value > maxVal) maxVal = pt.value;
      }
    }

    if (!Number.isFinite(minStep)) {
      return { minStep: 0, maxStep: 1, minVal: 0, maxVal: 1, yTicks: [0, 1], xTicks: [0, 1] };
    }

    const yTicks = computeNiceTicks(minVal, maxVal, 5);
    const yMin = yTicks[0] ?? minVal;
    const yMax = yTicks[yTicks.length - 1] ?? maxVal;
    const xTicks = computeNiceTicks(minStep, maxStep, 6);

    return {
      minStep,
      maxStep: maxStep === minStep ? minStep + 1 : maxStep,
      minVal: yMin,
      maxVal: yMax === yMin ? yMin + 1 : yMax,
      yTicks,
      xTicks,
    };
  }, [visibleSeries]);

  if (loading) {
    return <LoadingState label="Rendering metric history…" compact className={className} />;
  }

  if (!hasAnyPoints) {
    return (
      <EmptyState
        icon={<Activity className="h-4 w-4" />}
        title={emptyTitle}
        description={emptyDescription}
        compact
        className={className}
      />
    );
  }

  const plotWidth = Math.max(120, width - PADDING.left - PADDING.right);
  const plotHeight = Math.max(80, height - PADDING.top - PADDING.bottom);

  const scaleX = (step: number): number =>
    PADDING.left +
    ((step - domain.minStep) / (domain.maxStep - domain.minStep)) * plotWidth;

  const scaleY = (val: number): number =>
    PADDING.top +
    plotHeight -
    ((val - domain.minVal) / (domain.maxVal - domain.minVal)) * plotHeight;

  const handleMouseMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = event.clientX - rect.left;
    const clampedX = Math.max(
      PADDING.left,
      Math.min(PADDING.left + plotWidth, relX)
    );
    const ratio = (clampedX - PADDING.left) / plotWidth;
    const targetStep = domain.minStep + ratio * (domain.maxStep - domain.minStep);
    setHover({ mode: "hovering", step: Math.round(targetStep), svgX: clampedX });
  };

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const hoverReadouts =
    hover.mode === "hovering"
      ? visibleSeries
          .map((s) => ({
            id: s.id,
            label: s.label,
            color: s.color,
            unit: s.unit,
            point: findNearestPointInRange(s.points, hover.step),
          }))
          .filter(
            (item): item is typeof item & { point: MetricPoint } =>
              item.point !== undefined
          )
      : [];

  return (
    <div ref={containerRef} className={cn("min-w-0 w-full select-none", className)}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Metric series legend">
          {preparedSeries.map((s) => {
            const isHidden = hiddenIds.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={!isHidden}
                onClick={() => toggleSeries(s.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring",
                  isHidden
                    ? "border-rv-border bg-transparent text-rv-fg-muted opacity-55"
                    : "border-rv-border bg-rv-surface-subtle text-rv-fg"
                )}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                  aria-hidden="true"
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
        {preparedSeries.some((s) => s.originalCount > maxPointsPerSeries) && (
          <span className="font-mono text-[10px] text-rv-fg-muted">
            LTTB downsampled ({maxPointsPerSeries} pts/series)
          </span>
        )}
      </div>

      <div className="relative w-full">
        <svg
          width="100%"
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={ariaLabel}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHover({ mode: "idle" })}
          className="block overflow-hidden"
        >
          {/* Horizontal gridlines and Y ticks */}
          {domain.yTicks.map((tick) => {
            const y = scaleY(tick);
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={PADDING.left}
                  x2={PADDING.left + plotWidth}
                  y1={y}
                  y2={y}
                  stroke="var(--rv-chart-grid)"
                  strokeDasharray="2 3"
                  strokeWidth={1}
                />
                <text
                  x={PADDING.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="var(--rv-chart-axis)"
                  fontSize={10}
                  fontFamily="var(--rv-font-mono)"
                >
                  {formatValue === defaultFormatValue
                    ? defaultFormatAxisValue(tick)
                    : formatValue(tick)}
                </text>
              </g>
            );
          })}

          {/* X ticks */}
          {domain.xTicks
            .filter((tick) => tick >= domain.minStep && tick <= domain.maxStep)
            .map((tick) => {
              const x = scaleX(tick);
              return (
                <text
                  key={`x-${tick}`}
                  x={x}
                  y={PADDING.top + plotHeight + 16}
                  textAnchor="middle"
                  fill="var(--rv-chart-axis)"
                  fontSize={10}
                  fontFamily="var(--rv-font-mono)"
                >
                  {formatStep(tick)}
                </text>
              );
            })}

          {/* Axis labels */}
          <text
            x={PADDING.left + plotWidth / 2}
            y={height - 4}
            textAnchor="middle"
            fill="var(--rv-chart-axis)"
            fontSize={11}
          >
            {xAxisLabel}
          </text>
          <text
            x={14}
            y={PADDING.top + plotHeight / 2}
            textAnchor="middle"
            fill="var(--rv-chart-axis)"
            fontSize={11}
            transform={`rotate(-90 14 ${PADDING.top + plotHeight / 2})`}
          >
            {yAxisLabel}
          </text>

          {/* Series paths */}
          {visibleSeries.map((s) => {
            const pathD = s.points
              .map(
                (pt, idx) =>
                  `${idx === 0 ? "M" : "L"}${scaleX(pt.step).toFixed(2)},${scaleY(pt.value).toFixed(2)}`
              )
              .join(" ");
            return (
              <path
                key={s.id}
                d={pathD}
                fill="none"
                stroke={s.color}
                strokeWidth={1.75}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            );
          })}

          {/* Interactive hover crosshair & active points */}
          {hover.mode === "hovering" && (
            <g>
              <line
                x1={hover.svgX}
                x2={hover.svgX}
                y1={PADDING.top}
                y2={PADDING.top + plotHeight}
                stroke="var(--rv-border-strong)"
                strokeWidth={1}
              />
              {hoverReadouts.map((item) => (
                <circle
                  key={`dot-${item.id}`}
                  cx={scaleX(item.point.step)}
                  cy={scaleY(item.point.value)}
                  r={3.5}
                  fill={item.color}
                  stroke="var(--rv-surface)"
                  strokeWidth={1.5}
                />
              ))}
            </g>
          )}
        </svg>

        {/* Floating hover tooltip */}
        {hover.mode === "hovering" && hoverReadouts.length > 0 && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 z-20 min-w-40 rounded-md border border-rv-border bg-rv-surface/95 px-2.5 py-2 text-xs shadow-[var(--rv-shadow-md)]"
            style={{
              left:
                hover.svgX > width * 0.62
                  ? Math.max(8, hover.svgX - 180)
                  : Math.min(width - 176, hover.svgX + 12),
            }}
          >
            <div className="mb-1 border-b border-rv-border pb-1 font-mono text-[11px] font-medium rv-tabular text-rv-fg-muted">
              {xAxisLabel} ~{hover.step.toLocaleString()}
            </div>
            <div className="space-y-1">
              {hoverReadouts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="flex items-center gap-1.5 text-rv-fg-secondary">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="font-mono font-medium rv-tabular text-rv-fg">
                    {formatValue(item.point.value)}
                    {item.unit ? ` ${item.unit}` : ""}
                    <span className="ml-1 text-[10px] font-normal text-rv-fg-muted">
                      @{item.point.step.toLocaleString()}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
