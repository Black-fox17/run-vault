import { cn } from "../lib/cn";
import {
  formatRunStatusLabel,
  type CheckpointIntegrityStatus,
  type RunStatus,
  type StorageHealthStatus,
} from "../tokens/theme";
import { Badge, type BadgeVariant } from "./Badge";

export interface StatusBadgeProps {
  status: RunStatus;
  label?: string;
  className?: string;
}

const RUN_STATUS_VARIANT: Record<RunStatus, BadgeVariant> = {
  initializing: "neutral",
  running: "info",
  finished: "success",
  completed: "success",
  failed: "danger",
  terminated: "warning",
  aborted: "warning",
};

const RUN_DOT_CLASS: Record<RunStatus, string> = {
  initializing: "bg-rv-neutral",
  running: "bg-rv-info animate-pulse",
  finished: "bg-rv-success",
  completed: "bg-rv-success",
  failed: "bg-rv-danger",
  terminated: "bg-rv-warning",
  aborted: "bg-rv-warning",
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  return (
    <Badge variant={RUN_STATUS_VARIANT[status]} className={className}>
      <span
        className={cn("h-1.5 w-1.5 rounded-full shrink-0", RUN_DOT_CLASS[status])}
        aria-hidden="true"
      />
      <span>{label ?? formatRunStatusLabel(status)}</span>
    </Badge>
  );
}

export interface StorageStatusBadgeProps {
  status: StorageHealthStatus;
  label?: string;
  className?: string;
}

const STORAGE_VARIANT: Record<StorageHealthStatus, BadgeVariant> = {
  connected: "success",
  degraded: "warning",
  offline: "danger",
  unconfigured: "neutral",
};

const STORAGE_LABEL: Record<StorageHealthStatus, string> = {
  connected: "Connected",
  degraded: "Degraded",
  offline: "Offline",
  unconfigured: "Not Configured",
};

export function StorageStatusBadge({
  status,
  label,
  className,
}: StorageStatusBadgeProps) {
  return (
    <Badge variant={STORAGE_VARIANT[status]} className={className}>
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full shrink-0",
          status === "connected" && "bg-rv-success",
          status === "degraded" && "bg-rv-warning",
          status === "offline" && "bg-rv-danger",
          status === "unconfigured" && "bg-rv-neutral"
        )}
        aria-hidden="true"
      />
      <span>{label ?? STORAGE_LABEL[status]}</span>
    </Badge>
  );
}

export interface CheckpointStatusBadgeProps {
  status: CheckpointIntegrityStatus;
  label?: string;
  className?: string;
}

const CHECKPOINT_VARIANT: Record<CheckpointIntegrityStatus, BadgeVariant> = {
  verified: "success",
  pending: "info",
  fallback: "warning",
  corrupted: "danger",
};

const CHECKPOINT_LABEL: Record<CheckpointIntegrityStatus, string> = {
  verified: "SHA-256 Verified",
  pending: "Verifying",
  fallback: "Fallback Restored",
  corrupted: "Integrity Failed",
};

export function CheckpointStatusBadge({
  status,
  label,
  className,
}: CheckpointStatusBadgeProps) {
  return (
    <Badge variant={CHECKPOINT_VARIANT[status]} className={className}>
      {label ?? CHECKPOINT_LABEL[status]}
    </Badge>
  );
}
