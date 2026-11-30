import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  THEME_TOKENS,
  cn,
} from "@runvault/ui";
import { useState } from "react";
import { Link } from "react-router-dom";
import { formatDuration, formatStorageKindLabel } from "../domain/format";
import {
  formatMetricNumber,
  formatParameterValue,
  getRunDisplayName,
  getRunLatestStep,
} from "../domain/metrics";
import type {
  MetricComparisonRow,
  ParameterDiffRow,
  RunDetail,
  TagDiffRow,
} from "../domain/types";

function RunColumnHeader({ run, index }: { run: RunDetail; index: number }) {
  const color =
    THEME_TOKENS.colors.chart[index % THEME_TOKENS.colors.chart.length] ??
    "#2563eb";
  return (
    <Link
      to={`/runs/${run.id}`}
      className="inline-flex items-center gap-1.5 font-mono normal-case tracking-normal text-rv-fg hover:underline"
    >
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      <span>{getRunDisplayName(run)}</span>
    </Link>
  );
}

export function RunComparisonOverviewTable({
  runs,
}: {
  runs: readonly RunDetail[];
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Run Summary Comparison</CardTitle>
          <CardDescription>
            Status, training progress, duration, and storage target
          </CardDescription>
        </div>
      </CardHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-28">Attribute</TableHead>
            {runs.map((run, idx) => (
              <TableHead key={run.id} className="min-w-36">
                <RunColumnHeader run={run} index={idx} />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium text-rv-fg">Status</TableCell>
            {runs.map((run) => (
              <TableCell key={run.id}>
                <StatusBadge status={run.status} />
              </TableCell>
            ))}
          </TableRow>
          <TableRow>
            <TableCell className="font-medium text-rv-fg">
              Latest Step
            </TableCell>
            {runs.map((run) => {
              const step = getRunLatestStep(run);
              return (
                <TableCell key={run.id} mono>
                  {step !== null ? step.toLocaleString() : "—"}
                </TableCell>
              );
            })}
          </TableRow>
          <TableRow>
            <TableCell className="font-medium text-rv-fg">Duration</TableCell>
            {runs.map((run) => (
              <TableCell key={run.id} mono>
                {run.durationSeconds !== null
                  ? formatDuration(run.durationSeconds)
                  : "—"}
              </TableCell>
            ))}
          </TableRow>
          <TableRow>
            <TableCell className="font-medium text-rv-fg">
              Checkpoints
            </TableCell>
            {runs.map((run) => (
              <TableCell key={run.id} mono>
                {run.checkpointCount}
              </TableCell>
            ))}
          </TableRow>
          <TableRow>
            <TableCell className="font-medium text-rv-fg">Storage</TableCell>
            {runs.map((run) => (
              <TableCell key={run.id}>
                <Badge variant="outline">
                  {formatStorageKindLabel(run.storageProvider)}
                </Badge>
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  );
}

export function ParameterComparisonCard({
  runs,
  rows,
}: {
  runs: readonly RunDetail[];
  rows: readonly ParameterDiffRow[];
}) {
  const [diffOnly, setDiffOnly] = useState(false);
  const visibleRows = diffOnly ? rows.filter((r) => r.hasDifference) : rows;
  const diffCount = rows.filter((r) => r.hasDifference).length;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Parameter Comparison</CardTitle>
          <CardDescription>
            {diffCount} of {rows.length} parameters differ across selected runs
            (missing parameters shown as —)
          </CardDescription>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-rv-fg-secondary select-none">
          <input
            type="checkbox"
            checked={diffOnly}
            onChange={(e) => setDiffOnly(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-rv-border accent-rv-ring"
          />
          <span>Differences only</span>
        </label>
      </CardHeader>

      {visibleRows.length === 0 ? (
        <CardContent>
          <EmptyState
            compact
            title={
              rows.length === 0
                ? "No parameters logged"
                : "All logged parameters match"
            }
            description={
              rows.length === 0
                ? "None of the selected runs logged configuration parameters."
                : "Uncheck 'Differences only' to inspect identical parameter values."
            }
          />
        </CardContent>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Parameter</TableHead>
              {runs.map((run, idx) => (
                <TableHead key={run.id}>
                  <RunColumnHeader run={run} index={idx} />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((row) => (
              <TableRow
                key={row.name}
                className={cn(row.hasDifference && "bg-rv-warning-subtle/35")}
              >
                <TableCell mono className="font-medium text-rv-fg">
                  <div className="flex items-center gap-1.5">
                    <span>{row.name}</span>
                    {row.hasDifference && (
                      <Badge variant="warning">Diff</Badge>
                    )}
                  </div>
                </TableCell>
                {runs.map((run) => {
                  const val = row.valuesByRunId[run.id];
                  const isMissing = val === undefined;
                  return (
                    <TableCell
                      key={run.id}
                      mono
                      className={cn(
                        "max-w-[220px] whitespace-normal break-words",
                        isMissing ? "text-rv-fg-muted italic" : "text-rv-fg"
                      )}
                    >
                      {isMissing ? "—" : formatParameterValue(val)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

export function TagComparisonCard({
  runs,
  rows,
}: {
  runs: readonly RunDetail[];
  rows: readonly TagDiffRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Tag Comparison</CardTitle>
          <CardDescription>
            Key-value tags attached to each run
          </CardDescription>
        </div>
      </CardHeader>
      {rows.length === 0 ? (
        <CardContent>
          <EmptyState
            compact
            title="No tags recorded"
            description="None of the selected runs have tags assigned."
          />
        </CardContent>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tag Key</TableHead>
              {runs.map((run, idx) => (
                <TableHead key={run.id}>
                  <RunColumnHeader run={run} index={idx} />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.key}
                className={cn(row.hasDifference && "bg-rv-surface-subtle/40")}
              >
                <TableCell mono className="font-medium text-rv-fg">
                  {row.key}
                </TableCell>
                {runs.map((run) => {
                  const val = row.valuesByRunId[run.id];
                  return (
                    <TableCell
                      key={run.id}
                      mono
                      className={
                        val === undefined ? "text-rv-fg-muted" : "text-rv-fg"
                      }
                    >
                      {val ?? "—"}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

export function MetricSummaryComparisonCard({
  runs,
  rows,
}: {
  runs: readonly RunDetail[];
  rows: readonly MetricComparisonRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Metric Summary Comparison</CardTitle>
          <CardDescription>
            Latest, min, and max computed over full un-downsampled histories
            (missing metrics shown as —)
          </CardDescription>
        </div>
      </CardHeader>
      {rows.length === 0 ? (
        <CardContent>
          <EmptyState
            compact
            title="No scalar metrics recorded"
            description="Selected runs have not logged any scalar metrics yet."
          />
        </CardContent>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Metric</TableHead>
              {runs.map((run, idx) => (
                <TableHead key={run.id} align="right">
                  <RunColumnHeader run={run} index={idx} />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.name}>
                <TableCell mono className="font-medium text-rv-fg">
                  {row.name}
                </TableCell>
                {runs.map((run) => {
                  const stats = row.statsByRunId[run.id];
                  if (!stats) {
                    return (
                      <TableCell
                        key={run.id}
                        mono
                        align="right"
                        className="text-rv-fg-muted"
                      >
                        —
                      </TableCell>
                    );
                  }
                  return (
                    <TableCell key={run.id} mono align="right">
                      <div className="font-medium text-rv-fg">
                        {formatMetricNumber(stats.latest)}
                      </div>
                      <div className="text-[10px] text-rv-fg-muted">
                        min {formatMetricNumber(stats.min)} · max{" "}
                        {formatMetricNumber(stats.max)}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
