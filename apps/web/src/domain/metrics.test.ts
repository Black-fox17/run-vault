import { describe, expect, it } from "vitest";
import { DEMO_RUN_DETAILS } from "../data/demoRunsFixture";
import {
  buildComparisonSeries,
  buildMetricComparison,
  buildParameterComparison,
  computeMetricStats,
} from "./metrics";

describe("domain metric and comparison helpers", () => {
  it("computes exact stats over full un-downsampled metric histories", () => {
    const points = Array.from({ length: 1000 }, (_, i) => ({
      step: i,
      value: i === 500 ? 0.01 : 1.0 + i * 0.001,
      timestamp: 1000 + i,
    }));

    const stats = computeMetricStats(points);
    expect(stats).not.toBeNull();
    expect(stats?.count).toBe(1000);
    expect(stats?.min).toBe(0.01);
    expect(stats?.latestStep).toBe(999);
    expect(stats?.latest).toBeCloseTo(1.999, 6);
  });

  it("handles empty histories and breaks duplicate-step ties by timestamp like the Python SDK", () => {
    expect(computeMetricStats([])).toBeNull();

    const duplicateStepPoints = [
      { step: 100, value: 0.42, timestamp: 5000 },
      { step: 100, value: 0.85, timestamp: 1000 },
    ];
    const stats = computeMetricStats(duplicateStepPoints);
    expect(stats?.latestStep).toBe(100);
    expect(stats?.latest).toBe(0.42);
    expect(stats?.min).toBe(0.42);
    expect(stats?.max).toBe(0.85);
    expect(stats?.count).toBe(2);
  });

  it("identifies parameter differences and distinguishes missing parameters from zero", () => {
    const runA = DEMO_RUN_DETAILS.find((r) => r.id === "run-9f4a21")!;
    const runB = DEMO_RUN_DETAILS.find((r) => r.id === "run-6d2e09")!;
    const runC = DEMO_RUN_DETAILS.find((r) => r.id === "run-5c8b14")!;

    const rows = buildParameterComparison([runA, runB, runC]);
    const archRow = rows.find((r) => r.name === "architecture");
    const lrRow = rows.find((r) => r.name === "learning_rate");
    const momentumRow = rows.find((r) => r.name === "momentum");
    const wdRow = rows.find((r) => r.name === "weight_decay");

    expect(archRow?.hasDifference).toBe(false);
    expect(lrRow?.hasDifference).toBe(true);
    expect(momentumRow?.hasMissing).toBe(true);
    expect(momentumRow?.valuesByRunId[runA.id]).toBeUndefined();
    expect(momentumRow?.valuesByRunId[runB.id]).toBe(0.9);
    // Explicit 0.0 is preserved and not treated as missing
    expect(wdRow?.valuesByRunId[runC.id]).toBe(0);
  });

  it("omits missing metrics from comparison series rather than implying zero", () => {
    const runWithValAcc = DEMO_RUN_DETAILS.find((r) => r.id === "run-9f4a21")!;
    const runWithoutValAcc = DEMO_RUN_DETAILS.find(
      (r) => r.id === "run-5c8b14"
    )!;

    const metricRows = buildMetricComparison([runWithValAcc, runWithoutValAcc]);
    const valAccRow = metricRows.find((r) => r.name === "val_acc");
    expect(valAccRow?.hasMissing).toBe(true);
    expect(valAccRow?.statsByRunId[runWithoutValAcc.id]).toBeUndefined();

    const series = buildComparisonSeries(
      [runWithValAcc, runWithoutValAcc],
      "val_acc"
    );
    expect(series).toHaveLength(1);
    expect(series[0]?.label).toBe("resnet50-cosine-lr3e4");
  });
});
