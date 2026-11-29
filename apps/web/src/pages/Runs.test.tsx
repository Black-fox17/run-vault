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

describe("Runs directory and Run Detail inspection", () => {
  it("filters runs by status and experiment on /runs and opens Run Detail", async () => {
    const user = userEvent.setup();
    renderAt("/runs");

    await waitFor(() => {
      expect(screen.getByText("resnet50-cosine-lr3e4")).toBeInTheDocument();
    });

    await user.selectOptions(
      screen.getByLabelText("Filter runs by status"),
      "failed"
    );
    expect(screen.getByText("qlora-r32-lr5e4-oom")).toBeInTheDocument();
    expect(screen.queryByText("resnet50-cosine-lr3e4")).not.toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "qlora-r32-lr5e4-oom" }));
    await waitFor(() => {
      expect(screen.getByText("Failure Diagnostics")).toBeInTheDocument();
    });
    expect(
      screen.getAllByText(/torch\.cuda\.OutOfMemoryError/).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Traceback \(most recent call last\)/)).toBeInTheDocument();
  });

  it("renders parameters, tags, active demo notice, breadcrumbs, and interactive metrics on an active run", async () => {
    const user = userEvent.setup();
    renderAt("/runs/run-9f4a21");

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "resnet50-cosine-lr3e4" })
      ).toBeInTheDocument();
    });

    // Breadcrumbs link to parent experiment
    expect(
      screen.getByRole("navigation", { name: "Breadcrumb" })
    ).toBeInTheDocument();

    // Active run demo notice
    expect(
      screen.getByText(/Active run \(static demo snapshot\)/i)
    ).toBeInTheDocument();

    // Parameters and tags
    expect(screen.getByText("adamw")).toBeInTheDocument();
    expect(screen.getByText("a100-40gb")).toBeInTheDocument();

    // Metric toggle button
    const valAccBtn = screen.getByRole("button", { name: "val_acc" });
    expect(valAccBtn).toHaveAttribute("aria-pressed", "false");
    await user.click(valAccBtn);
    expect(valAccBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("handles failed runs without a traceback gracefully", async () => {
    renderAt("/runs/run-5c8b14");

    await waitFor(() => {
      expect(screen.getByText("Failure Diagnostics")).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Gradient norm diverged to NaN/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText("No stack traceback recorded for this run.")
    ).toBeInTheDocument();
  });

  it("renders a meaningful not-found state for an invalid runId", async () => {
    renderAt("/runs/run-unknown-999");

    await waitFor(() => {
      expect(screen.getByText("Run not found")).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /Back to Runs/i })).toHaveAttribute(
      "href",
      "/runs"
    );
  });
});
