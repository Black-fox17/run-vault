import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CheckpointStatusBadge,
  EmptyState,
  Input,
  Label,
  LoadingState,
  MetricCard,
  NavItem,
  Select,
  StatusBadge,
  StorageStatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../index";

describe("@runvault/ui core primitives", () => {
  it("renders Button variants, handles clicks, and disables when loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(
      <Button variant="primary" onClick={onClick}>
        Save Checkpoint
      </Button>
    );

    const btn = screen.getByRole("button", { name: "Save Checkpoint" });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="primary" loading onClick={onClick}>
        Save Checkpoint
      </Button>
    );
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("renders Input and Select with accessible error announcements", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Label htmlFor="exp-name" required>
          Experiment Name
        </Label>
        <Input id="exp-name" error="Name is required" />
        <Select
          aria-label="Provider"
          defaultValue="local"
          options={[
            { value: "local", label: "Local FS" },
            { value: "gdrive", label: "Google Drive" },
          ]}
        />
      </div>
    );

    const input = screen.getByLabelText(/Experiment Name/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Name is required");

    const select = screen.getByLabelText("Provider");
    await user.selectOptions(select, "gdrive");
    expect(select).toHaveValue("gdrive");
  });

  it("renders StatusBadge, StorageStatusBadge, CheckpointStatusBadge, and Badge", () => {
    render(
      <div>
        <StatusBadge status="running" />
        <StatusBadge status="finished" />
        <StatusBadge status="failed" />
        <StorageStatusBadge status="connected" />
        <CheckpointStatusBadge status="fallback" />
        <Badge mono>DEMO</Badge>
      </div>
    );

    expect(screen.getByText("Running")).toBeInTheDocument();
    expect(screen.getByText("Finished")).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(screen.getByText("Connected")).toBeInTheDocument();
    expect(screen.getByText("Fallback Restored")).toBeInTheDocument();
    expect(screen.getByText("DEMO")).toBeInTheDocument();
  });

  it("renders Card, Table, MetricCard, NavItem, EmptyState, and LoadingState", () => {
    render(
      <div>
        <MetricCard
          label="Active Runs"
          value={2}
          delta="+1"
          trend="positive"
          subtitle="Live telemetry"
        />
        <NavItem href="/runs" icon={<span>R</span>} label="Runs" active badge={42} />
        <Card>
          <CardHeader>
            <CardTitle>Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Metric</TableHead>
                  <TableHead align="right">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>val_loss</TableCell>
                  <TableCell mono align="right">
                    0.2104
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <EmptyState title="No artifacts" description="Nothing persisted yet." />
        <LoadingState label="Fetching runs…" />
      </div>
    );

    expect(screen.getByText("Active Runs")).toBeInTheDocument();
    expect(screen.getByText("0.2104")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Runs/i })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByText("No artifacts")).toBeInTheDocument();
    expect(screen.getByText("Fetching runs…")).toBeInTheDocument();
  });
});
