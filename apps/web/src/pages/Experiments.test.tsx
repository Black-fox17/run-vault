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

describe("Experiments directory and Experiment Detail pages", () => {
  it("searches, sorts, and navigates from Experiments directory to Experiment Detail", async () => {
    const user = userEvent.setup();
    renderAt("/experiments");

    await waitFor(() => {
      expect(screen.getByText("cifar10-resnet50")).toBeInTheDocument();
    });

    // Search by description
    const search = screen.getByLabelText("Search experiments");
    await user.type(search, "QLoRA");
    expect(screen.getByText("llama3-8b-qlora-ft")).toBeInTheDocument();
    expect(screen.queryByText("cifar10-resnet50")).not.toBeInTheDocument();

    // Empty search state + clear
    await user.clear(search);
    await user.type(search, "nonexistent-xyz");
    expect(screen.getByText("No matching experiments")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("cifar10-resnet50")).toBeInTheDocument();

    // Sort by name
    const sortSelect = screen.getByLabelText("Sort experiments");
    await user.selectOptions(sortSelect, "name");
    expect(sortSelect).toHaveValue("name");

    // Navigate to experiment detail
    await user.click(screen.getByRole("link", { name: "cifar10-resnet50" }));
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "cifar10-resnet50" })
      ).toBeInTheDocument();
    });
    expect(screen.getByText("resnet50-cosine-lr3e4")).toBeInTheDocument();
  });

  it("renders a meaningful not-found state for an invalid experimentId", async () => {
    renderAt("/experiments/exp-does-not-exist");

    await waitFor(() => {
      expect(screen.getByText("Experiment not found")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: /Back to Experiments/i })
    ).toHaveAttribute("href", "/experiments");
  });

  it("filters runs and launches Run Comparison from Experiment Detail", async () => {
    const user = userEvent.setup();
    renderAt("/experiments/exp-cifar10-resnet");

    await waitFor(() => {
      expect(screen.getByText("resnet50-cosine-lr3e4")).toBeInTheDocument();
    });

    const compareBtn = screen.getByRole("button", { name: /Compare runs/i });
    expect(compareBtn).toBeDisabled();

    await user.click(
      screen.getByLabelText("Select resnet50-cosine-lr3e4 for comparison")
    );
    await user.click(
      screen.getByLabelText("Select resnet50-wd1e4-aug for comparison")
    );
    expect(compareBtn).toBeEnabled();

    await user.click(compareBtn);
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Compare Runs" })
      ).toBeInTheDocument();
    });
    expect(screen.getByText("Parameter Comparison")).toBeInTheDocument();
  });
});
