import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  MetricChart,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  THEME_TOKENS,
  cn,
  type MetricPoint,
  type MetricSeries,
} from "@runvault/ui";
import { Activity } from "lucide-react";
import { useMemo, useState } from "react";
import { computeMetricStats, formatMetricNumber } from "../domain/metrics";

export interface RunDetailMetricsProps {
  metrics: Readonly<Record<string, readonly MetricPoint[]>>;
}

export function RunDetailMetrics({ metrics }: RunDetailMetricsProps) {
  const metricNames = useMemo(
    () => Object.keys(metrics).sort((a, b) => a.localeCompare(b)),
    [metrics]
  );

  const [selectedNames, setSelectedNames] = useState<readonly string[]>(() =>
    metricNames.slice(0, 2)
  );

  const activeSelection = useMemo(() => {
    const valid = selectedNames.filter((name) => metricNames.includes(name));
    return valid.length > 0 ? valid : metricNames.slice(0, 2);
  }, [selectedNames, metricNames]);

  const toggleMetric = (name: string) => {
    setSelectedNames((prev) => {
      const current = prev.filter((n) => metricNames.includes(n));
      if (current.includes(name)) {
        return current.length > 1 ? current.filter((n) => n !== name) : current;
      }
      return [...current, name];
    });
  };

  const chartSeries = useMemo<readonly MetricSeries[]>(() => {
    return activeSelection.map((name) => {
      const colorIdx = metricNames.indexOf(name);
      const color =
        THEME_TOKENS.colors.chart[
          Math.max(0, colorIdx) % THEME_TOKENS.colors.chart.length
        ] ?? "#2563eb";
      return {
        id: name,
        label: name,
        color,
        points: metrics[name] ?? [],
      };
    });
  }, [activeSelection, metricNames, metrics]);

  const summaryRows = useMemo(() => {
    return metricNames.map((name) => ({
      name,
      stats: computeMetricStats(metrics[name] ?? []),
    }));
  }, [metricNames, metrics]);

  if (metricNames.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Metrics</CardTitle>
            <CardDescription>
              Scalar metric histories logged during execution
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <EmptyState
            compact
            icon={<Activity className="h-4 w-4" />}
            title="No metrics logged"
            description="This run has not recorded any scalar metrics via run.log_metrics()."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Metrics</CardTitle>
          <CardDescription>
            Select metrics to plot; summary statistics reflect the complete un-downsampled history
          </CardDescription>
        </div>
        <Badge variant="outline" mono>
          {metricNames.length} series
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div
          role="group"
          aria-label="Select metrics to display"
          className="flex flex-wrap items-center gap-1.5"
        >
          {metricNames.map((name, idx) => {
            const isSelected = activeSelection.includes(name);
            const dotColor =
              THEME_TOKENS.colors.chart[idx % THEME_TOKENS.colors.chart.length] ??
              "#2563eb";
            return (
              <button
                key={name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleMetric(name)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-xs transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring",
                  isSelected
                    ? "border-rv-border-strong bg-rv-surface-subtle font-medium text-rv-fg"
                    : "border-rv-border bg-transparent text-rv-fg-muted hover:text-rv-fg"
                )}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                  aria-hidden="true"
                />
                <span>{name}</span>
              </button>
            );
          })}
        </div>

        <MetricChart
          series={chartSeries}
          xAxisLabel="Step"
          yAxisLabel="Metric Value"
          height={260}
          ariaLabel="Run scalar metrics chart"
        />
      </CardContent>

      <div className="border-t border-rv-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Metric</TableHead>
              <TableHead align="right">Latest</TableHead>
              <TableHead align="right">Latest Step</TableHead>
              <TableHead align="right">Min</TableHead>
              <TableHead align="right">Max</TableHead>
              <TableHead align="right">Mean</TableHead>
              <TableHead align="right">Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {summaryRows.map(({ name, stats }) => (
              <TableRow key={name}>
                <TableCell mono className="font-medium text-rv-fg">
                  {name}
                </TableCell>
                <TableCell mono align="right" className="text-rv-fg">
                  {stats ? formatMetricNumber(stats.latest) : "—"}
                </TableCell>
                <TableCell mono align="right">
                  {stats ? stats.latestStep.toLocaleString() : "—"}
                </TableCell>
                <TableCell mono align="right">
                  {stats ? formatMetricNumber(stats.min) : "—"}
                </TableCell>
                <TableCell mono align="right">
                  {stats ? formatMetricNumber(stats.max) : "—"}
                </TableCell>
                <TableCell mono align="right">
                  {stats ? formatMetricNumber(stats.mean) : "—"}
                </TableCell>
                <TableCell mono align="right" className="text-rv-fg-muted">
                  {stats ? stats.count.toLocaleString() : "0"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
