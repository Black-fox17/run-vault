import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Breadcrumbs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../index";

describe("@runvault/ui Breadcrumbs and sortable TableHead", () => {
  it("renders Breadcrumbs with accessible nav landmark and aria-current on the last item", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Experiments", href: "/experiments" },
          { label: "cifar10-resnet50", href: "/experiments/exp-1" },
          { label: "resnet50-run-1" },
        ]}
      />
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Experiments" })).toHaveAttribute(
      "href",
      "/experiments"
    );
    expect(screen.getByText("resnet50-run-1")).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("supports aria-sort and click callbacks on sortable TableHead", async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();

    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sortDirection="asc" onSort={onSort}>
              Experiment
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>cifar10</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    const th = screen.getByRole("columnheader", { name: "Experiment" });
    expect(th).toHaveAttribute("aria-sort", "ascending");

    await user.click(screen.getByRole("button", { name: "Experiment" }));
    expect(onSort).toHaveBeenCalledTimes(1);
  });
});
