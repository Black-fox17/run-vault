import type { MetricPoint } from "@runvault/ui";
import type { ExperimentDirectoryItem, RunDetail } from "../domain/types";

function makeSeries(
  count: number,
  stepDelta: number,
  fn: (step: number, idx: number) => number,
  startTs = 1764400000000
): readonly MetricPoint[] {
  const pts: MetricPoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const step = i * stepDelta;
    pts.push({
      step,
      value: Number(fn(step, i).toFixed(4)),
      timestamp: startTs + i * 20_000,
    });
  }
  return pts;
}

interface RawExperimentSeed {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly createdAtIso: string;
  readonly updatedAtIso: string;
  readonly tags: Readonly<Record<string, string>>;
  readonly primaryMetric: { readonly name: string; readonly mode: "min" | "max" };
}

const EXPERIMENT_SEEDS: readonly RawExperimentSeed[] = [
  {
    id: "exp-cifar10-resnet",
    name: "cifar10-resnet50",
    description:
      "Cosine annealing and mixed-precision ResNet-50 image classification benchmarks on CIFAR-10.",
    createdAtIso: "2026-11-20T09:15:00Z",
    updatedAtIso: "2026-11-29T11:32:00Z",
    tags: { domain: "vision", dataset: "cifar10", framework: "pytorch" },
    primaryMetric: { name: "val_acc", mode: "max" },
  },
  {
    id: "exp-llama-qlora",
    name: "llama3-8b-qlora-ft",
    description:
      "4-bit QLoRA instruction fine-tuning with Colab preemption checkpoint recovery.",
    createdAtIso: "2026-11-23T14:00:00Z",
    updatedAtIso: "2026-11-29T11:28:00Z",
    tags: { domain: "llm", method: "qlora", runtime: "colab-t4" },
    primaryMetric: { name: "val_loss", mode: "min" },
  },
  {
    id: "exp-vit-distill",
    name: "vit-small-distillation",
    description:
      "Knowledge distillation from ViT-L/16 teacher checkpoints with KL-divergence temperature sweeps.",
    createdAtIso: "2026-11-24T11:20:00Z",
    updatedAtIso: "2026-11-28T19:14:00Z",
    tags: { domain: "vision", method: "distillation" },
    primaryMetric: { name: "val_acc", mode: "max" },
  },
  {
    id: "exp-audio-conformer",
    name: "conformer-asr-v2",
    description:
      "Streaming Conformer acoustic model with SpecAugment and CTC loss.",
    createdAtIso: "2026-11-25T08:40:00Z",
    updatedAtIso: "2026-11-27T16:45:00Z",
    tags: { domain: "speech", storage: "local-fs" },
    primaryMetric: { name: "val_loss", mode: "min" },
  },
  {
    id: "exp-diffusion-unet",
    name: "unet-latent-ablation",
    description: null,
    createdAtIso: "2026-11-26T16:10:00Z",
    updatedAtIso: "2026-11-26T18:05:00Z",
    tags: { domain: "generative", status: "exploratory" },
    primaryMetric: { name: "train_loss", mode: "min" },
  },
];

