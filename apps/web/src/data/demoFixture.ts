import type { MetricPoint } from "@runvault/ui";
import type { OverviewSnapshot } from "../domain/types";

function generateCurve(
  steps: number,
  stepInterval: number,
  fn: (step: number, index: number) => number
): readonly MetricPoint[] {
  const baseTs = 1764400000000;
  const points: MetricPoint[] = [];
  for (let i = 0; i < steps; i += 1) {
    const step = i * stepInterval;
    points.push({
      step,
      value: Number(fn(step, i).toFixed(4)),
      timestamp: baseTs + i * 15_000,
    });
  }
  return points;
}

/**
 * Deterministic, clearly marked demonstration dataset representing
 * PyTorch + Google Drive + Local Filesystem ML training workloads.
 * Not connected to any live backend or user account.
 */
export const DEMO_OVERVIEW_SNAPSHOT: OverviewSnapshot = {
  isDemoData: true,
  counts: {
    totalExperiments: 6,
    totalRuns: 42,
    activeRuns: 2,
    totalCheckpoints: 118,
    verifiedCheckpoints: 117,
    fallbackRecoveries: 3,
  },
  experiments: [
    {
      id: "exp-cifar10-resnet",
      name: "cifar10-resnet50",
      description: "Cosine annealing + mixed-precision ResNet-50 baseline",
      totalRuns: 14,
      activeRuns: 1,
      bestMetricName: "val_acc",
      bestMetricValue: 0.9412,
      lastActivityIso: "2026-11-29T11:32:00Z",
      tags: ["vision", "pytorch", "gdrive"],
    },
    {
      id: "exp-llama-qlora",
      name: "llama3-8b-qlora-ft",
      description: "4-bit QLoRA instruction fine-tuning with spot recovery",
      totalRuns: 9,
      activeRuns: 1,
      bestMetricName: "val_loss",
      bestMetricValue: 0.8421,
      lastActivityIso: "2026-11-29T11:28:00Z",
      tags: ["llm", "qlora", "colab"],
    },
    {
      id: "exp-vit-distill",
      name: "vit-small-distillation",
      description: "Knowledge distillation from ViT-L/16 teacher checkpoints",
      totalRuns: 11,
      activeRuns: 0,
      bestMetricName: "val_acc",
      bestMetricValue: 0.8964,
      lastActivityIso: "2026-11-28T19:14:00Z",
      tags: ["vision", "distillation"],
    },
    {
      id: "exp-audio-conformer",
      name: "conformer-asr-v2",
      description: "Streaming Conformer acoustic model with CTC loss",
      totalRuns: 8,
      activeRuns: 0,
      bestMetricName: "val_loss",
      bestMetricValue: 1.124,
      lastActivityIso: "2026-11-27T16:45:00Z",
      tags: ["speech", "local-fs"],
    },
  ],
  recentRuns: [
    {
      id: "run-9f4a21",
      experimentId: "exp-cifar10-resnet",
      experimentName: "cifar10-resnet50",
      name: "resnet50-cosine-lr3e4",
      status: "running",
      framework: "PyTorch",
      step: 4200,
      totalSteps: 6000,
      trainLoss: 0.1842,
      valLoss: 0.2315,
      valAccuracy: 0.9348,
      durationSeconds: 3180,
      checkpointCount: 8,
      recoveredFromFallback: false,
      storageProvider: "gdrive",
      startedAtIso: "2026-11-29T10:40:00Z",
    },
    {
      id: "run-7c1b84",
      experimentId: "exp-llama-qlora",
      experimentName: "llama3-8b-qlora-ft",
      name: "qlora-r16-colab-resume",
      status: "running",
      framework: "PyTorch",
      step: 1850,
      totalSteps: 3000,
      trainLoss: 0.8914,
      valLoss: 0.9422,
      valAccuracy: null,
      durationSeconds: 5420,
      checkpointCount: 6,
      recoveredFromFallback: true,
      storageProvider: "gdrive",
      startedAtIso: "2026-11-29T09:58:00Z",
    },
    {
      id: "run-6d2e09",
      experimentId: "exp-cifar10-resnet",
      experimentName: "cifar10-resnet50",
      name: "resnet50-wd1e4-aug",
      status: "finished",
      framework: "PyTorch",
      step: 6000,
      totalSteps: 6000,
      trainLoss: 0.1419,
      valLoss: 0.2104,
      valAccuracy: 0.9412,
      durationSeconds: 4512,
      checkpointCount: 12,
      recoveredFromFallback: false,
      storageProvider: "local",
      startedAtIso: "2026-11-29T07:12:00Z",
    },
    {
      id: "run-4a8c33",
      experimentId: "exp-vit-distill",
      experimentName: "vit-small-distillation",
      name: "vit-s-temp4-alpha07",
      status: "finished",
      framework: "PyTorch",
      step: 5000,
      totalSteps: 5000,
      trainLoss: 0.3105,
      valLoss: 0.3682,
      valAccuracy: 0.8964,
      durationSeconds: 6190,
      checkpointCount: 10,
      recoveredFromFallback: false,
      storageProvider: "local",
      startedAtIso: "2026-11-28T17:30:00Z",
    },
    {
      id: "run-2e9f10",
      experimentId: "exp-llama-qlora",
      experimentName: "llama3-8b-qlora-ft",
      name: "qlora-r32-lr5e4-oom",
      status: "failed",
      framework: "PyTorch",
      step: 640,
      totalSteps: 3000,
      trainLoss: 1.482,
      valLoss: null,
      valAccuracy: null,
      durationSeconds: 1125,
      checkpointCount: 2,
      recoveredFromFallback: false,
      storageProvider: "gdrive",
      startedAtIso: "2026-11-28T14:20:00Z",
    },
    {
      id: "run-1b5d77",
      experimentId: "exp-audio-conformer",
      experimentName: "conformer-asr-v2",
      name: "conformer-ctc-specaug",
      status: "terminated",
      framework: "Python SDK",
      step: 2400,
      totalSteps: 8000,
      trainLoss: 1.184,
      valLoss: 1.241,
      valAccuracy: null,
      durationSeconds: 2890,
      checkpointCount: 4,
      recoveredFromFallback: false,
      storageProvider: "local",
      startedAtIso: "2026-11-27T15:50:00Z",
    },
  ],
  lossSeries: [
    {
      id: "train_loss",
      label: "train_loss (resnet50-cosine)",
      color: "#2563eb",
      points: generateCurve(60, 100, (_step, i) => {
        const decay = 1.65 * Math.exp(-i / 18) + 0.14;
        const ripple = Math.sin(i * 0.9) * 0.025 * Math.exp(-i / 35);
        return Math.max(0.12, decay + ripple);
      }),
    },
    {
      id: "val_loss",
      label: "val_loss (resnet50-cosine)",
      color: "#0d9488",
      points: generateCurve(60, 100, (_step, i) => {
        const decay = 1.72 * Math.exp(-i / 20) + 0.21;
        const ripple = Math.cos(i * 0.7) * 0.03 * Math.exp(-i / 30);
        return Math.max(0.19, decay + ripple);
      }),
    },
    {
      id: "qlora_val_loss",
      label: "val_loss (qlora-r16)",
      color: "#d97706",
      points: generateCurve(38, 100, (_step, i) => {
        const decay = 1.45 * Math.exp(-i / 16) + 0.84;
        const ripple = Math.sin(i * 1.1) * 0.022;
        return Math.max(0.82, decay + ripple);
      }),
    },
  ],
  accuracySeries: [
    {
      id: "val_acc_resnet",
      label: "val_acc (resnet50-cosine)",
      color: "#16a34a",
      unit: "%",
      points: generateCurve(60, 100, (_step, i) => {
        const curve = 94.2 - 36 * Math.exp(-i / 15);
        const ripple = Math.sin(i * 0.8) * 0.35 * Math.exp(-i / 35);
        return Math.min(95, curve + ripple);
      }),
    },
    {
      id: "val_acc_vit",
      label: "val_acc (vit-s-distill)",
      color: "#7c3aed",
      unit: "%",
      points: generateCurve(50, 100, (_step, i) => {
        const curve = 89.8 - 38 * Math.exp(-i / 16);
        const ripple = Math.cos(i * 0.75) * 0.4 * Math.exp(-i / 30);
        return Math.min(91, curve + ripple);
      }),
    },
  ],
  recentCheckpoints: [
    {
      id: "ckpt-801",
      runId: "run-9f4a21",
      runName: "resnet50-cosine-lr3e4",
      name: "step-4200",
      step: 4200,
      sizeBytes: 102_450_112,
      checksumSha256:
        "a3f92c81d4e70b1593c6d8e1a2b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f01234",
      storageProvider: "gdrive",
      integrityStatus: "verified",
      isFallbackRestore: false,
      commitSeq: 8,
      createdAtIso: "2026-11-29T11:30:12Z",
    },
    {
      id: "ckpt-799",
      runId: "run-7c1b84",
      runName: "qlora-r16-colab-resume",
      name: "step-1500",
      step: 1500,
      sizeBytes: 348_912_640,
      checksumSha256:
        "7b4e1190c2f83a6d5e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d",
      storageProvider: "gdrive",
      integrityStatus: "fallback",
      isFallbackRestore: true,
      commitSeq: 5,
      createdAtIso: "2026-11-29T11:12:40Z",
    },
    {
      id: "ckpt-794",
      runId: "run-6d2e09",
      runName: "resnet50-wd1e4-aug",
      name: "epoch-60-final",
      step: 6000,
      sizeBytes: 102_398_440,
      checksumSha256:
        "5e12d4a98f3c6b2104a8c7e9f1b3d5a7c9e1f3b5d7a9c1e3f5b7d9a1c3e5f701",
      storageProvider: "local",
      integrityStatus: "verified",
      isFallbackRestore: false,
      commitSeq: 12,
      createdAtIso: "2026-11-29T08:27:05Z",
    },
    {
      id: "ckpt-788",
      runId: "run-4a8c33",
      runName: "vit-s-temp4-alpha07",
      name: "epoch-50-best",
      step: 5000,
      sizeBytes: 88_120_900,
      checksumSha256:
        "9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d",
      storageProvider: "local",
      integrityStatus: "verified",
      isFallbackRestore: false,
      commitSeq: 10,
      createdAtIso: "2026-11-28T19:13:20Z",
    },
  ],
  storageProviders: [
    {
      id: "storage-local",
      name: "Local Filesystem",
      kind: "local",
      status: "connected",
      location: ".runvault/artifacts",
      checkpointsStored: 74,
      totalBytes: 7_820_440_000,
      supportsExclusivePublish: true,
      lastVerifiedIso: "2026-11-29T11:31:00Z",
    },
    {
      id: "storage-gdrive",
      name: "Google Drive (Direct)",
      kind: "gdrive",
      status: "connected",
      location: "RunVaultCheckpoints/",
      checkpointsStored: 44,
      totalBytes: 11_480_220_000,
      supportsExclusivePublish: false,
      lastVerifiedIso: "2026-11-29T11:30:12Z",
    },
  ],
  recoveryEvents: [
    {
      id: "rec-01",
      runName: "qlora-r16-colab-resume",
      restoredCheckpoint: "step-1500",
      skippedCheckpoint: "step-1800",
      reason: "SHA-256 mismatch on truncated Colab preemption artifact; auto-fell back to commit_seq 5",
      occurredAtIso: "2026-11-29T11:12:40Z",
    },
  ],
};
