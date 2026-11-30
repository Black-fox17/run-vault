import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  LoadingState,
  MetricCard,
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
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  GitCompare,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DemoBanner } from "../components/DemoBanner";
import { PageContainer, PageHeader } from "../components/PageLayout";
import { RouterBreadcrumbs } from "../components/RouterBreadcrumbs";
import type { DashboardDataProvider } from "../data/repository";
import { useAsyncData } from "../data/useAsyncData";
import { formatDuration, formatStorageKindLabel } from "../domain/format";
import {
  computeMetricStats,
  formatIsoDateTime,
  formatMetricNumber,
  getRunDisplayName,
  getRunLatestStep,
} from "../domain/metrics";
import {
  MAX_COMPARISON_RUNS,
  MIN_COMPARISON_RUNS,
  type ExperimentDetailData,
} from "../domain/types";

export interface ExperimentDetailPageProps {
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

export function ExperimentDetailPage({ provider }: ExperimentDetailPageProps) {
  const { experimentId } = useParams<{ experimentId: string }>();
  const navigate = useNavigate();

  const { state, reload } = useAsyncData<ExperimentDetailData | null>({
    source: provider.source,
    loader: () =>
      experimentId
        ? provider.getExperimentDetail(experimentId)
        : Promise.resolve(null),
    deps: [provider, experimentId],
  });

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<RunSortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedRunIds, setSelectedRunIds] = useState<readonly string[]>([]);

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

  const toggleRunSelection = (runId: string) => {
    setSelectedRunIds((prev) => {
      if (prev.includes(runId)) {
        return prev.filter((id) => id !== runId);
      }
      if (prev.length >= MAX_COMPARISON_RUNS) {
        return prev;
      }
      return [...prev, runId];
    });
  };

