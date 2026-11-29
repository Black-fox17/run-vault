import type {
  CheckpointIntegrityStatus,
  MetricSeries,
  RunStatus,
  StorageHealthStatus,
} from "@runvault/ui";

export type StorageProviderKind = "local" | "gdrive" | "s3" | "gcs";

export interface ExperimentSummary {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly totalRuns: number;
  readonly activeRuns: number;
  readonly bestMetricName: string;
  readonly bestMetricValue: number;
  readonly lastActivityIso: string;
  readonly tags: readonly string[];
}

export interface RunSummary {
  readonly id: string;
  readonly experimentId: string;
  readonly experimentName: string;
  readonly name: string;
  readonly status: RunStatus;
  readonly framework: "PyTorch" | "Python SDK";
  readonly step: number;
  readonly totalSteps: number;
  readonly trainLoss: number | null;
  readonly valLoss: number | null;
  readonly valAccuracy: number | null;
  readonly durationSeconds: number;
  readonly checkpointCount: number;
  readonly recoveredFromFallback: boolean;
  readonly storageProvider: StorageProviderKind;
  readonly startedAtIso: string;
}

export interface CheckpointSummary {
  readonly id: string;
  readonly runId: string;
  readonly runName: string;
  readonly name: string;
  readonly step: number;
  readonly sizeBytes: number;
  readonly checksumSha256: string;
  readonly storageProvider: StorageProviderKind;
  readonly integrityStatus: CheckpointIntegrityStatus;
  readonly isFallbackRestore: boolean;
  readonly commitSeq: number;
  readonly createdAtIso: string;
}

export interface StorageProviderSummary {
  readonly id: string;
  readonly name: string;
  readonly kind: StorageProviderKind;
  readonly status: StorageHealthStatus;
  readonly location: string;
  readonly checkpointsStored: number;
  readonly totalBytes: number;
  readonly supportsExclusivePublish: boolean;
  readonly lastVerifiedIso: string;
}

export interface RecoveryEvent {
  readonly id: string;
  readonly runName: string;
  readonly restoredCheckpoint: string;
  readonly skippedCheckpoint: string | null;
  readonly reason: string;
  readonly occurredAtIso: string;
}

export interface OverviewSummaryCounts {
  readonly totalExperiments: number;
  readonly totalRuns: number;
  readonly activeRuns: number;
  readonly totalCheckpoints: number;
  readonly verifiedCheckpoints: number;
  readonly fallbackRecoveries: number;
}

export interface OverviewSnapshot {
  readonly isDemoData: boolean;
  readonly counts: OverviewSummaryCounts;
  readonly experiments: readonly ExperimentSummary[];
  readonly recentRuns: readonly RunSummary[];
  readonly lossSeries: readonly MetricSeries[];
  readonly accuracySeries: readonly MetricSeries[];
  readonly recentCheckpoints: readonly CheckpointSummary[];
  readonly storageProviders: readonly StorageProviderSummary[];
  readonly recoveryEvents: readonly RecoveryEvent[];
}
