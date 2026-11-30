import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  LoadingState,
  MetricChart,
  Select,
  THEME_TOKENS,
} from "@runvault/ui";
import {
  AlertTriangle,
  ArrowLeft,
  FlaskConical,
  GitCompare,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { DemoBanner } from "../components/DemoBanner";
import { PageContainer, PageHeader } from "../components/PageLayout";
import { RouterBreadcrumbs } from "../components/RouterBreadcrumbs";
import type { DashboardDataProvider } from "../data/repository";
import { useAsyncData } from "../data/useAsyncData";
import {
  buildComparisonSeries,
  buildMetricComparison,
  buildParameterComparison,
  buildTagComparison,
  getRunDisplayName,
} from "../domain/metrics";
import {
  MAX_COMPARISON_RUNS,
  MIN_COMPARISON_RUNS,
  type ExperimentDetailData,
} from "../domain/types";
import {
  MetricSummaryComparisonCard,
  ParameterComparisonCard,
  RunComparisonOverviewTable,
  TagComparisonCard,
} from "./RunComparisonTables";

export interface RunComparisonPageProps {
  provider: DashboardDataProvider;
}

export function RunComparisonPage({ provider }: RunComparisonPageProps) {
  const { experimentId } = useParams<{ experimentId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const { state, reload } = useAsyncData<ExperimentDetailData | null>({
    source: provider.source,
    loader: () =>
      experimentId
        ? provider.getExperimentDetail(experimentId)
        : Promise.resolve(null),
    deps: [provider, experimentId],
  });

  const parsedUrlIds = useMemo(() => {
    const raw = searchParams.get("runs") ?? "";
    const parsed = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    return Array.from(new Set(parsed));
  }, [searchParams]);

  const requestedIds = parsedUrlIds.slice(0, MAX_COMPARISON_RUNS);
  const droppedForLimit = parsedUrlIds.slice(MAX_COMPARISON_RUNS);

  const [selectedMetric, setSelectedMetric] = useState<string>("");

  const updateRunIds = (nextIds: readonly string[]) => {
    const clamped = nextIds.slice(0, MAX_COMPARISON_RUNS);
    if (clamped.length === 0) {
      setSearchParams({});
    } else {
      setSearchParams({ runs: clamped.join(",") });
    }
  };

  if (state.status === "loading") {
    return (
      <PageContainer>
        <Card padding="md">
          <LoadingState label="Loading run comparison…" />
        </Card>
      </PageContainer>
    );
  }

  if (state.status === "error") {
    return (
      <PageContainer>
        <EmptyState
          icon={<AlertTriangle className="h-4 w-4 text-rv-danger" />}
          title="Failed to load comparison"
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
          description={`Cannot compare runs because experiment "${experimentId ?? ""}" does not exist.`}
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

  const { experiment, runs: allExperimentRuns } = state.data;
  const runMap = new Map(allExperimentRuns.map((r) => [r.id, r]));
  const selectedRuns = requestedIds
    .map((id) => runMap.get(id))
    .filter((r): r is NonNullable<typeof r> => r !== undefined);
  const invalidOrForeignIds = requestedIds.filter((id) => !runMap.has(id));

  const availableToAdd = allExperimentRuns.filter(
    (r) => !selectedRuns.some((s) => s.id === r.id)
  );
  const atLimit = selectedRuns.length >= MAX_COMPARISON_RUNS;
  const hasEnoughRuns = selectedRuns.length >= MIN_COMPARISON_RUNS;

  const paramRows = buildParameterComparison(selectedRuns);
  const tagRows = buildTagComparison(selectedRuns);
  const metricRows = buildMetricComparison(selectedRuns);
  const allMetricNames = metricRows.map((r) => r.name);

  const activeMetric =
    selectedMetric && allMetricNames.includes(selectedMetric)
      ? selectedMetric
      : (allMetricNames[0] ?? "");

  const chartSeries = activeMetric
    ? buildComparisonSeries(selectedRuns, activeMetric)
    : [];
  const runsMissingActiveMetric = activeMetric
    ? selectedRuns.filter(
        (r) => !r.metrics[activeMetric] || r.metrics[activeMetric].length === 0
      )
    : [];

  return (
    <PageContainer>
      <RouterBreadcrumbs
        items={[
          { label: "Experiments", href: "/experiments" },
          {
            label: experiment.name,
            href: `/experiments/${experiment.id}`,
          },
          { label: "Compare Runs" },
        ]}
      />

      <PageHeader
        title="Compare Runs"
        description={`Side-by-side parameters, tags, and metric histories in ${experiment.name}.`}
        badge={
          <Badge variant="outline" mono>
            {selectedRuns.length}/{MAX_COMPARISON_RUNS} selected
          </Badge>
        }
        actions={
          <Link to={`/experiments/${experiment.id}`}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            >
              Back to Experiment
            </Button>
          </Link>
        }
      />

      <DemoBanner />

      {(invalidOrForeignIds.length > 0 || droppedForLimit.length > 0) && (
        <div
          role="status"
          className="flex flex-col gap-1 rounded-lg border border-rv-warning-border bg-rv-warning-subtle/60 px-3.5 py-2.5 text-xs text-rv-fg-secondary"
        >
          {invalidOrForeignIds.length > 0 && (
            <div>
              <span className="font-medium text-rv-fg">
                Ignored unavailable run IDs:
              </span>{" "}
              <span className="font-mono">{invalidOrForeignIds.join(", ")}</span>{" "}
              (comparisons are scoped to runs in{" "}
              <span className="font-mono">{experiment.name}</span>).
            </div>
          )}
          {droppedForLimit.length > 0 && (
            <div>
              <span className="font-medium text-rv-fg">
                Selection capped at {MAX_COMPARISON_RUNS} runs:
              </span>{" "}
              omitted <span className="font-mono">{droppedForLimit.join(", ")}</span>.
            </div>
          )}
        </div>
      )}

      {/* Active selection bar */}
      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedRuns.map((run, idx) => {
              const color =
                THEME_TOKENS.colors.chart[
                  idx % THEME_TOKENS.colors.chart.length
                ] ?? "#2563eb";
              return (
                <span
                  key={run.id}
                  className="inline-flex items-center gap-1.5 rounded-md border border-rv-border bg-rv-surface-subtle px-2 py-1 text-xs"
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <Link
                    to={`/runs/${run.id}`}
                    className="font-mono font-medium text-rv-fg hover:underline"
                  >
                    {getRunDisplayName(run)}
                  </Link>
                  <button
                    type="button"
                    aria-label={`Remove ${getRunDisplayName(run)} from comparison`}
                    onClick={() =>
                      updateRunIds(
                        selectedRuns
                          .filter((r) => r.id !== run.id)
                          .map((r) => r.id)
                      )
                    }
                    className="ml-0.5 rounded p-0.5 text-rv-fg-muted transition-colors hover:bg-rv-surface hover:text-rv-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              );
            })}
            {selectedRuns.length === 0 && (
              <span className="text-xs text-rv-fg-muted">
                No runs selected yet.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {atLimit && (
              <span className="text-xs text-rv-warning">
                Limit of {MAX_COMPARISON_RUNS} runs reached
              </span>
            )}
            <div className="w-56">
              <Select
                aria-label="Add run to comparison"
                value=""
                disabled={atLimit || availableToAdd.length === 0}
                options={[
                  {
                    value: "",
                    label:
                      availableToAdd.length === 0
                        ? "All experiment runs added"
                        : "Add run to compare…",
                  },
                  ...availableToAdd.map((r) => ({
                    value: r.id,
                    label: `${getRunDisplayName(r)} (${r.status})`,
                  })),
                ]}
                onChange={(e) => {
                  if (!e.target.value) return;
                  updateRunIds([
                    ...selectedRuns.map((r) => r.id),
                    e.target.value,
                  ]);
                }}
              />
            </div>
          </div>
        </div>
      </Card>

      {!hasEnoughRuns ? (
        <EmptyState
          icon={<GitCompare className="h-4 w-4" />}
          title="Select at least 2 runs to compare"
          description={`Choose between ${MIN_COMPARISON_RUNS} and ${MAX_COMPARISON_RUNS} runs from ${experiment.name} using the selector above or from the experiment runs table.`}
          action={
            <Link to={`/experiments/${experiment.id}`}>
              <Button variant="primary" size="sm">
                Select runs in {experiment.name}
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          <RunComparisonOverviewTable runs={selectedRuns} />

          {/* Metric History Comparison Chart */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Metric History Comparison</CardTitle>
                <CardDescription>
                  Native step/value observations overlaid per run (no interpolation across missing steps)
                </CardDescription>
              </div>
              {allMetricNames.length > 0 && (
                <div className="w-48">
                  <Select
                    aria-label="Select comparison metric"
                    value={activeMetric}
                    options={allMetricNames.map((name) => ({
                      value: name,
                      label: name,
                    }))}
                    onChange={(e) => setSelectedMetric(e.target.value)}
                  />
                </div>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {runsMissingActiveMetric.length > 0 && (
                <p className="text-xs text-rv-fg-muted">
                  Not logged on:{" "}
                  <span className="font-mono text-rv-fg-secondary">
                    {runsMissingActiveMetric
                      .map((r) => getRunDisplayName(r))
                      .join(", ")}
                  </span>{" "}
                  (missing histories are omitted, never treated as zero).
                </p>
              )}
              <MetricChart
                series={chartSeries}
                xAxisLabel="Step"
                yAxisLabel={activeMetric || "Value"}
                height={260}
                emptyTitle="No comparable metric history"
                emptyDescription="None of the selected runs have step-level metric points for this metric."
                ariaLabel={`Comparison chart for ${activeMetric}`}
              />
            </CardContent>
          </Card>

          <MetricSummaryComparisonCard runs={selectedRuns} rows={metricRows} />
          <ParameterComparisonCard runs={selectedRuns} rows={paramRows} />
          <TagComparisonCard runs={selectedRuns} rows={tagRows} />
        </>
      )}
    </PageContainer>
  );
}
