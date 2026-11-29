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
  MetricCard,
  MetricChart,
  Select,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type RunStatus,
} from "@runvault/ui";
import {
  Activity,
  AlertTriangle,
  Database,
  FlaskConical,
  Play,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DemoBanner } from "../components/DemoBanner";
import { PageContainer, PageHeader } from "../components/PageLayout";
import type { DashboardDataProvider } from "../data/repository";
import { useDashboardOverview } from "../data/useDashboardOverview";
import { formatDuration, formatStorageKindLabel } from "../domain/format";
import {
  ExperimentActivityPanel,
  RecentCheckpointsPanel,
  StorageStatusPanel,
} from "./OverviewSubsections";

export interface OverviewPageProps {
  provider: DashboardDataProvider;
}

type RunStatusFilter = "all" | RunStatus;

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "running", label: "Running" },
  { value: "finished", label: "Finished" },
  { value: "failed", label: "Failed" },
  { value: "terminated", label: "Terminated" },
] as const;

export function OverviewPage({ provider }: OverviewPageProps) {
  const { state, reload } = useDashboardOverview(provider);
  const [statusFilter, setStatusFilter] = useState<RunStatusFilter>("all");

  const filteredRuns = useMemo(() => {
    if (state.status !== "ready") return [];
    if (statusFilter === "all") return state.data.recentRuns;
    return state.data.recentRuns.filter((run) => run.status === statusFilter);
  }, [state, statusFilter]);

  return (
    <PageContainer>
      <PageHeader
        title="Overview"
        description="Experiment tracking, training metrics, checkpoint integrity, and storage health."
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

      {state.status === "loading" && (
        <Card padding="md">
          <LoadingState label="Loading workspace overview…" />
        </Card>
      )}

      {state.status === "error" && (
        <EmptyState
          icon={<AlertTriangle className="h-4 w-4 text-rv-danger" />}
          title="Failed to load overview"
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
          title="No experiments recorded yet"
          description={state.reason}
        />
      )}

      {state.status === "ready" && (
        <>
          {state.data.isDemoData && <DemoBanner />}

          {/* Primary KPI Row */}
          <section
            aria-label="Workspace summary metrics"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            <MetricCard
              label="Total Experiments"
              value={state.data.counts.totalExperiments}
              subtitle="Tracked across local & Colab runs"
              icon={<FlaskConical className="h-4 w-4" />}
            />
            <MetricCard
              label="Total Runs"
              value={state.data.counts.totalRuns}
              delta="+6 this week"
              trend="positive"
              subtitle="PyTorch & Python SDK executions"
              icon={<Activity className="h-4 w-4" />}
            />
            <MetricCard
              label="Active Runs"
              value={state.data.counts.activeRuns}
              delta="Live telemetry"
              trend="neutral"
              subtitle="Currently streaming step metrics"
              icon={<Play className="h-4 w-4" />}
            />
            <MetricCard
              label="Verified Checkpoints"
              value={`${state.data.counts.verifiedCheckpoints}/${state.data.counts.totalCheckpoints}`}
              delta={`${state.data.counts.fallbackRecoveries} fallback`}
              trend="neutral"
              subtitle="SHA-256 atomic durability verified"
              icon={<Database className="h-4 w-4" />}
            />
          </section>

          {/* Metrics Chart + Storage & Experiment Activity */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Training Metric Summaries</CardTitle>
                  <CardDescription>
                    Compare step-aligned loss and validation accuracy across recent runs
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="loss">
                  <TabsList label="Metric family">
                    <TabsTrigger value="loss">Loss Curves</TabsTrigger>
                    <TabsTrigger value="accuracy">
                      Validation Accuracy
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="loss">
                    <MetricChart
                      series={state.data.lossSeries}
                      xAxisLabel="Step"
                      yAxisLabel="Loss"
                      height={250}
                      ariaLabel="Training and validation loss curves"
                    />
                  </TabsContent>

                  <TabsContent value="accuracy">
                    <MetricChart
                      series={state.data.accuracySeries}
                      xAxisLabel="Step"
                      yAxisLabel="Accuracy (%)"
                      height={250}
                      formatValue={(v) => v.toFixed(1)}
                      ariaLabel="Validation accuracy curves"
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <StorageStatusPanel providers={state.data.storageProviders} />
          </section>

          {/* Recent Runs Table */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Recent Runs</CardTitle>
                <CardDescription>
                  Latest training executions, final scalar metrics, and checkpoint counts
                </CardDescription>
              </div>
              <div className="w-36">
                <Select
                  aria-label="Filter runs by status"
                  value={statusFilter}
                  options={STATUS_FILTER_OPTIONS}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as RunStatusFilter)
                  }
                />
              </div>
            </CardHeader>

            {filteredRuns.length === 0 ? (
              <CardContent>
                <EmptyState
                  compact
                  title="No matching runs"
                  description="Adjust the status filter to inspect other runs."
                  action={
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setStatusFilter("all")}
                    >
                      Clear filter
                    </Button>
                  }
                />
              </CardContent>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Run</TableHead>
                    <TableHead>Experiment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead align="right">Progress</TableHead>
                    <TableHead align="right">Val Loss</TableHead>
                    <TableHead align="right">Val Acc</TableHead>
                    <TableHead align="right">Duration</TableHead>
                    <TableHead>Storage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRuns.map((run) => (
                    <TableRow key={run.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/runs/${run.id}`}
                            className="font-mono font-medium text-rv-fg hover:underline"
                          >
                            {run.name}
                          </Link>
                          {run.recoveredFromFallback && (
                            <Badge variant="warning">
                              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                              Recovered
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell mono className="text-rv-fg-muted">
                        <Link
                          to={`/experiments/${run.experimentId}`}
                          className="hover:text-rv-fg hover:underline"
                        >
                          {run.experimentName}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={run.status} />
                      </TableCell>
                      <TableCell mono align="right">
                        {run.step.toLocaleString()} /{" "}
                        {run.totalSteps.toLocaleString()}
                      </TableCell>
                      <TableCell mono align="right">
                        {run.valLoss !== null ? run.valLoss.toFixed(4) : "—"}
                      </TableCell>
                      <TableCell mono align="right">
                        {run.valAccuracy !== null
                          ? `${(run.valAccuracy * 100).toFixed(2)}%`
                          : "—"}
                      </TableCell>
                      <TableCell mono align="right">
                        {formatDuration(run.durationSeconds)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {formatStorageKindLabel(run.storageProvider)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>

          {/* Checkpoints + Experiment Activity */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <RecentCheckpointsPanel
                checkpoints={state.data.recentCheckpoints}
                recoveryEvents={state.data.recoveryEvents}
              />
            </div>
            <ExperimentActivityPanel experiments={state.data.experiments} />
          </section>
        </>
      )}
    </PageContainer>
  );
}
