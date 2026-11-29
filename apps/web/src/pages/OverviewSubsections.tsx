import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CheckpointStatusBadge,
  EmptyState,
  StorageStatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
} from "@runvault/ui";
import {
  Cloud,
  Database,
  FlaskConical,
  HardDrive,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatBytes,
  formatStorageKindLabel,
  shortenSha256,
} from "../domain/format";
import type {
  CheckpointSummary,
  ExperimentSummary,
  RecoveryEvent,
  StorageProviderSummary,
} from "../domain/types";

export function RecentCheckpointsPanel({
  checkpoints,
  recoveryEvents,
}: {
  checkpoints: readonly CheckpointSummary[];
  recoveryEvents: readonly RecoveryEvent[];
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Recent Checkpoints &amp; Recovery</CardTitle>
          <CardDescription>
            Atomic SHA-256 verified artifacts persisted directly to storage
          </CardDescription>
        </div>
        <Badge variant="outline" mono>
          {checkpoints.length} latest
        </Badge>
      </CardHeader>

      {recoveryEvents.length > 0 && (
        <div className="border-b border-rv-border bg-rv-warning-subtle/50 px-4 py-2.5">
          {recoveryEvents.map((evt) => (
            <div
              key={evt.id}
              className="flex items-start gap-2 text-xs text-rv-fg-secondary"
            >
              <RotateCcw
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rv-warning"
                aria-hidden="true"
              />
              <div>
                <span className="font-medium text-rv-fg">
                  Fallback recovery on{" "}
                  <span className="font-mono">{evt.runName}</span>:
                </span>{" "}
                restored{" "}
                <span className="font-mono text-rv-fg">
                  {evt.restoredCheckpoint}
                </span>
                {evt.skippedCheckpoint && (
                  <>
                    {" "}
                    (skipped{" "}
                    <span className="font-mono">{evt.skippedCheckpoint}</span>)
                  </>
                )}
                . <span className="text-rv-fg-muted">{evt.reason}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {checkpoints.length === 0 ? (
        <CardContent>
          <EmptyState
            compact
            icon={<Database className="h-4 w-4" />}
            title="No checkpoints persisted"
            description="Call run.save_checkpoint() during training to persist verifiable artifacts."
          />
        </CardContent>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Checkpoint</TableHead>
              <TableHead>Run</TableHead>
              <TableHead align="right">Step</TableHead>
              <TableHead align="right">Size</TableHead>
              <TableHead>SHA-256</TableHead>
              <TableHead>Storage</TableHead>
              <TableHead>Integrity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {checkpoints.map((ckpt) => (
              <TableRow key={ckpt.id}>
                <TableCell mono className="font-medium text-rv-fg">
                  {ckpt.name}
                </TableCell>
                <TableCell mono className="text-rv-fg-secondary">
                  {ckpt.runName}
                </TableCell>
                <TableCell mono align="right">
                  {ckpt.step.toLocaleString()}
                </TableCell>
                <TableCell mono align="right">
                  {formatBytes(ckpt.sizeBytes)}
                </TableCell>
                <TableCell mono>
                  <Tooltip content={ckpt.checksumSha256}>
                    <span className="cursor-default text-rv-fg-muted">
                      {shortenSha256(ckpt.checksumSha256)}
                    </span>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {formatStorageKindLabel(ckpt.storageProvider)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <CheckpointStatusBadge status={ckpt.integrityStatus} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

export function StorageStatusPanel({
  providers,
}: {
  providers: readonly StorageProviderSummary[];
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Storage Providers</CardTitle>
          <CardDescription>
            Direct-to-storage data plane status
          </CardDescription>
        </div>
        <ShieldCheck className="h-4 w-4 text-rv-fg-muted" aria-hidden="true" />
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {providers.map((provider) => (
          <div
            key={provider.id}
            className="min-w-0 rounded-md border border-rv-border bg-rv-surface-subtle/50 p-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {provider.kind === "gdrive" ? (
                  <Cloud
                    className="h-4 w-4 shrink-0 text-rv-info"
                    aria-hidden="true"
                  />
                ) : (
                  <HardDrive
                    className="h-4 w-4 shrink-0 text-rv-fg-secondary"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-rv-fg">
                    {provider.name}
                  </div>
                  <div className="truncate font-mono text-[11px] text-rv-fg-muted">
                    {provider.location}
                  </div>
                </div>
              </div>
              <StorageStatusBadge status={provider.status} />
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-rv-border pt-2 text-[11px] text-rv-fg-muted">
              <span className="font-mono rv-tabular">
                {provider.checkpointsStored} checkpoints ·{" "}
                {formatBytes(provider.totalBytes)}
              </span>
              <span>
                {provider.supportsExclusivePublish
                  ? "Atomic link"
                  : "Resumable stream"}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ExperimentActivityPanel({
  experiments,
}: {
  experiments: readonly ExperimentSummary[];
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Recent Experiment Activity</CardTitle>
          <CardDescription>
            Best recorded metrics across tracked experiments
          </CardDescription>
        </div>
        <FlaskConical className="h-4 w-4 text-rv-fg-muted" aria-hidden="true" />
      </CardHeader>
      <CardContent className="flex flex-col divide-y divide-rv-border p-0">
        {experiments.map((exp) => (
          <div
            key={exp.id}
            className="flex flex-col gap-1.5 px-4 py-3 transition-colors hover:bg-rv-surface-subtle/50"
          >
            <div className="flex items-center justify-between gap-2">
              <Link
                to={`/experiments/${exp.id}`}
                className="truncate font-mono text-xs font-semibold text-rv-fg hover:underline"
              >
                {exp.name}
              </Link>
              <span className="font-mono text-xs font-medium rv-tabular text-rv-fg">
                {exp.bestMetricName}: {exp.bestMetricValue.toFixed(4)}
              </span>
            </div>
            <p className="text-xs text-rv-fg-muted">{exp.description}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-1">
                {exp.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
              <span className="font-mono text-[11px] rv-tabular text-rv-fg-muted">
                {exp.totalRuns} runs
                {exp.activeRuns > 0 ? ` (${exp.activeRuns} active)` : ""}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
