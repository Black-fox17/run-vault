import type {
  CheckpointIntegrityStatus,
  MetricPoint,
  MetricSeries,
  RunStatus,
  StorageHealthStatus,
} from "@runvault/ui";

export type StorageProviderKind = "local" | "gdrive" | "s3" | "gcs";

export type ParameterValue =
  | string
  | number
  | boolean
  | null
  | readonly ParameterValue[]
  | { readonly [key: string]: ParameterValue };

export const MAX_COMPARISON_RUNS = 4 as const;
export const MIN_COMPARISON_RUNS = 2 as const;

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

export type MetricOptimizationDirection = "min" | "max";

export interface ExperimentDirectoryItem {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly createdAtIso: string;
  readonly updatedAtIso: string;
  readonly tags: Readonly<Record<string, string>>;
  readonly totalRuns: number;
  readonly activeRuns: number;
  readonly finishedRuns: number;
  readonly failedRuns: number;
  readonly terminatedRuns: number;
  readonly latestActivityIso: string;
  readonly featuredMetricName: string | null;
  readonly featuredMetricValue: number | null;
  readonly featuredMetricDirection: MetricOptimizationDirection | null;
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

/**
 * Full run inspection record aligned with runvault/core/domain.py Run, Parameter,
 * Metric, and Tag models.
 */
export interface RunDetail {
  readonly id: string;
  readonly experimentId: string;
  readonly experimentName: string;
  readonly name: string | null;
  readonly status: RunStatus;
  readonly startTimeIso: string | null;
  readonly endTimeIso: string | null;
  readonly durationSeconds: number | null;
  readonly createdAtIso: string;
  readonly errorType: string | null;
  readonly errorMessage: string | null;
  readonly errorTraceback: string | null;
  readonly params: Readonly<Record<string, ParameterValue>>;
  readonly tags: Readonly<Record<string, string>>;
  readonly metrics: Readonly<Record<string, readonly MetricPoint[]>>;
  readonly checkpointCount: number;
  readonly storageProvider: StorageProviderKind;
  readonly recoveredFromFallback: boolean;
}

export interface ExperimentDetailData {
  readonly experiment: ExperimentDirectoryItem;
  readonly runs: readonly RunDetail[];
}

export interface MetricStats {
  readonly count: number;
  readonly latest: number;
  readonly latestStep: number;
  readonly min: number;
  readonly max: number;
  readonly mean: number;
}

export interface ParameterDiffRow {
  readonly name: string;
  readonly valuesByRunId: Readonly<Record<string, ParameterValue | undefined>>;
  readonly hasDifference: boolean;
  readonly hasMissing: boolean;
}

export interface TagDiffRow {
  readonly key: string;
  readonly valuesByRunId: Readonly<Record<string, string | undefined>>;
  readonly hasDifference: boolean;
  readonly hasMissing: boolean;
}

export interface MetricComparisonRow {
  readonly name: string;
  readonly statsByRunId: Readonly<Record<string, MetricStats | undefined>>;
  readonly hasMissing: boolean;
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
