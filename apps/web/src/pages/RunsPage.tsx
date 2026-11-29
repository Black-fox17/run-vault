import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  LoadingState,
  Select,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type RunStatus,
  type SortDirection,
} from "@runvault/ui";
import { Activity, AlertTriangle, RefreshCw, RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DemoBanner } from "../components/DemoBanner";
import { PageContainer, PageHeader } from "../components/PageLayout";
import type { DashboardDataProvider } from "../data/repository";
import { useAsyncData } from "../data/useAsyncData";
import { formatDuration, formatStorageKindLabel } from "../domain/format";
import {
  formatIsoDate,
  getRunDisplayName,
  getRunLatestStep,
} from "../domain/metrics";
import type { RunDetail } from "../domain/types";

export interface RunsPageProps {
  provider: DashboardDataProvider;
}

type RunSortKey = "createdAt" | "name" | "status" | "duration" | "step";
type StatusFilter = "all" | RunStatus;

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "running", label: "Running" },
  { value: "finished", label: "Finished" },
  { value: "failed", label: "Failed" },
  { value: "terminated", label: "Terminated" },
  { value: "initializing", label: "Initializing" },
] as const;

export function RunsPage({ provider }: RunsPageProps) {
  const { state, reload } = useAsyncData<readonly RunDetail[]>({
    source: provider.source,
    loader: () => provider.listRuns(),
    isEmpty: (runs) => runs.length === 0,
    emptyReason: "No training runs have been logged in this workspace yet.",
    deps: [provider],
  });

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [experimentFilter, setExperimentFilter] = useState("all");
  const [sortKey, setSortKey] = useState<RunSortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const experimentOptions = useMemo(() => {
    if (state.status !== "ready") {
      return [{ value: "all", label: "All experiments" }];
    }
    const seen = new Map<string, string>();
    for (const run of state.data) {
      seen.set(run.experimentId, run.experimentName);
    }
    return [
      { value: "all", label: "All experiments" },
      ...Array.from(seen.entries())
        .sort((a, b) => a[1].localeCompare(b[1]))
        .map(([value, label]) => ({ value, label })),
    ];
  }, [state]);

  const handleSort = (key: RunSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
  };

  const getSortDirection = (key: RunSortKey): SortDirection =>
    sortKey === key ? sortDir : "none";

  const filteredRuns = useMemo(() => {
    if (state.status !== "ready") return [];
    const normalized = query.trim().toLowerCase();

    const filtered = state.data.filter((run) => {
      if (statusFilter !== "all" && run.status !== statusFilter) return false;
      if (
        experimentFilter !== "all" &&
        run.experimentId !== experimentFilter
      ) {
        return false;
      }
      if (!normalized) return true;
      return (
        getRunDisplayName(run).toLowerCase().includes(normalized) ||
        run.id.toLowerCase().includes(normalized) ||
        run.experimentName.toLowerCase().includes(normalized)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name":
          cmp = getRunDisplayName(a).localeCompare(getRunDisplayName(b));
          break;
        case "status":
          cmp = a.status.localeCompare(b.status);
          break;
        case "duration":
          cmp = (a.durationSeconds ?? -1) - (b.durationSeconds ?? -1);
          break;
        case "step":
          cmp = (getRunLatestStep(a) ?? -1) - (getRunLatestStep(b) ?? -1);
          break;
        case "createdAt":
          cmp = a.createdAtIso.localeCompare(b.createdAtIso);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [state, query, statusFilter, experimentFilter, sortKey, sortDir]);

  return (
    <PageContainer>
      <PageHeader
        title="Runs"
        description="Inspect individual training executions across all experiments."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={reload}
          >
            Refresh
          </Button>
        }
      />

      <DemoBanner />

      {state.status === "loading" && (
        <Card padding="md">
          <LoadingState label="Loading runs…" />
        </Card>
      )}

      {state.status === "error" && (
        <EmptyState
          icon={<AlertTriangle className="h-4 w-4 text-rv-danger" />}
          title="Failed to load runs"
          description={state.error.message}
          action={
            state.retryable ? (
              <Button variant="primary" size="sm" onClick={reload}>
                Retry
              </Button>
            ) : undefined
          }
        />
      )}

      {state.status === "empty" && (
        <EmptyState
          icon={<Activity className="h-4 w-4" />}
          title="No runs logged yet"
          description={state.reason}
        />
      )}

      {state.status === "ready" && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rv-border px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-60">
                <Input
                  aria-label="Search runs"
                  placeholder="Search run name, ID, or experiment…"
                  value={query}
                  leadingIcon={<Search className="h-3.5 w-3.5" />}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="w-36">
                <Select
                  aria-label="Filter runs by status"
                  value={statusFilter}
                  options={STATUS_OPTIONS}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as StatusFilter)
                  }
                />
              </div>
              <div className="w-48">
                <Select
                  aria-label="Filter runs by experiment"
                  value={experimentFilter}
                  options={experimentOptions}
                  onChange={(e) => setExperimentFilter(e.target.value)}
                />
              </div>
            </div>

            <span className="font-mono text-xs rv-tabular text-rv-fg-muted">
              {filteredRuns.length} of {state.data.length} runs
            </span>
          </div>

          {filteredRuns.length === 0 ? (
            <CardContent>
              <EmptyState
                compact
                title="No matching runs"
                description="Try clearing your search or status/experiment filters."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setStatusFilter("all");
                      setExperimentFilter("all");
                    }}
                  >
                    Reset filters
                  </Button>
                }
              />
            </CardContent>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    sortDirection={getSortDirection("name")}
                    onSort={() => handleSort("name")}
                  >
                    Run
                  </TableHead>
                  <TableHead>Experiment</TableHead>
                  <TableHead
                    sortDirection={getSortDirection("status")}
                    onSort={() => handleSort("status")}
                  >
                    Status
                  </TableHead>
                  <TableHead
                    align="right"
                    sortDirection={getSortDirection("step")}
                    onSort={() => handleSort("step")}
                  >
                    Latest Step
                  </TableHead>
                  <TableHead
                    align="right"
                    sortDirection={getSortDirection("duration")}
                    onSort={() => handleSort("duration")}
                  >
                    Duration
                  </TableHead>
                  <TableHead>Storage</TableHead>
                  <TableHead
                    sortDirection={getSortDirection("createdAt")}
                    onSort={() => handleSort("createdAt")}
                  >
                    Created
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRuns.map((run) => {
                  const latestStep = getRunLatestStep(run);
                  return (
                    <TableRow key={run.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/runs/${run.id}`}
                            className="font-mono font-medium text-rv-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring rounded"
                          >
                            {getRunDisplayName(run)}
                          </Link>
                          {run.recoveredFromFallback && (
                            <Badge variant="warning">
                              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                              Recovered
                            </Badge>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-rv-fg-muted">
                          {run.id}
                        </div>
                      </TableCell>
                      <TableCell mono>
                        <Link
                          to={`/experiments/${run.experimentId}`}
                          className="text-rv-fg-secondary hover:text-rv-fg hover:underline"
                        >
                          {run.experimentName}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={run.status} />
                      </TableCell>
                      <TableCell mono align="right">
                        {latestStep !== null ? latestStep.toLocaleString() : "—"}
                      </TableCell>
                      <TableCell mono align="right">
                        {run.durationSeconds !== null
                          ? formatDuration(run.durationSeconds)
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {formatStorageKindLabel(run.storageProvider)}
                        </Badge>
                      </TableCell>
                      <TableCell mono className="text-rv-fg-muted">
                        {formatIsoDate(run.createdAtIso)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </Card>
      )}
    </PageContainer>
  );
}
