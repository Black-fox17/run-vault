import type { MetricPoint } from "../tokens/theme";

/**
 * Largest-Triangle-Three-Buckets (LTTB) downsampling for time/step series.
 * Preserves first and last points plus visually salient peaks and valleys
 * so large training histories (10k-100k+ steps) render without DOM thrashing.
 */
export function downsampleMetricPoints(
  points: readonly MetricPoint[],
  threshold: number
): readonly MetricPoint[] {
  if (threshold < 3 || points.length <= threshold) {
    return points;
  }

  const sampled: MetricPoint[] = [];
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  if (!firstPoint || !lastPoint) {
    return points;
  }

  sampled.push(firstPoint);

  const bucketSize = (points.length - 2) / (threshold - 2);
  let prevIndex = 0;

  for (let i = 0; i < threshold - 2; i += 1) {
    const avgRangeStart = Math.floor((i + 1) * bucketSize) + 1;
    const avgRangeEnd = Math.min(
      Math.floor((i + 2) * bucketSize) + 1,
      points.length
    );

    let avgStep = 0;
    let avgValue = 0;
    const avgCount = Math.max(1, avgRangeEnd - avgRangeStart);

    for (let j = avgRangeStart; j < avgRangeEnd; j += 1) {
      const pt = points[j];
      if (pt) {
        avgStep += pt.step;
        avgValue += pt.value;
      }
    }
    avgStep /= avgCount;
    avgValue /= avgCount;

    const rangeStart = Math.floor(i * bucketSize) + 1;
    const rangeEnd = Math.min(
      Math.floor((i + 1) * bucketSize) + 1,
      points.length - 1
    );

    const prevPoint = points[prevIndex];
    if (!prevPoint) {
      continue;
    }

    let maxArea = -1;
    let selectedPoint: MetricPoint | undefined;
    let selectedIndex = rangeStart;

    for (let j = rangeStart; j < rangeEnd; j += 1) {
      const candidate = points[j];
      if (!candidate) {
        continue;
      }
      const area =
        Math.abs(
          (prevPoint.step - avgStep) * (candidate.value - prevPoint.value) -
            (prevPoint.step - candidate.step) * (avgValue - prevPoint.value)
        ) * 0.5;

      if (area > maxArea) {
        maxArea = area;
        selectedPoint = candidate;
        selectedIndex = j;
      }
    }

    if (selectedPoint) {
      sampled.push(selectedPoint);
      prevIndex = selectedIndex;
    }
  }

  sampled.push(lastPoint);
  return sampled;
}

/**
 * Compute human-readable axis ticks for a numeric domain.
 */
export function computeNiceTicks(
  min: number,
  max: number,
  tickCount = 5
): readonly number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return [0];
  }
  if (min === max) {
    const pad = min === 0 ? 1 : Math.abs(min) * 0.1;
    return [min - pad, min, min + pad];
  }

  const range = max - min;
  const roughStep = range / Math.max(1, tickCount - 1);
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;

  let niceStep: number;
  if (residual <= 1.5) {
    niceStep = magnitude;
  } else if (residual <= 3) {
    niceStep = 2 * magnitude;
  } else if (residual <= 7) {
    niceStep = 5 * magnitude;
  } else {
    niceStep = 10 * magnitude;
  }

  const niceMin = Math.floor(min / niceStep) * niceStep;
  const niceMax = Math.ceil(max / niceStep) * niceStep;
  const ticks: number[] = [];

  for (let v = niceMin; v <= niceMax + niceStep * 0.5; v += niceStep) {
    ticks.push(Number(v.toPrecision(10)));
  }

  return ticks;
}