export const DEMO_RUN_DETAILS: readonly RunDetail[] = [
  {
    id: "run-9f4a21",
    experimentId: "exp-cifar10-resnet",
    experimentName: "cifar10-resnet50",
    name: "resnet50-cosine-lr3e4",
    status: "running",
    startTimeIso: "2026-11-29T10:40:00Z",
    endTimeIso: null,
    durationSeconds: 3180,
    createdAtIso: "2026-11-29T10:39:54Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      architecture: "resnet50",
      optimizer: "adamw",
      learning_rate: 0.0003,
      batch_size: 128,
      weight_decay: 0.0001,
      scheduler: "cosine",
      mixed_precision: true,
      warmup_steps: 300,
    },
    tags: {
      dataset: "cifar10",
      gpu: "a100-40gb",
      storage: "gdrive",
    },
    metrics: {
      train_loss: makeSeries(43, 100, (_s, i) =>
        Math.max(0.14, 1.65 * Math.exp(-i / 18) + 0.14 + Math.sin(i * 0.8) * 0.02)
      ),
      val_loss: makeSeries(43, 100, (_s, i) =>
        Math.max(0.2, 1.72 * Math.exp(-i / 20) + 0.21 + Math.cos(i * 0.7) * 0.025)
      ),
      val_acc: makeSeries(43, 100, (_s, i) =>
        Math.min(0.95, 0.942 - 0.36 * Math.exp(-i / 15) + Math.sin(i * 0.7) * 0.004)
      ),
      learning_rate: makeSeries(43, 100, (_s, i) =>
        Math.max(0.00001, 0.0003 * 0.5 * (1 + Math.cos((Math.PI * i) / 60)))
      ),
    },
    checkpointCount: 8,
    storageProvider: "gdrive",
    recoveredFromFallback: false,
  },
  {
    id: "run-6d2e09",
    experimentId: "exp-cifar10-resnet",
    experimentName: "cifar10-resnet50",
    name: "resnet50-wd1e4-aug",
    status: "finished",
    startTimeIso: "2026-11-29T07:12:00Z",
    endTimeIso: "2026-11-29T08:27:12Z",
    durationSeconds: 4512,
    createdAtIso: "2026-11-29T07:11:55Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      architecture: "resnet50",
      optimizer: "sgd",
      learning_rate: 0.01,
      batch_size: 128,
      weight_decay: 0.0001,
      momentum: 0.9,
      scheduler: "cosine",
      mixed_precision: true,
    },
    tags: {
      dataset: "cifar10",
      gpu: "rtx-4090",
      augmentation: "randaugment",
    },
    metrics: {
      train_loss: makeSeries(61, 100, (_s, i) =>
        Math.max(0.11, 1.75 * Math.exp(-i / 17) + 0.11 + Math.sin(i * 0.6) * 0.018)
      ),
      val_loss: makeSeries(61, 100, (_s, i) =>
        Math.max(0.19, 1.8 * Math.exp(-i / 19) + 0.19 + Math.cos(i * 0.5) * 0.02)
      ),
      val_acc: makeSeries(61, 100, (_s, i) =>
        Math.min(0.95, 0.946 - 0.39 * Math.exp(-i / 14) + Math.sin(i * 0.5) * 0.003)
      ),
    },
    checkpointCount: 12,
    storageProvider: "local",
    recoveredFromFallback: false,
  },
  {
    id: "run-5c8b14",
    experimentId: "exp-cifar10-resnet",
    experimentName: "cifar10-resnet50",
    name: "resnet50-lr1e3-nobn",
    status: "failed",
    startTimeIso: "2026-11-28T21:05:00Z",
    endTimeIso: "2026-11-28T21:19:40Z",
    durationSeconds: 880,
    createdAtIso: "2026-11-28T21:04:58Z",
    errorType: "ValueError",
    errorMessage: "Gradient norm diverged to NaN at step 1200 (loss=inf)",
    errorTraceback: null,
    params: {
      architecture: "resnet50",
      optimizer: "adamw",
      learning_rate: 0.001,
      batch_size: 256,
      weight_decay: 0.0,
      scheduler: "constant",
      mixed_precision: false,
    },
    tags: {
      dataset: "cifar10",
      ablation: "no-batchnorm",
    },
    metrics: {
      train_loss: makeSeries(13, 100, (_s, i) =>
        1.85 - i * 0.08 + (i > 9 ? (i - 9) * 0.95 : 0)
      ),
      grad_norm: makeSeries(13, 100, (_s, i) =>
        i > 9 ? 14.5 * (i - 8) : 2.1 + i * 0.35
      ),
    },
    checkpointCount: 1,
    storageProvider: "local",
    recoveredFromFallback: false,
  },
  {
    id: "run-3b7e50",
    experimentId: "exp-cifar10-resnet",
    experimentName: "cifar10-resnet50",
    name: "resnet50-adamw-lr1e4",
    status: "finished",
    startTimeIso: "2026-11-28T16:10:00Z",
    endTimeIso: "2026-11-28T17:04:30Z",
    durationSeconds: 3270,
    createdAtIso: "2026-11-28T16:09:50Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      architecture: "resnet50",
      optimizer: "adamw",
      learning_rate: 0.0001,
      batch_size: 128,
      weight_decay: 0.0005,
      scheduler: "cosine",
      mixed_precision: true,
      warmup_steps: 200,
    },
    tags: {
      dataset: "cifar10",
      gpu: "a100-40gb",
      storage: "local",
    },
    metrics: {
      train_loss: makeSeries(31, 100, (_s, i) =>
        Math.max(0.22, 1.7 * Math.exp(-i / 16) + 0.21)
      ),
      val_loss: makeSeries(31, 100, (_s, i) =>
        Math.max(0.29, 1.76 * Math.exp(-i / 18) + 0.28)
      ),
      val_acc: makeSeries(31, 100, (_s, i) =>
        Math.min(0.93, 0.924 - 0.37 * Math.exp(-i / 14))
      ),
    },
    checkpointCount: 6,
    storageProvider: "local",
    recoveredFromFallback: false,
  },
  {
    id: "run-7c1b84",
    experimentId: "exp-llama-qlora",
    experimentName: "llama3-8b-qlora-ft",
    name: "qlora-r16-colab-resume",
    status: "running",
    startTimeIso: "2026-11-29T09:58:00Z",
    endTimeIso: null,
    durationSeconds: 5420,
    createdAtIso: "2026-11-29T09:57:50Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      base_model: "meta-llama/Llama-3-8B",
      lora_r: 16,
      lora_alpha: 32,
      learning_rate: 0.0002,
      batch_size: 4,
      grad_accum_steps: 8,
      quantization: "nf4",
    },
    tags: {
      runtime: "colab-t4",
      recovered: "fallback-commit-5",
    },
    metrics: {
      train_loss: makeSeries(38, 50, (_s, i) =>
        Math.max(0.84, 1.48 * Math.exp(-i / 15) + 0.82 + Math.sin(i) * 0.02)
      ),
      val_loss: makeSeries(38, 50, (_s, i) =>
        Math.max(0.9, 1.54 * Math.exp(-i / 16) + 0.88 + Math.cos(i) * 0.022)
      ),
      perplexity: makeSeries(38, 50, (_s, i) =>
        Number(Math.exp(1.54 * Math.exp(-i / 16) + 0.88).toFixed(3))
      ),
    },
    checkpointCount: 6,
    storageProvider: "gdrive",
    recoveredFromFallback: true,
  },
  {
    id: "run-2e9f10",
    experimentId: "exp-llama-qlora",
    experimentName: "llama3-8b-qlora-ft",
    name: "qlora-r32-lr5e4-oom",
    status: "failed",
    startTimeIso: "2026-11-28T14:20:00Z",
    endTimeIso: "2026-11-28T14:38:45Z",
    durationSeconds: 1125,
    createdAtIso: "2026-11-28T14:19:50Z",
    errorType: "torch.cuda.OutOfMemoryError",
    errorMessage:
      "CUDA out of memory. Tried to allocate 784.00 MiB (GPU 0; 14.75 GiB total capacity; 14.12 GiB already allocated).",
    errorTraceback: `Traceback (most recent call last):
  File "train_qlora.py", line 142, in train_step
    loss = model(**batch).loss
  File "/usr/local/lib/python3.11/site-packages/torch/nn/modules/module.py", line 1553, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
  File "transformers/models/llama/modeling_llama.py", line 1189, in forward
    logits = self.lm_head(hidden_states)
torch.cuda.OutOfMemoryError: CUDA out of memory. Tried to allocate 784.00 MiB.`,
    params: {
      base_model: "meta-llama/Llama-3-8B",
      lora_r: 32,
      lora_alpha: 64,
      learning_rate: 0.0005,
      batch_size: 8,
      grad_accum_steps: 4,
      quantization: "nf4",
    },
    tags: {
      runtime: "colab-t4",
      failure_class: "oom",
    },
    metrics: {
      train_loss: makeSeries(14, 50, (_s, i) =>
        Math.max(1.38, 1.92 * Math.exp(-i / 12) + 1.1)
      ),
    },
    checkpointCount: 2,
    storageProvider: "gdrive",
    recoveredFromFallback: false,
  },
  {
    id: "run-8a3f02",
    experimentId: "exp-llama-qlora",
    experimentName: "llama3-8b-qlora-ft",
    name: "qlora-r8-baseline",
    status: "finished",
    startTimeIso: "2026-11-27T18:10:00Z",
    endTimeIso: "2026-11-27T19:48:20Z",
    durationSeconds: 5900,
    createdAtIso: "2026-11-27T18:09:50Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      base_model: "meta-llama/Llama-3-8B",
      lora_r: 8,
      lora_alpha: 16,
      learning_rate: 0.0002,
      batch_size: 4,
      grad_accum_steps: 8,
      quantization: "nf4",
    },
    tags: {
      runtime: "colab-t4",
      baseline: "true",
    },
    metrics: {
      train_loss: makeSeries(61, 50, (_s, i) =>
        Math.max(0.81, 1.52 * Math.exp(-i / 18) + 0.8 + Math.sin(i * 0.7) * 0.015)
      ),
      val_loss: makeSeries(61, 50, (_s, i) =>
        Math.max(0.84, 1.58 * Math.exp(-i / 19) + 0.84 + Math.cos(i * 0.6) * 0.018)
      ),
      perplexity: makeSeries(61, 50, (_s, i) =>
        Number(Math.exp(1.58 * Math.exp(-i / 19) + 0.84).toFixed(3))
      ),
    },
    checkpointCount: 10,
    storageProvider: "gdrive",
    recoveredFromFallback: false,
  },
  {
    id: "run-4a8c33",
    experimentId: "exp-vit-distill",
    experimentName: "vit-small-distillation",
    name: "vit-s-temp4-alpha07",
    status: "finished",
    startTimeIso: "2026-11-28T17:30:00Z",
    endTimeIso: "2026-11-28T19:13:10Z",
    durationSeconds: 6190,
    createdAtIso: "2026-11-28T17:29:55Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      student: "vit_small_patch16_224",
      teacher: "vit_large_patch16_224",
      temperature: 4.0,
      alpha: 0.7,
      learning_rate: 0.0005,
      batch_size: 64,
    },
    tags: {
      dataset: "imagenet-100",
      storage: "local",
    },
    metrics: {
      train_loss: makeSeries(51, 100, (_s, i) =>
        Math.max(0.3, 1.55 * Math.exp(-i / 18) + 0.28)
      ),
      val_loss: makeSeries(51, 100, (_s, i) =>
        Math.max(0.35, 1.62 * Math.exp(-i / 20) + 0.34)
      ),
      val_acc: makeSeries(51, 100, (_s, i) =>
        Math.min(0.91, 0.898 - 0.38 * Math.exp(-i / 16))
      ),
    },
    checkpointCount: 10,
    storageProvider: "local",
    recoveredFromFallback: false,
  },
  {
    id: "run-3d1e45",
    experimentId: "exp-vit-distill",
    experimentName: "vit-small-distillation",
    name: "vit-s-temp2-alpha05",
    status: "finished",
    startTimeIso: "2026-11-27T11:00:00Z",
    endTimeIso: "2026-11-27T12:38:00Z",
    durationSeconds: 5880,
    createdAtIso: "2026-11-27T10:59:50Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      student: "vit_small_patch16_224",
      teacher: "vit_large_patch16_224",
      temperature: 2.0,
      alpha: 0.5,
      learning_rate: 0.0005,
      batch_size: 64,
    },
    tags: {
      dataset: "imagenet-100",
    },
    metrics: {
      train_loss: makeSeries(51, 100, (_s, i) =>
        Math.max(0.34, 1.58 * Math.exp(-i / 17) + 0.33)
      ),
      val_loss: makeSeries(51, 100, (_s, i) =>
        Math.max(0.4, 1.66 * Math.exp(-i / 19) + 0.39)
      ),
      val_acc: makeSeries(51, 100, (_s, i) =>
        Math.min(0.89, 0.879 - 0.38 * Math.exp(-i / 16))
      ),
    },
    checkpointCount: 8,
    storageProvider: "local",
    recoveredFromFallback: false,
  },
  {
    id: "run-1b5d77",
    experimentId: "exp-audio-conformer",
    experimentName: "conformer-asr-v2",
    name: "conformer-ctc-specaug",
    status: "terminated",
    startTimeIso: "2026-11-27T15:50:00Z",
    endTimeIso: "2026-11-27T16:38:10Z",
    durationSeconds: 2890,
    createdAtIso: "2026-11-27T15:49:55Z",
    errorType: "KeyboardInterrupt",
    errorMessage: "Run terminated by user signal (SIGINT) during epoch 12.",
    errorTraceback: null,
    params: {
      encoder_layers: 12,
      d_model: 256,
      spec_augment: true,
      learning_rate: 0.0008,
      batch_size: 32,
    },
    tags: {
      dataset: "librispeech-100h",
      termination: "manual-sigint",
    },
    metrics: {
      train_loss: makeSeries(25, 100, (_s, i) =>
        Math.max(1.15, 2.4 * Math.exp(-i / 14) + 0.95)
      ),
      val_loss: makeSeries(25, 100, (_s, i) =>
        Math.max(1.22, 2.5 * Math.exp(-i / 15) + 1.02)
      ),
    },
    checkpointCount: 4,
    storageProvider: "local",
    recoveredFromFallback: false,
  },
  {
    id: "run-0c9a61",
    experimentId: "exp-diffusion-unet",
    experimentName: "unet-latent-ablation",
    name: null,
    status: "initializing",
    startTimeIso: null,
    endTimeIso: null,
    durationSeconds: null,
    createdAtIso: "2026-11-26T18:05:00Z",
    errorType: null,
    errorMessage: null,
    errorTraceback: null,
    params: {
      unet_channels: [128, 256, 512],
      noise_schedule: "linear",
    },
    tags: {},
    metrics: {},
    checkpointCount: 0,
    storageProvider: "local",
    recoveredFromFallback: false,
  },
];

