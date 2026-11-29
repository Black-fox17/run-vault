import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { DEMO_OVERVIEW_SNAPSHOT } from "../data/demoFixture";
import { DemoDashboardDataProvider } from "../data/demoProvider";
import type { OverviewSnapshot } from "../domain/types";
import { OverviewPage } from "./OverviewPage";

const EMPTY_SNAPSHOT: OverviewSnapshot = {
  ...DEMO_OVERVIEW_SNAPSHOT,
  counts: {
    totalExperiments: 0,
    totalRuns: 0,
    activeRuns: 0,
    totalCheckpoints: 0,
    verifiedCheckpoints: 0,
    fallbackRecoveries: 0,
  },
  experiments: [],
  recentRuns: [],
  lossSeries: [],
  accuracySeries: [],
  recentCheckpoints: [],
  recoveryEvents: [],
};

describe("OverviewPage data states and interactions", () => {
  it("renders KPI summaries, metric charts, runs filter, checkpoints, and storage status", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OverviewPage provider={new DemoDashboardDataProvider()} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Total Experiments")).toBeInTheDocument();
    });

    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText("117/118")).toBeInTheDocument();
    expect(screen.getByText("Google Drive (Direct)")).toBeInTheDocument();
    expect(screen.getByText("Local Filesystem")).toBeInTheDocument();
    expect(screen.getByText(/Fallback recovery on/i)).toBeInTheDocument();

    // Filter runs by status
    const filter = screen.getByLabelText("Filter runs by status");
    await user.selectOptions(filter, "failed");
    const runsTable = screen.getAllByRole("table")[0]!;
    expect(within(runsTable).getByText("qlora-r32-lr5e4-oom")).toBeInTheDocument();
    expect(
      within(runsTable).queryByText("resnet50-cosine-lr3e4")
    ).not.toBeInTheDocument();
  });

  it("renders loading state while provider resolves", async () => {
    render(
      <MemoryRouter>
        <OverviewPage provider={new DemoDashboardDataProvider({ delayMs: 60 })} />
      </MemoryRouter>
    );
    expect(screen.getByText("Loading workspace overview…")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Total Experiments")).toBeInTheDocument();
    });
  });

  it("renders empty state when workspace has no experiments or runs", async () => {
    render(
      <MemoryRouter>
        <OverviewPage
          provider={new DemoDashboardDataProvider({ snapshot: EMPTY_SNAPSHOT })}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText("No experiments recorded yet")
      ).toBeInTheDocument();
    });
  });

  it("renders error state with retry action when provider fails", async () => {
    render(
      <MemoryRouter>
        <OverviewPage
          provider={
            new DemoDashboardDataProvider({
              simulateError: "Simulated local store failure",
            })
          }
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Failed to load overview")).toBeInTheDocument();
    });
    expect(
      screen.getByText("Simulated local store failure")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
});
