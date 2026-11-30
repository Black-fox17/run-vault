import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "../App";
import { DemoDashboardDataProvider } from "../data/demoProvider";

function renderAt(path: string, provider = new DemoDashboardDataProvider()) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App provider={provider} />
    </MemoryRouter>
  );
}

describe("RunComparisonPage", () => {
  it("shows validation empty state when fewer than 2 runs are selected and allows adding runs", async () => {
    const user = userEvent.setup();
    renderAt("/experiments/exp-cifar10-resnet/compare?runs=run-9f4a21");

    await waitFor(() => {
      expect(
        screen.getByText("Select at least 2 runs to compare")
      ).toBeInTheDocument();
    });

    await user.selectOptions(
      screen.getByLabelText("Add run to comparison"),
      "run-6d2e09"
    );

    await waitFor(() => {
      expect(screen.getByText("Parameter Comparison")).toBeInTheDocument();
    });
  });

  it("highlights parameter differences, filters differences only, and handles missing metrics without implying zero", async () => {
    const user = userEvent.setup();
    renderAt(
      "/experiments/exp-cifar10-resnet/compare?runs=run-9f4a21,run-5c8b14"
    );

    await waitFor(() => {
      expect(screen.getByText("Parameter Comparison")).toBeInTheDocument();
    });

    // Identical parameter "architecture" is visible initially
    expect(screen.getByText("architecture")).toBeInTheDocument();

    // Toggle "Differences only" hides identical params
    await user.click(screen.getByLabelText("Differences only"));
    expect(screen.queryByText("architecture")).not.toBeInTheDocument();
    expect(
      screen.getAllByText("learning_rate").length
    ).toBeGreaterThanOrEqual(1);

    // Switching metric chart to val_acc shows missing-run notice (run-5c8b14 has no val_acc)
    await user.selectOptions(
      screen.getByLabelText("Select comparison metric"),
      "val_acc"
    );
    expect(screen.getByText(/Not logged on:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/missing histories are omitted, never treated as zero/i)
    ).toBeInTheDocument();

    // Removing one run drops below 2 and shows empty state
    await user.click(
      screen.getByRole("button", {
        name: "Remove resnet50-lr1e3-nobn from comparison",
      })
    );
    expect(
      screen.getByText("Select at least 2 runs to compare")
    ).toBeInTheDocument();
  });

  it("rejects invalid and cross-experiment run IDs in URL and enforces the 4-run comparison limit", async () => {
    renderAt(
      "/experiments/exp-cifar10-resnet/compare?runs=run-9f4a21,run-6d2e09,run-5c8b14,run-3b7e50,run-7c1b84"
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Limit of 4 runs reached/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/Selection capped at 4 runs/i)).toBeInTheDocument();
    expect(screen.getByText("4/4 selected")).toBeInTheDocument();
  });

  it("surfaces a clear notice when comparison URL contains unknown or foreign-experiment run IDs", async () => {
    renderAt(
      "/experiments/exp-cifar10-resnet/compare?runs=run-9f4a21,run-6d2e09,run-7c1b84,run-fake"
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Ignored unavailable run IDs:/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/run-7c1b84, run-fake/)).toBeInTheDocument();
  });
});