  const filteredRuns = useMemo(() => {
    if (state.status !== "ready" || !state.data) return [];
    const normalized = query.trim().toLowerCase();

    const filtered = state.data.runs.filter((run) => {
      if (statusFilter !== "all" && run.status !== statusFilter) {
        return false;
      }
      if (!normalized) return true;
      return (
        getRunDisplayName(run).toLowerCase().includes(normalized) ||
        run.id.toLowerCase().includes(normalized)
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
  }, [state, query, statusFilter, sortKey, sortDir]);

  if (state.status === "loading") {
    return (
      <PageContainer>
        <Card padding="md">
          <LoadingState label="Loading experiment details…" />
        </Card>
      </PageContainer>
    );
  }

  if (state.status === "error") {
    return (
      <PageContainer>
        <EmptyState
          icon={<AlertTriangle className="h-4 w-4 text-rv-danger" />}
          title="Failed to load experiment"
          description={state.error.message}
          action={
            <Button variant="primary" size="sm" onClick={reload}>
              Retry
            </Button>
          }
        />
      </PageContainer>
    );
  }

  if (state.status !== "ready" || !state.data) {
    return (
      <PageContainer>
        <RouterBreadcrumbs
          items={[
            { label: "Experiments", href: "/experiments" },
            { label: experimentId ?? "Unknown" },
          ]}
        />
        <EmptyState
          icon={<FlaskConical className="h-4 w-4" />}
          title="Experiment not found"
          description={`No experiment with ID "${experimentId ?? ""}" exists in this workspace.`}
          action={
            <Link to="/experiments">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              >
                Back to Experiments
              </Button>
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const { experiment, runs } = state.data;
  const tagEntries = Object.entries(experiment.tags);
  const canCompare = selectedRunIds.length >= MIN_COMPARISON_RUNS;
  const atLimit = selectedRunIds.length >= MAX_COMPARISON_RUNS;

  const openComparison = () => {
    const queryStr = new URLSearchParams({
      runs: selectedRunIds.join(","),
    }).toString();
    navigate(`/experiments/${experiment.id}/compare?${queryStr}`);
  };

  return (
    <PageContainer>
      <RouterBreadcrumbs
        items={[
          { label: "Experiments", href: "/experiments" },
          { label: experiment.name },
        ]}
      />

      <PageHeader
        title={experiment.name}
        description={experiment.description ?? "No description recorded for this experiment."}
        badge={
          <Badge variant="outline" mono>
            {experiment.id}
          </Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={!canCompare}
              leftIcon={<GitCompare className="h-3.5 w-3.5" />}
              onClick={openComparison}
            >
              Compare runs ({selectedRunIds.length}/{MAX_COMPARISON_RUNS})
            </Button>
            <Link to="/experiments">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              >
                All Experiments
              </Button>
            </Link>
          </div>
        }
      />

      <DemoBanner />

      {/* Metadata & Tags Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rv-border bg-rv-surface px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-rv-fg-muted">
          <span>
            Created:{" "}
            <span className="font-mono text-rv-fg">
              {formatIsoDateTime(experiment.createdAtIso)}
            </span>
          </span>
          <span>
            Updated:{" "}
            <span className="font-mono text-rv-fg">
              {formatIsoDateTime(experiment.latestActivityIso)}
            </span>
          </span>
        </div>
        {tagEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {tagEntries.map(([k, v]) => (
              <Badge key={k} variant="outline" mono>
                {k}={v}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* KPI & Status Distribution */}
      <section
        aria-label="Experiment run summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Total Runs"
          value={experiment.totalRuns}
          subtitle={
            experiment.terminatedRuns > 0
              ? `${experiment.terminatedRuns} terminated`
              : "All tracked executions"
          }
          icon={<Activity className="h-4 w-4" />}
        />
        <MetricCard
          label="Active Runs"
          value={experiment.activeRuns}
          subtitle="Running or initializing"
          icon={<Play className="h-4 w-4" />}
        />
        <MetricCard
          label="Finished / Failed"
          value={`${experiment.finishedRuns} / ${experiment.failedRuns}`}
          subtitle="Completed vs error runs"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <MetricCard
          label={
            experiment.featuredMetricDirection
              ? `Objective (${experiment.featuredMetricDirection}, Demo)`
              : "Featured Metric"
          }
          value={
            experiment.featuredMetricValue !== null
              ? formatMetricNumber(experiment.featuredMetricValue)
              : "—"
          }
          subtitle={experiment.featuredMetricName ?? "No scalar metrics logged"}
          icon={<FlaskConical className="h-4 w-4" />}
        />
      </section>

      {/* Runs Table */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rv-border px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-60">
              <Input
                aria-label="Search experiment runs"
                placeholder="Filter by run name or ID…"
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
          </div>

          <div className="flex items-center gap-2 text-xs text-rv-fg-muted">
            {atLimit && (
              <span className="text-rv-warning">
                Max {MAX_COMPARISON_RUNS} runs selected
              </span>
            )}
            {selectedRunIds.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedRunIds([])}
              >
                Clear selection
              </Button>
            )}
            <span className="font-mono rv-tabular">
              {filteredRuns.length} of {runs.length} runs
            </span>
          </div>
        </div>

        {filteredRuns.length === 0 ? (
          <CardContent>
            <EmptyState
              compact
              title="No runs match your filters"
              description="Adjust the search text or status filter to see runs in this experiment."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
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
                <TableHead align="center">Compare</TableHead>
                <TableHead
                  sortDirection={getSortDirection("name")}
                  onSort={() => handleSort("name")}
                >
                  Run
                </TableHead>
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
                <TableHead align="right">Primary Metric</TableHead>
                <TableHead
                  align="right"
                  sortDirection={getSortDirection("duration")}
                  onSort={() => handleSort("duration")}
                >
                  Duration
                </TableHead>
                <TableHead>Storage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRuns.map((run) => {
                const isSelected = selectedRunIds.includes(run.id);
                const disabled = !isSelected && atLimit;
                const latestStep = getRunLatestStep(run);
                const primaryMetricKey = experiment.featuredMetricName;
                const primaryStats =
                  primaryMetricKey && run.metrics[primaryMetricKey]
                    ? computeMetricStats(run.metrics[primaryMetricKey])
                    : null;

                return (
                  <TableRow key={run.id}>
                    <TableCell align="center">
                      <input
                        type="checkbox"
                        aria-label={`Select ${getRunDisplayName(run)} for comparison`}
                        checked={isSelected}
                        disabled={disabled}
                        onChange={() => toggleRunSelection(run.id)}
                        className="h-3.5 w-3.5 rounded border-rv-border accent-rv-ring disabled:opacity-40"
                      />
                    </TableCell>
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
                    <TableCell>
                      <StatusBadge status={run.status} />
                    </TableCell>
                    <TableCell mono align="right">
                      {latestStep !== null ? latestStep.toLocaleString() : "—"}
                    </TableCell>
                    <TableCell mono align="right">
                      {primaryStats && primaryMetricKey ? (
                        <span>
                          <span className="text-rv-fg-muted">
                            {primaryMetricKey}:{" "}
                          </span>
                          <span className="text-rv-fg">
                            {formatMetricNumber(primaryStats.latest)}
                          </span>
                        </span>
                      ) : (
                        <span className="text-rv-fg-muted">—</span>
                      )}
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
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>
    </PageContainer>
  );
}
