import {
  THEME_TOKENS,
  type MetricPoint,
  type MetricSeries,
} from "@runvault/ui";
import type {
  MetricComparisonRow,
  MetricStats,
  ParameterDiffRow,
  ParameterValue,
  RunDetail,
  TagDiffRow,
} from "./types";

/**
 * Compute exact summary statistics over the full, un-downsampled metric history.
 */
export function computeMetricStats(
  points: readonly MetricPoint[]
): MetricStats | null {
  if (points.length === 0) return null;

  const first = points[0];
  if (!first) return null;

  let min = first.value;
  let max = first.value;
  let sum = 0;
  let latestPoint = first;

  for (const pt of points) {
    if (pt.value < min) min = pt.value;
    if (pt.value > max) max = pt.value;
    sum += pt.value;
    if (
      pt.step > latestPoint.step ||
      (pt.step === latestPoint.step && pt.timestamp >= latestPoint.timestamp)
    ) {
      latestPoint = pt;
    }
  }

  return {
    count: points.length,
    latest: latestPoint.value,
    latestStep: latestPoint.step,
    min,
    max,
    mean: sum / points.length,
  };
}

export function formatParameterValue(value: ParameterValue): string {
  if (value === null) return "null";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

export function formatIsoDateTime(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

export function formatIsoDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().slice(0, 10);
}

export function formatMetricNumber(value: number): string {
  if (Math.abs(value) >= 1000) return value.toFixed(1);
  if (Math.abs(value) >= 10) return value.toFixed(2);
  if (Math.abs(value) < 0.001 && value !== 0) return value.toExponential(2);
  return value.toFixed(4);
}

export function getRunDisplayName(run: RunDetail): string {
  return run.name ?? run.id;
}

export function getRunLatestStep(run: RunDetail): number | null {
  let maxStep: number | null = null;
  for (const history of Object.values(run.metrics)) {
    for (const pt of history) {
      if (maxStep === null || pt.step > maxStep) {
        maxStep = pt.step;
      }
    }
  }
  return maxStep;
}

export function buildParameterComparison(
  runs: readonly RunDetail[]
): readonly ParameterDiffRow[] {
  const paramNames = new Set<string>();
  for (const run of runs) {
    for (const key of Object.keys(run.params)) {
      paramNames.add(key);
    }
  }

  return Array.from(paramNames)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => {
      const valuesByRunId: Record<string, ParameterValue | undefined> = {};
      const serialized = new Set<string>();
      let hasMissing = false;

      for (const run of runs) {
        if (Object.prototype.hasOwnProperty.call(run.params, name)) {
          const val = run.params[name];
          valuesByRunId[run.id] = val;
          serialized.add(JSON.stringify(val));
        } else {
          valuesByRunId[run.id] = undefined;
          hasMissing = true;
          serialized.add("__MISSING__");
        }
      }

      return {
        name,
        valuesByRunId,
        hasDifference: serialized.size > 1,
        hasMissing,
      };
    });
}

export function buildTagComparison(
  runs: readonly RunDetail[]
): readonly TagDiffRow[] {
  const tagKeys = new Set<string>();
  for (const run of runs) {
    for (const key of Object.keys(run.tags)) {
      tagKeys.add(key);
    }
  }

  return Array.from(tagKeys)
    .sort((a, b) => a.localeCompare(b))
    .map((key) => {
      const valuesByRunId: Record<string, string | undefined> = {};
      const seen = new Set<string>();
      let hasMissing = false;

      for (const run of runs) {
        if (Object.prototype.hasOwnProperty.call(run.tags, key)) {
          const val = run.tags[key];
          valuesByRunId[run.id] = val;
          seen.add(val ?? "");
        } else {
          valuesByRunId[run.id] = undefined;
          hasMissing = true;
          seen.add("__MISSING__");
        }
      }

      return {
        key,
        valuesByRunId,
        hasDifference: seen.size > 1,
        hasMissing,
      };
    });
}

export function buildMetricComparison(
  runs: readonly RunDetail[]
): readonly MetricComparisonRow[] {
  const metricNames = new Set<string>();
  for (const run of runs) {
    for (const name of Object.keys(run.metrics)) {
      metricNames.add(name);
    }
  }

  return Array.from(metricNames)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => {
      const statsByRunId: Record<string, MetricStats | undefined> = {};
      let hasMissing = false;

      for (const run of runs) {
        const points = run.metrics[name];
        const stats = points ? computeMetricStats(points) : null;
        if (stats) {
          statsByRunId[run.id] = stats;
        } else {
          statsByRunId[run.id] = undefined;
          hasMissing = true;
        }
      }

      return { name, statsByRunId, hasMissing };
    });
}

export function buildComparisonSeries(
  runs: readonly RunDetail[],
  metricName: string
): readonly MetricSeries[] {
  const series: MetricSeries[] = [];
  runs.forEach((run, idx) => {
    const points = run.metrics[metricName];
    if (points && points.length > 0) {
      const color =
        THEME_TOKENS.colors.chart[idx % THEME_TOKENS.colors.chart.length] ??
        "#2563eb";
      series.push({
        id: `${run.id}:${metricName}`,
        label: getRunDisplayName(run),
        color,
        points,
      });
    }
  });
  return series;
}
