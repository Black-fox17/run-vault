import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  LoadingState,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type SortDirection,
} from "@runvault/ui";
import { AlertTriangle, FlaskConical, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DemoBanner } from "../components/DemoBanner";
import { PageContainer, PageHeader } from "../components/PageLayout";
import type { DashboardDataProvider } from "../data/repository";
import { useAsyncData } from "../data/useAsyncData";
import { formatIsoDate, formatMetricNumber } from "../domain/metrics";
import type { ExperimentDirectoryItem } from "../domain/types";

export interface ExperimentsPageProps {
  provider: DashboardDataProvider;
}

type ExperimentSortKey = "latestActivity" | "name" | "createdAt" | "totalRuns";

const SORT_OPTIONS = [
  { value: "latestActivity", label: "Sort: Latest activity" },
  { value: "name", label: "Sort: Name" },
  { value: "createdAt", label: "Sort: Created date" },
  { value: "totalRuns", label: "Sort: Run count" },
] as const;

export function ExperimentsPage({ provider }: ExperimentsPageProps) {
  const { state, reload } = useAsyncData<readonly ExperimentDirectoryItem[]>({
    source: provider.source,
    loader: () => provider.listExperiments(),
    isEmpty: (items) => items.length === 0,
    emptyReason: "No experiments have been created in this workspace yet.",
    deps: [provider],
  });

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<ExperimentSortKey>("latestActivity");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const handleColumnSort = (key: ExperimentSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
  };

  const getSortDirection = (key: ExperimentSortKey): SortDirection =>
    sortKey === key ? sortDir : "none";

  const filteredAndSorted = useMemo(() => {
    if (state.status !== "ready") return [];
    const normalized = query.trim().toLowerCase();

    const filtered = normalized
      ? state.data.filter(
          (exp) =>
            exp.name.toLowerCase().includes(normalized) ||
            (exp.description?.toLowerCase().includes(normalized) ?? false)
        )
      : state.data;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "createdAt":
          cmp = a.createdAtIso.localeCompare(b.createdAtIso);
          break;
        case "totalRuns":
          cmp = a.totalRuns - b.totalRuns;
          break;
        case "latestActivity":
          cmp = a.latestActivityIso.localeCompare(b.latestActivityIso);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [state, query, sortKey, sortDir]);

  return (
    <PageContainer>
      <PageHeader
        title="Experiments"
        description="Browse tracked ML experiments, run status summaries, and best recorded metrics."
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
          <LoadingState label="Loading experiments…" />
        </Card>
      )}

      {state.status === "error" && (
        <EmptyState
          icon={<AlertTriangle className="h-4 w-4 text-rv-danger" />}
          title="Failed to load experiments"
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
          icon={<FlaskConical className="h-4 w-4" />}
          title="No experiments yet"
          description={state.reason}
        />
      )}

      {state.status === "ready" && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rv-border px-4 py-3">
            <div className="w-full sm:w-80">
              <Input
                aria-label="Search experiments"
                placeholder="Search by name or description…"
                value={query}
                leadingIcon={<Search className="h-3.5 w-3.5" />}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs rv-tabular text-rv-fg-muted">
                {filteredAndSorted.length} of {state.data.length}
              </span>
              <div className="w-44">
                <Select
                  aria-label="Sort experiments"
                  value={sortKey}
                  options={SORT_OPTIONS}
                  onChange={(e) => {
                    const next = e.target.value as ExperimentSortKey;
                    setSortKey(next);
                    setSortDir(next === "name" ? "asc" : "desc");
                  }}
                />
              </div>
            </div>
          </div>

          {filteredAndSorted.length === 0 ? (
            <CardContent>
              <EmptyState
                compact
                icon={<Search className="h-4 w-4" />}
                title="No matching experiments"
                description={`No experiments matched "${query.trim()}". Try another search term.`}
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuery("")}
                  >
                    Clear search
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
                    onSort={() => handleColumnSort("name")}
                  >
                    Experiment
                  </TableHead>
                  <TableHead
                    align="right"
                    sortDirection={getSortDirection("totalRuns")}
                    onSort={() => handleColumnSort("totalRuns")}
                  >
                    Runs
                  </TableHead>
                  <TableHead align="right">Active</TableHead>
                  <TableHead align="right">Finished</TableHead>
                  <TableHead align="right">Failed</TableHead>
                  <TableHead align="right">Objective Metric (Demo)</TableHead>
                  <TableHead
                    sortDirection={getSortDirection("createdAt")}
                    onSort={() => handleColumnSort("createdAt")}
                  >
                    Created
                  </TableHead>
                  <TableHead
                    sortDirection={getSortDirection("latestActivity")}
                    onSort={() => handleColumnSort("latestActivity")}
                  >
                    Latest Activity
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSorted.map((exp) => (
                  <TableRow key={exp.id}>
                    <TableCell>
                      <div className="min-w-52 max-w-md">
                        <Link
                          to={`/experiments/${exp.id}`}
                          className="font-mono text-xs font-semibold text-rv-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring rounded"
                        >
                          {exp.name}
                        </Link>
                        {exp.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-rv-fg-muted">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell mono align="right" className="font-medium text-rv-fg">
                      {exp.totalRuns}
                    </TableCell>
                    <TableCell mono align="right">
                      {exp.activeRuns > 0 ? (
                        <Badge variant="info" mono>
                          {exp.activeRuns}
                        </Badge>
                      ) : (
                        <span className="text-rv-fg-muted">0</span>
                      )}
                    </TableCell>
                    <TableCell mono align="right">
                      {exp.finishedRuns}
                    </TableCell>
                    <TableCell mono align="right">
                      {exp.failedRuns > 0 ? (
                        <Badge variant="danger" mono>
                          {exp.failedRuns}
                        </Badge>
                      ) : (
                        <span className="text-rv-fg-muted">0</span>
                      )}
                    </TableCell>
                    <TableCell mono align="right">
                      {exp.featuredMetricName &&
                      exp.featuredMetricValue !== null ? (
                        <span>
                          <span className="text-rv-fg-muted">
                            {exp.featuredMetricName}
                            {exp.featuredMetricDirection
                              ? ` (${exp.featuredMetricDirection})`
                              : ""}
                            :{" "}
                          </span>
                          <span className="font-medium text-rv-fg">
                            {formatMetricNumber(exp.featuredMetricValue)}
                          </span>
                        </span>
                      ) : (
                        <span className="text-rv-fg-muted">—</span>
                      )}
                    </TableCell>
                    <TableCell mono className="text-rv-fg-muted">
                      {formatIsoDate(exp.createdAtIso)}
                    </TableCell>
                    <TableCell mono className="text-rv-fg-muted">
                      {formatIsoDate(exp.latestActivityIso)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      )}
    </PageContainer>
  );
}