export function buildDemoExperimentDirectory(
  runs: readonly RunDetail[] = DEMO_RUN_DETAILS
): readonly ExperimentDirectoryItem[] {
  return EXPERIMENT_SEEDS.map((seed) => {
    const expRuns = runs.filter((r) => r.experimentId === seed.id);
    const activeRuns = expRuns.filter(
      (r) => r.status === "running" || r.status === "initializing"
    ).length;
    const finishedRuns = expRuns.filter(
      (r) => r.status === "finished" || r.status === "completed"
    ).length;
    const failedRuns = expRuns.filter((r) => r.status === "failed").length;
    const terminatedRuns = expRuns.filter(
      (r) => r.status === "terminated" || r.status === "aborted"
    ).length;

    let bestValue: number | null = null;
    for (const run of expRuns) {
      const history = run.metrics[seed.primaryMetric.name];
      if (!history || history.length === 0) continue;
      for (const pt of history) {
        if (bestValue === null) {
          bestValue = pt.value;
        } else if (seed.primaryMetric.mode === "max" && pt.value > bestValue) {
          bestValue = pt.value;
        } else if (seed.primaryMetric.mode === "min" && pt.value < bestValue) {
          bestValue = pt.value;
        }
      }
    }

    const latestActivityIso = expRuns.reduce((latest, run) => {
      const candidate = run.endTimeIso ?? run.startTimeIso ?? run.createdAtIso;
      return candidate > latest ? candidate : latest;
    }, seed.updatedAtIso);

    return {
      id: seed.id,
      name: seed.name,
      description: seed.description,
      createdAtIso: seed.createdAtIso,
      updatedAtIso: seed.updatedAtIso,
      tags: seed.tags,
      totalRuns: expRuns.length,
      activeRuns,
      finishedRuns,
      failedRuns,
      terminatedRuns,
      latestActivityIso,
      featuredMetricName: bestValue !== null ? seed.primaryMetric.name : null,
      featuredMetricValue: bestValue,
      featuredMetricDirection:
        bestValue !== null ? seed.primaryMetric.mode : null,
    };
  });
}
