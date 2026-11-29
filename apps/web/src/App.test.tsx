import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { DemoDashboardDataProvider } from "./data/demoProvider";

function renderApp(initialPath = "/") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App provider={new DemoDashboardDataProvider()} />
    </MemoryRouter>
  );
}

describe("RunVault Dashboard routing and responsive shell", () => {
  it("renders the Overview page with demo banner and navigates across routes", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await waitFor(() => {
      expect(screen.getByText("Total Experiments")).toBeInTheDocument();
    });
    expect(screen.getByText(/Demo Workspace/i)).toBeInTheDocument();

    // Navigate to Experiments
    await user.click(screen.getAllByRole("link", { name: "Experiments" })[0]!);
    expect(
      screen.getByRole("heading", { name: "Experiments" })
    ).toBeInTheDocument();

    // Navigate to Checkpoints
    await user.click(screen.getAllByRole("link", { name: "Checkpoints" })[0]!);
    expect(
      screen.getByRole("heading", { name: "Checkpoints" })
    ).toBeInTheDocument();
  });

  it("renders NotFoundPage for unknown routes and links back to Overview", async () => {
    renderApp("/non-existent-route");
    expect(screen.getByText("Page not found")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Return to Overview/i })
    ).toHaveAttribute("href", "/");
  });

  it("opens and closes the mobile navigation drawer including Escape key", async () => {
    const user = userEvent.setup();
    renderApp("/");

    const openBtn = screen.getByRole("button", { name: "Open navigation menu" });
    await user.click(openBtn);

    expect(
      screen.getByRole("dialog", { name: "Mobile navigation" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "Mobile navigation" })
    ).not.toBeInTheDocument();
  });

  it("collapses and expands the desktop sidebar", async () => {
    const user = userEvent.setup();
    renderApp("/");

    const collapseBtn = screen.getByRole("button", { name: "Collapse sidebar" });
    await user.click(collapseBtn);
    expect(
      screen.getByRole("button", { name: "Expand sidebar" })
    ).toBeInTheDocument();
  });

  it("catches rendering exceptions in ErrorBoundary and supports reset", () => {
    function BrokenChild(): never {
      throw new Error("Simulated crash");
    }

    const originalError = console.error;
    console.error = () => {};
    try {
      render(
        <ErrorBoundary fallbackTitle="Boundary caught error">
          <BrokenChild />
        </ErrorBoundary>
      );
      expect(screen.getByText("Boundary caught error")).toBeInTheDocument();
      expect(screen.getByText("Simulated crash")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Reset view" })
      ).toBeInTheDocument();
    } finally {
      console.error = originalError;
    }
  });
});
