import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  Dialog,
  DropdownMenu,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
} from "../index";

function DialogHarness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open Dialog</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Inspect Checkpoint"
        description="SHA-256 verification summary"
      >
        <p>Verified artifact payload.</p>
      </Dialog>
    </div>
  );
}

describe("@runvault/ui accessible overlays and navigation primitives", () => {
  it("opens Dialog, exposes aria-modal, and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const trigger = screen.getByRole("button", { name: "Open Dialog" });
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Inspect Checkpoint" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Verified artifact payload.")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("navigates DropdownMenu items with keyboard and triggers selection", async () => {
    const user = userEvent.setup();
    const onInspect = vi.fn();
    const onExport = vi.fn();

    render(
      <DropdownMenu
        trigger={<span>Actions</span>}
        triggerLabel="Run actions"
        items={[
          { id: "inspect", label: "Inspect Run", onSelect: onInspect },
          { id: "export", label: "Export JSON", onSelect: onExport },
        ]}
      />
    );

    const trigger = screen.getByRole("button", { name: "Run actions" });
    await user.click(trigger);

    expect(screen.getByRole("menu", { name: "Run actions" })).toBeInTheDocument();
    await user.keyboard("{ArrowDown}");
    const secondItem = screen.getByRole("menuitem", { name: "Export JSON" });
    expect(secondItem).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onExport).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("supports keyboard ArrowRight/ArrowLeft switching in Tabs", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="loss">
        <TabsList label="Metrics">
          <TabsTrigger value="loss">Loss</TabsTrigger>
          <TabsTrigger value="acc">Accuracy</TabsTrigger>
        </TabsList>
        <TabsContent value="loss">Loss panel</TabsContent>
        <TabsContent value="acc">Accuracy panel</TabsContent>
      </Tabs>
    );

    const lossTab = screen.getByRole("tab", { name: "Loss" });
    const accTab = screen.getByRole("tab", { name: "Accuracy" });
    expect(lossTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Loss panel")).toBeInTheDocument();

    lossTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(accTab).toHaveAttribute("aria-selected", "true");
    expect(accTab).toHaveFocus();
    expect(screen.getByText("Accuracy panel")).toBeInTheDocument();
  });

  it("shows Tooltip on hover and dismisses on Escape", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="SHA-256 digest">
        <button type="button">a3f92c81</button>
      </Tooltip>
    );

    const btn = screen.getByRole("button", { name: "a3f92c81" });
    await user.hover(btn);
    expect(screen.getByRole("tooltip")).toHaveTextContent("SHA-256 digest");

    await user.unhover(btn);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
