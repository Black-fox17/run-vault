import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  downsampleMetricPoints,
  MetricChart,
  type MetricPoint,
  type MetricSeries,
} from "../index";

const SAMPLE_SERIES: readonly MetricSeries[] = [
  {
    id: "train_loss",
    label: "train_loss",
    points: [
      { step: 0, value: 1.8, timestamp: 1000 },
      { step: 100, value: 0.9, timestamp: 2000 },
      { step: 200, value: 0.45, timestamp: 3000 },
    ],
  },
  {
    id: "val_loss",
    label: "val_loss",
    points: [
      { step: 0, value: 1.9, timestamp: 1000 },
      { step: 100, value: 1.0, timestamp: 2000 },
      { step: 200, value: 0.52, timestamp: 3000 },
    ],
  },
];

describe("MetricChart & LTTB downsampling", () => {
  it("downsamples large metric histories while preserving first and last points", () => {
    const largePoints: MetricPoint[] = Array.from({ length: 10_000 }, (_, i) => ({
      step: i,
      value: Math.exp(-i / 3000) + Math.sin(i / 50) * 0.05,
      timestamp: 1000 + i * 10,
    }));

    const sampled = downsampleMetricPoints(largePoints, 200);
    expect(sampled.length).toBe(200);
    expect(sampled[0]).toEqual(largePoints[0]);
    expect(sampled[sampled.length - 1]).toEqual(largePoints[largePoints.length - 1]);
  });

  it("renders series paths, axis labels, and allows toggling series via legend", async () => {
    const user = userEvent.setup();
    render(
      <MetricChart
        series={SAMPLE_SERIES}
        xAxisLabel="Step"
        yAxisLabel="Loss"
        ariaLabel="Training loss chart"
      />
    );

    expect(
      screen.getByRole("img", { name: "Training loss chart" })
    ).toBeInTheDocument();
    expect(screen.getByText("Step")).toBeInTheDocument();
    expect(screen.getByText("Loss")).toBeInTheDocument();

    const trainToggle = screen.getByRole("button", { name: "train_loss" });
    expect(trainToggle).toHaveAttribute("aria-pressed", "true");

    await user.click(trainToggle);
    expect(trainToggle).toHaveAttribute("aria-pressed", "false");
  });

  it("shows empty state when no metric points exist and loading state when loading", () => {
    const { rerender } = render(<MetricChart series={[]} />);
    expect(screen.getByText("No metric data available")).toBeInTheDocument();

    rerender(<MetricChart series={SAMPLE_SERIES} loading />);
    expect(screen.getByText("Rendering metric history…")).toBeInTheDocument();
  });

  it("indicates LTTB downsampling when series exceeds maxPointsPerSeries", () => {
    const denseSeries: readonly MetricSeries[] = [
      {
        id: "dense",
        label: "dense_loss",
        points: Array.from({ length: 500 }, (_, i) => ({
          step: i,
          value: 1 / (i + 1),
          timestamp: i,
        })),
      },
    ];

    render(<MetricChart series={denseSeries} maxPointsPerSeries={100} />);
    expect(screen.getByText(/LTTB downsampled/i)).toBeInTheDocument();
  });
});
