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
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  isActiveRunStatus,
} from "@runvault/ui";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  Info,
  RotateCcw,
  Tag,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { DemoBanner } from "../components/DemoBanner";
import { PageContainer, PageHeader } from "../components/PageLayout";
import { RouterBreadcrumbs } from "../components/RouterBreadcrumbs";
import type { DashboardDataProvider } from "../data/repository";
import { useAsyncData } from "../data/useAsyncData";
import { formatDuration, formatStorageKindLabel } from "../domain/format";
import {
  formatIsoDateTime,
  formatParameterValue,
  getRunDisplayName,
} from "../domain/metrics";
import type { RunDetail } from "../domain/types";
import { RunDetailMetrics } from "./RunDetailMetrics";

export interface RunDetailPageProps {
  provider: DashboardDataProvider;
}

export function RunDetailPage({ provider }: RunDetailPageProps) {
  const { runId } = useParams<{ runId: string }>();

  const { state, reload } = useAsyncData<RunDetail | null>({
    source: provider.source,
    loader: () =>
      runId ? provider.getRunDetail(runId) : Promise.resolve(null),
    deps: [provider, runId],
  });

  if (state.status === "loading") {
    return (
      <PageContainer>
        <Card padding="md">
          <LoadingState label="Loading run details…" />
        </Card>
      </PageContainer>
    );
  }

  if (state.status === "error") {
    return (
      <PageContainer>
        <EmptyState
          icon={<AlertTriangle className="h-4 w-4 text-rv-danger" />}
          title="Failed to load run"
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
            { label: "Runs", href: "/runs" },
            { label: runId ?? "Unknown" },
          ]}
        />
        <EmptyState
          icon={<Activity className="h-4 w-4" />}
          title="Run not found"
          description={`No training run with ID "${runId ?? ""}" exists in this workspace.`}
          action={
            <Link to="/runs">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              >
                Back to Runs
              </Button>
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const run = state.data;
  const displayName = getRunDisplayName(run);
  const paramEntries = Object.entries(run.params).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const tagEntries = Object.entries(run.tags).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const isActive = isActiveRunStatus(run.status);
  const isFailedOrTerminated =
    run.status === "failed" ||
    run.status === "terminated" ||
    run.status === "aborted";

  return (
    <PageContainer>
      <RouterBreadcrumbs
        items={[
          { label: "Experiments", href: "/experiments" },
          {
            label: run.experimentName,
            href: `/experiments/${run.experimentId}`,
          },
          { label: displayName },
        ]}
      />

      <PageHeader
        title={displayName}
        description={
          run.name
            ? `Run ${run.id} in experiment ${run.experimentName}`
            : `Unnamed run (${run.id}) in experiment ${run.experimentName}`
        }
        badge={<StatusBadge status={run.status} />}
        actions={
          <Link to={`/experiments/${run.experimentId}`}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            >
              Parent Experiment
            </Button>
          </Link>
        }
      />

      <DemoBanner />

      {/* Active run demo disclaimer */}
      {isActive && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-rv-info-border bg-rv-info-subtle/60 px-3.5 py-2.5 text-xs text-rv-fg-secondary"
        >
          <Info
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rv-info"
            aria-hidden="true"
          />
          <span>
            <span className="font-medium text-rv-fg">
              Active run (static demo snapshot):
            </span>{" "}
            This run is marked <span className="font-mono">{run.status}</span>{" "}
            in the demo fixture. Live streaming updates are not connected in
            Phase 5.2.
          </span>
        </div>
      )}

      {/* Run Overview Metadata */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Run Overview</CardTitle>
            <CardDescription>
              Lifecycle timestamps, storage target, and execution summary
            </CardDescription>
          </div>
          {run.recoveredFromFallback && (
            <Badge variant="warning">
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Recovered from fallback checkpoint
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-rv-fg-muted">Run ID</dt>
              <dd className="mt-0.5 font-mono font-medium break-all text-rv-fg">
                {run.id}
              </dd>
            </div>
            <div>
              <dt className="text-rv-fg-muted">Parent Experiment</dt>
              <dd className="mt-0.5 font-mono">
                <Link
                  to={`/experiments/${run.experimentId}`}
                  className="font-medium text-rv-fg hover:underline"
                >
                  {run.experimentName}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-rv-fg-muted">Duration</dt>
              <dd className="mt-0.5 font-mono rv-tabular text-rv-fg">
                {run.durationSeconds !== null
                  ? formatDuration(run.durationSeconds)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-rv-fg-muted">Storage &amp; Checkpoints</dt>
              <dd className="mt-0.5 flex items-center gap-1.5">
                <Badge variant="outline">
                  {formatStorageKindLabel(run.storageProvider)}
                </Badge>
                <span className="font-mono rv-tabular text-rv-fg-muted">
                  {run.checkpointCount} saved
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-rv-fg-muted">Start Time</dt>
              <dd className="mt-0.5 font-mono rv-tabular text-rv-fg-secondary">
                {formatIsoDateTime(run.startTimeIso)}
              </dd>
            </div>
            <div>
              <dt className="text-rv-fg-muted">End Time</dt>
              <dd className="mt-0.5 font-mono rv-tabular text-rv-fg-secondary">
                {formatIsoDateTime(run.endTimeIso)}
              </dd>
            </div>
            <div>
              <dt className="text-rv-fg-muted">Created</dt>
              <dd className="mt-0.5 font-mono rv-tabular text-rv-fg-secondary">
                {formatIsoDateTime(run.createdAtIso)}
              </dd>
            </div>
            <div>
              <dt className="text-rv-fg-muted">Run Name</dt>
              <dd className="mt-0.5 font-mono text-rv-fg-secondary">
                {run.name ?? "Unnamed"}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Failure / Termination Diagnostics */}
      {isFailedOrTerminated && (
        <Card
          className={
            run.status === "failed"
              ? "border-rv-danger-border"
              : "border-rv-warning-border"
          }
        >
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertOctagon
                className={
                  run.status === "failed"
                    ? "h-4 w-4 text-rv-danger"
                    : "h-4 w-4 text-rv-warning"
                }
                aria-hidden="true"
              />
              <div>
                <CardTitle>
                  {run.status === "failed"
                    ? "Failure Diagnostics"
                    : "Termination Details"}
                </CardTitle>
                <CardDescription>
                  {run.errorType ?? "No exception class recorded"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {run.errorMessage ? (
              <p className="font-mono text-xs text-rv-fg">{run.errorMessage}</p>
            ) : (
              <p className="text-xs text-rv-fg-muted">
                No error message was captured for this run.
              </p>
            )}

            {run.errorTraceback ? (
              <pre className="max-h-72 overflow-x-auto overflow-y-auto rounded-md border border-rv-border bg-rv-surface-subtle p-3 font-mono text-[11px] leading-relaxed text-rv-fg-secondary">
                {run.errorTraceback}
              </pre>
            ) : (
              <p className="text-xs text-rv-fg-muted">
                No stack traceback recorded for this run.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Interactive Metrics Explorer */}
      <RunDetailMetrics metrics={run.metrics} />

      {/* Parameters & Tags */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Parameters</CardTitle>
              <CardDescription>
                Immutable configuration logged via run.log_params()
              </CardDescription>
            </div>
            <Badge variant="outline" mono>
              {paramEntries.length}
            </Badge>
          </CardHeader>
          {paramEntries.length === 0 ? (
            <CardContent>
              <EmptyState
                compact
                title="No parameters logged"
                description="No configuration parameters were recorded for this run."
              />
            </CardContent>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parameter</TableHead>
                  <TableHead>Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paramEntries.map(([name, value]) => (
                  <TableRow key={name}>
                    <TableCell mono className="font-medium text-rv-fg">
                      {name}
                    </TableCell>
                    <TableCell
                      mono
                      className="max-w-md whitespace-normal break-words text-rv-fg-secondary"
                    >
                      {formatParameterValue(value)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Tags</CardTitle>
              <CardDescription>String key-value labels</CardDescription>
            </div>
            <Tag className="h-4 w-4 text-rv-fg-muted" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {tagEntries.length === 0 ? (
              <EmptyState
                compact
                title="No tags assigned"
                description="No key-value tags were set on this run."
              />
            ) : (
              <dl className="flex flex-col divide-y divide-rv-border text-xs">
                {tagEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                  >
                    <dt className="font-mono text-rv-fg-muted">{key}</dt>
                    <dd className="font-mono font-medium text-rv-fg">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </CardContent>
        </Card>
      </section>
    </PageContainer>
  );
}
